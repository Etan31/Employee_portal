-- Before 011 every invitation provisioned Employee. Preserve that default
-- for in-flight invitations and callers that omit the role.
BEGIN;

ALTER TABLE public.staff_invitations ADD COLUMN IF NOT EXISTS initial_role text
  NOT NULL DEFAULT 'employee' REFERENCES public.roles(code)
  CHECK (initial_role IN ('employee','manager','hr_administrator','support_agent','admin'));

-- A default argument keeps the two-argument call unambiguous in PostgREST.
DROP FUNCTION IF EXISTS public.claim_staff_invitation(uuid,uuid);
CREATE OR REPLACE FUNCTION public.claim_staff_invitation(
  actor uuid, staff_id uuid, requested_role text DEFAULT 'employee'
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE invitation public.staff_invitations; staff public.employees; recovery_user uuid;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' OR NOT rbac_private.has_permission(actor,'account.invite')
    OR (requested_role <> 'employee' AND NOT rbac_private.has_permission(actor,'role.assign')) THEN
    RAISE EXCEPTION 'Access denied' USING ERRCODE='42501';
  END IF;
  IF requested_role IS NULL OR requested_role NOT IN ('employee','manager','hr_administrator','support_agent','admin')
    OR NOT EXISTS(SELECT 1 FROM public.roles WHERE code=requested_role) THEN
    RAISE EXCEPTION 'Unknown invitation role' USING ERRCODE='22023';
  END IF;
  SELECT * INTO staff FROM public.employees WHERE id=staff_id AND company_id=rbac_private.company_of(actor)
    AND employment_status='pending_onboarding' AND account_status='invited' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Staff is not awaiting provisioning' USING ERRCODE='22023'; END IF;
  SELECT u.id INTO recovery_user FROM auth.users u JOIN public.staff_invitations i ON i.employee_id=staff_id
    WHERE lower(u.email)=lower(staff.work_email) AND u.invited_at>=i.requested_at AND i.state IN ('requested','sending')
      AND NOT EXISTS(SELECT 1 FROM public.employees e WHERE e.auth_user_id=u.id AND e.id<>staff_id);

  -- A resend or an expired delivery lease can only resume its original role.
  UPDATE public.staff_invitations SET state='sending', initial_role=requested_role,
    attempt_id=gen_random_uuid(), lease_until=now()+interval '2 minutes', sent_by=actor
    WHERE employee_id=staff_id AND (state IN ('requested','sent') OR (state='sending' AND lease_until<now()))
      AND (initial_role=requested_role OR (state='requested' AND sent_at IS NULL AND staff.auth_user_id IS NULL))
      AND (sent_at IS NULL OR sent_at<now()-interval '1 minute') RETURNING * INTO invitation;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invitation unavailable or delivery already in progress' USING ERRCODE='22023'; END IF;
  RETURN jsonb_build_object('email',staff.work_email,'attempt_id',invitation.attempt_id,'recovery_user_id',recovery_user);
END; $$;

CREATE OR REPLACE FUNCTION public.finish_staff_invitation(actor uuid, staff_id uuid, attempt uuid, invited_user uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE staff public.employees; selected_role text; selected_id bigint;
BEGIN
  -- Serialize initial grants with set_user_roles and account deactivation.
  PERFORM pg_advisory_xact_lock(761042);
  IF auth.role() IS DISTINCT FROM 'service_role' OR NOT rbac_private.has_permission(actor,'account.invite') THEN
    RAISE EXCEPTION 'Access denied' USING ERRCODE='42501';
  END IF;
  SELECT * INTO staff FROM public.employees WHERE id=staff_id AND company_id=rbac_private.company_of(actor)
    AND employment_status='pending_onboarding' AND account_status='invited' FOR UPDATE;
  SELECT initial_role INTO selected_role FROM public.staff_invitations
    WHERE employee_id=staff.id AND state='sending' AND attempt_id=attempt AND sent_by=actor FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Provisioning attempt no longer valid' USING ERRCODE='22023'; END IF;
  IF invited_user IS NULL THEN
    UPDATE public.staff_invitations SET state=CASE WHEN sent_at IS NULL THEN 'requested' ELSE 'sent' END,
      lease_until=NULL WHERE employee_id=staff_id;
    INSERT INTO public.staff_audit(actor_id,employee_id,action,reason,details)
      VALUES(actor,staff_id,'invitation.failed','Delivery failed; retry required',jsonb_build_object('role',selected_role));
    RETURN;
  END IF;
  IF selected_role <> 'employee' AND NOT rbac_private.has_permission(actor,'role.assign') THEN
    RAISE EXCEPTION 'Access denied' USING ERRCODE='42501';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=invited_user AND lower(email)=lower(staff.work_email))
    OR (staff.auth_user_id IS NOT NULL AND staff.auth_user_id<>invited_user) THEN
    RAISE EXCEPTION 'Invitation identity mismatch' USING ERRCODE='22023';
  END IF;
  -- Only a new identity receives an initial role. A resend must never restore
  -- a removed grant or change later role assignments.
  IF staff.auth_user_id IS NULL THEN
    IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=invited_user) THEN
      RAISE EXCEPTION 'Invited identity already has roles' USING ERRCODE='22023';
    END IF;
    SELECT id INTO STRICT selected_id FROM public.roles WHERE code=selected_role;
    INSERT INTO public.user_roles(user_id,role_id,granted_by) VALUES(invited_user,selected_id,actor);
    INSERT INTO public.access_audit(actor_id,target_user_id,action,old_roles,new_roles,reason)
      VALUES(actor,invited_user,'roles.changed','{}',ARRAY[selected_id],'Initial role from staff invitation');
  END IF;
  UPDATE public.employees SET auth_user_id=invited_user,updated_at=now() WHERE id=staff_id;
  UPDATE public.profiles SET is_active=false,first_name=staff.first_name,last_name=staff.last_name WHERE id=invited_user;
  UPDATE public.staff_invitations SET state='sent',sent_at=now(),expires_at=now()+interval '7 days',lease_until=NULL WHERE employee_id=staff_id;
  INSERT INTO public.staff_audit(actor_id,employee_id,action,reason,details)
    VALUES(actor,staff_id,'invitation.sent','Identity linked; awaiting verified onboarding',jsonb_build_object('role',selected_role));
END; $$;

REVOKE ALL ON FUNCTION public.claim_staff_invitation(uuid,uuid,text),public.finish_staff_invitation(uuid,uuid,uuid,uuid)
  FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_staff_invitation(uuid,uuid,text),public.finish_staff_invitation(uuid,uuid,uuid,uuid)
  TO service_role;

COMMIT;
