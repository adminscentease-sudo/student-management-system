# QCU Student Information System

Supabase-backed student information system. The original HTML/CSS styling from the supplied ZIP is preserved in the integration package.

## Backend project

- Supabase project: `student-management-system`
- Project reference: `ipjlesklwwgusewrmvjo`
- Region: Singapore (`ap-southeast-1`)
- API URL: `https://ipjlesklwwgusewrmvjo.supabase.co`
- Database tables: `public.student_records`, `public.student_audit_log`

## Administrator setup

1. In Supabase, open **Authentication → Users** and create an admin user with an email and strong password.
2. Open the new user's details and set **App Metadata** to `{"role":"admin"}`.
3. Do not set the role in editable User Metadata. RLS checks the trusted App Metadata claim.
4. Sign in from `Admin.html` using that email and password.

No admin account or password has been created in this project yet. Never add a service-role key to browser code or GitHub.

## Security and data

The migration in `supabase/migrations/202612040001_initial_student_management.sql` creates the student schema, validation constraints, audit trigger, admin-only Row Level Security policies, and Realtime publication. The frontend uses the Supabase publishable key only.

The database starts empty. No demo student records are inserted.

## Deployment

When the full site files are in the repository root, enable GitHub Pages from **Settings → Pages → Deploy from branch → main → /(root)**. Add the published Pages URL to Supabase **Authentication → URL Configuration** as the Site URL and an allowed redirect URL.

The complete patched source package is provided separately as `student-management-system-supabase.zip`; extract its `Student Management System` folder contents into the repository root before enabling Pages.
