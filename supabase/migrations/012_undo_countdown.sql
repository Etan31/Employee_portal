BEGIN;

-- Existing profile grants are column-specific. Only the RPC can change these fields.
ALTER TABLE public.profiles
  ADD COLUMN undo_seconds integer NOT NULL DEFAULT 5 CHECK (undo_seconds IN (3, 5, 10, 20)),
  ADD COLUMN undo_revision integer NOT NULL DEFAULT 0 CHECK (undo_revision >= 0);

-- Keep the 008 eligibility, onboarding and effective role checks. Return the
-- preference with the existing account refresh, including on other devices.
CREATE OR REPLACE FUNCTION public.get_access_context(subject uuid DEFAULT auth.uid()) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF subject IS NULL OR (subject IS DISTINCT FROM auth.uid() AND auth.role() IS DISTINCT FROM 'service_role') THEN
    RAISE EXCEPTION 'Access denied' USING ERRCODE='42501';
  END IF;
  IF NOT rbac_private.eligible(subject) THEN
    RETURN jsonb_build_object('active',false,'roles','[]'::jsonb,'permissions','[]'::jsonb,
      'onboarding',EXISTS(SELECT 1 FROM public.employees e JOIN public.staff_invitations i ON i.employee_id=e.id
        WHERE e.auth_user_id=subject AND e.employment_status='pending_onboarding' AND e.account_status='invited' AND i.state='sent'));
  END IF;
  RETURN (SELECT jsonb_build_object('active',true,'profile',jsonb_build_object('id',p.id,'email',p.email,
    'first_name',p.first_name,'last_name',p.last_name,'avatar_url',p.avatar_url)
    || CASE WHEN rbac_private.has_permission(subject,'preferences.self')
       THEN jsonb_build_object('undo_seconds',p.undo_seconds,'undo_revision',p.undo_revision)
       ELSE '{}'::jsonb END,
    'roles',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',r.id,'code',r.code,'name',r.name))
      FROM public.user_roles ur JOIN public.roles r ON r.id=ur.role_id WHERE ur.user_id=subject
      AND ur.starts_at<=now() AND (ur.ends_at IS NULL OR ur.ends_at>now())),'[]'::jsonb),
    'permissions',COALESCE((SELECT jsonb_agg(code) FROM public.permissions WHERE rbac_private.has_permission(subject,code)),'[]'::jsonb))
    FROM public.profiles p WHERE p.id=subject);
END; $$;

-- Compare and update in one statement. An older tab cannot undo a newer edit,
-- even if that edit returned the countdown to the same number of seconds.
CREATE FUNCTION public.set_undo_countdown(seconds integer, expected_revision integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  account_id uuid := auth.uid();
  result jsonb;
BEGIN
  IF account_id IS NULL OR NOT public.has_permission('preferences.self') THEN
    RAISE EXCEPTION 'Access denied' USING ERRCODE = '42501';
  END IF;
  IF seconds IS NULL OR seconds NOT IN (3, 5, 10, 20) OR expected_revision IS NULL OR expected_revision < 0 THEN
    RAISE EXCEPTION 'Invalid countdown or revision' USING ERRCODE = '22023';
  END IF;

  UPDATE public.profiles
    SET undo_seconds = seconds, undo_revision = undo_revision + 1
    WHERE id = account_id AND undo_revision = expected_revision
    RETURNING jsonb_build_object('saved', true, 'seconds', undo_seconds, 'revision', undo_revision) INTO result;
  IF FOUND THEN RETURN result; END IF;

  RETURN (SELECT jsonb_build_object('saved', false, 'seconds', undo_seconds, 'revision', undo_revision)
    FROM public.profiles WHERE id = account_id);
END; $$;

REVOKE ALL ON FUNCTION public.set_undo_countdown(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_undo_countdown(integer, integer) TO authenticated;

COMMIT;
