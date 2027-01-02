# Set up a replacement Supabase project

A new project starts empty. Back up existing data before moving projects. The portal uses Supabase for identity and authorization. Business previews do not persist their samples.

## 1. Create the project

Visit https://supabase.com/dashboard and create a new project in your organization.
Choose a name such as employee-portal-dev, save a strong database password privately,
and choose a nearby region. Wait until provisioning finishes.

## 2. Create the database tables

In the new project's SQL Editor, create a query, paste all of supabase/bootstrap.sql,
and run it once. It runs in a transaction and creates roles, profiles, notifications,
and office_location_history, with RLS and automatic profile creation.

Apply migrations 006 through 012 in order. See [RBAC setup](../docs/RBAC.md) for the first administrator after 006 and [identity deployment](../docs/identity-foundation.md#deploy-in-order) for staff migration, eligibility and later steps. Skip historical schemas and example policy scripts. After 006, `user_roles` controls assignments. Newly created identities need explicit provisioning.

## 3. Configure local authentication

Enable email/password login and email confirmation. Disable public signup. Set the Site URL and allowed redirect to your portal root, normally http://localhost:5173/ in development. Check the invitation redirect, SMTP settings and worker before staging an invitation.

## 4. Configure the API and verify

Use the [server environment and local startup guide](../README.md#environment). Keep API keys in the server environment. Start both Express and Vite. Check `/health/db` on the API port and sign in using a provisioned account. Verify access resolution, allowed routes, forbidden entries and sign-out. The browser should contact the same-origin identity endpoints without an API key or cookies.

Check self-only profile access, assignment restrictions and revocation with the API and database tests. The profile and administration pages display examples. For a project replacement, close older portal tabs and remove only the old project's session entry if needed.
