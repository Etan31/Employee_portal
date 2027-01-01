# Identity foundation — migration 008

## Status and scope

Migration 008 adds staff and company records, directory and reporting scopes, invitation
acceptance and lifecycle enforcement. It preserves 006/007 grants. System administrators
never receive private HR access implicitly.

The portal connects sign-in, session management, access checks and invitation acceptance
through the [identity gateway](../README.md#environment). Business pages start empty until their data sources are connected.
The [workspace guide](../README.md#workspaces-and-access) summarizes current boundaries.

## Deploy in order

1. Back up the database and test against staging. Apply **006**, **007**, then
   `supabase/migrations/008_identity_foundation.sql`,
   `supabase/migrations/009_permission_gaps.sql`, `supabase/migrations/010_attendance_leave.sql`
   followed by [011_invitation_roles.sql](../supabase/migrations/011_invitation_roles.sql)
   and [012_undo_countdown.sql](../supabase/migrations/012_undo_countdown.sql) once. On an empty project first use
   `supabase/bootstrap.sql`; do not also apply historical v1/v2 schemas.
   Migration 008 is atomic, intentionally rejects conflicting existing tables, and is not
   a repeatable seed script. Record it in your migration runner before deploying the app.
2. Review the migrated company membership. Existing profiles become staff in Nexus with
   their original active/inactive state. Unknown departments, job titles, manager and
   hire dates are not fabricated. HR must complete those records. Review inactive legacy
   identities before granting restored access. The initial timezone is **Asia/Manila**;
   confirm it before attendance calculations. Configure additional companies through a
   reviewed migration; company switching is not a public operation.
3. In Supabase Auth, disable **Allow new users to sign up**, enable email confirmation,
   configure production SMTP and allowlist the exact portal redirect URL. Set
   `INVITATION_REDIRECT_URL` on the Express/Vercel server (HTTPS in production).
   The URL should be the portal root. Supabase consumes its Auth callback before the
   access resolver sends the invited user to `#/accept-invitation`.
4. Deploy the API and frontend together after the migration. Vite proxies `/api` to
   the configured backend port (default 3000). In production, route `/api/identity`
   and `/api/protected` to Express. Keep both Supabase API keys on the server.
5. Run `pnpm sync:identity` from a **single scheduled worker**, at least once per minute.
   It needs the server environment. Jobs are created transactionally for suspension,
   restoration and deactivation; failed Auth operations remain queued. Monitor nonzero
   exits and old jobs. Do not run overlapping workers. This script is supplied but no
   hosting schedule is created by this change.
6. Exercise real email acceptance in staging, all five roles, an unrelated manager,
   an inactive account, and a multi-role account. No real users/emails are created by
   the automated tests. Verify Auth callback handling and SMTP before inviting staff.

Supabase owns invitation credentials and email verification. Application tables store no
invitation token. See [Auth invitations](https://supabase.com/docs/reference/javascript/auth-admin-inviteuserbyemail),
[Auth configuration](https://supabase.com/docs/guides/auth/general-configuration) and
[redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

## Password recovery

1. In Supabase Auth, set the Site URL to the production portal and [allowlist the exact portal root](https://supabase.com/docs/guides/auth/redirect-urls) for each environment. Set `PASSWORD_RESET_REDIRECT_URL` on the API host to that root without a hash route. The gateway falls back to `CLIENT_URL`, then `INVITATION_REDIRECT_URL`, then `http://localhost:5173/` in development or the Supabase Site URL otherwise. It ignores redirects supplied by browsers.
2. Use the Supabase **Reset Password** template with the standard `{{ .ConfirmationURL }}` link. Configure SMTP for delivery to staff. The portal uses the [implicit callback](https://supabase.com/docs/guides/auth/sessions/implicit-flow). The page consumes the recovery fragment before the normal session client starts, discards the refresh token and verifies the bearer through the identity gateway. Reloading or leaving the reset form requires a fresh link.
3. In staging, request a link for a test employee through `#/forgot-password`. Check the email destination, domain and callback. Choose a matching password of at least 12 characters. Confirm global sign-out, sign in with the new password and verify that reopening the original email link cannot change it again. Supabase controls password policy, link expiry and email rate limits. The page also waits 60 seconds before offering resend.

## Operating flow

Administrators can review and send invitations. Invitees can complete setup in the portal.

- HR records the department, staff number, work name, email, job title, start date,
  reporting manager and reason, then requests an account. A top-level staff member may
  have no manager.
- In **System Administration → Accounts → Account directory**, choose **Invite user**.
  With `INVITATION_REDIRECT_URL` set on the API host, administrators with `account.read`
  and `account.invite` can search their company's pending HR requests by name or work
  email, review the recipient, choose **Access role** and select **Send invitation**. Without that setting, the
  invitation dialog and account directory display an unavailable status. With live delivery configured, the directory and account details show
  the stored invitation status and role for each account.
- Each new account receives one initial role. Employee is the default. Choosing Manager,
  HR Administrator, Support Agent or System Administrator also requires `role.assign`.
  Each role includes its configured shared capabilities. Support ticket access also
  requires queue membership. Later role changes use the separate role assignment RPC.
- Invitee: open the email, set credentials and confirm account ownership. Acceptance
  requires a matching verified Auth email, a linked pending employee, an active company
  and an unexpired sent invitation. The app invitation expires after seven days; Supabase
  email-link expiry is separately configured. Password policy is also enforced by Auth.
- Transfers: HR edits reporting/department with a reason. Team reads resolve the current
  manager each time. Self-reporting and reporting cycles are rejected.
- Suspension: administrators provide a reason. Database/API/RLS access stops immediately,
  including old JWTs. The queued worker bans new Auth login; restoration queues unbanning.
  Existing JWTs are not assumed revoked by an Auth ban.
- Deactivation: ends employment eligibility, removes roles and cancels outstanding
  invitations. Audit records remain. Rehire is deliberately not a one-click reactivation;
  it needs a reviewed lifecycle workflow. Task/ticket reassignment will be added when
  those business records exist in Phases 3–4.

Delivery uses a two-minute database lease and a one-minute resend interval. Provider
failure resets the request for retry. If delivery succeeds but linking fails, access stays
blocked. Retry after the lease expires reconciles a matching Auth identity only if it was
invited after the HR request and is not linked to another staff record. The API distinguishes
reconciliation from a newly sent email. Existing unrelated Auth users are not silently adopted.

## Data and API ownership

`companies`, `departments`, `employees`, `employee_private`, `staff_invitations`,
`staff_audit` and `identity_sync_jobs` have RLS enabled. Browser writes to these tables are
revoked. HR-only private reads check current company membership through a definer predicate.
The directory returns only work fields; start date, staff number and status are self/HR fields.
Administrative listings expose identity metadata without private HR contents.

Transactional authenticated RPCs (errors 42501 forbidden; 22023 invalid workflow/input):

| RPC | Arguments | Authorization / result |
|---|---|---|
| `staff_directory` | `team_only=false` | directory.read; team.read additionally for current direct reports; safe array |
| `my_staff_record` | none | profile.self; own employment record |
| `staff_administration` | none | HR employment capability or account.invite; scoped records and departments |
| `create_department` | `department_name` | HR employment capability; department UUID |
| `save_staff_record` | `record_id` nullable, `fields`, `change_reason` | HR; staff UUID; rejects extra keys |
| `request_staff_invitation` | `staff_id` | HR; pending/unlinked staff only |
| `accept_staff_invitation` | none | verified current invited identity; activates atomically |
| `set_staff_access` | `staff_id`, `new_status`, `change_reason` | account.deactivate; guards transitions/self/last admin |
| `get_staff_audit` | none | audit.read_security; latest 100 company events |

The staff form's fields are `employee_no`, `first_name`, `last_name`, `work_email`,
`department_id`, `manager_id`, `job_title`, `hire_date`. Email is immutable after creation;
changing it requires coordinated identity verification, not a profile patch.

`POST /api/protected/invitations/:staffId/send` accepts a bearer JWT and a body such as
`{"role":"manager"}`. The supported codes are `employee` (default for an empty body),
`manager`, `hr_administrator`, `support_agent` and `admin`. The database checks
`account.invite` and, for non-Employee roles, `role.assign` both before delivery and
when linking. The invitation stores the chosen role. A retry of an expired delivery
lease must use that role. Linking records the grant in the access audit. Resending
does not reapply grants. The API returns `{sent:true,reconciled:false}` or `{sent:false,reconciled:true}`.
400 invalid ID/body; 401 invalid session; 403 unauthorized; 409 lease/state/linking conflict;
502 mail provider failure; 503 configuration/access unavailable. Only service_role may
execute the claim/finish RPCs, which also recheck the administrator's current permission.

`user_roles.starts_at/ends_at` are enforced by both access resolution and RLS permission
checks. The role editor is a preview. Assigning roles anew through the RPC replaces
their previous windows. Business-specific scope
tables and approval workflows belong to their later slices; a role flag is not row access.

## Verification and next gate

Run the [verification suite](../README.md#verification). PGlite executes the migration
and policy tests locally. Browser tests intercept responses or use a local provider.

Before rollout, check the actual schema, company assignments, SMTP and redirect settings,
invite-only Auth, the identity worker and an authorized email invitation in staging.
Verify that transferring a report changes team scope, pending accounts remain inactive
until verified acceptance, failed provisioning can retry, suspension blocks an existing
session and role changes preserve a last active administrator.
