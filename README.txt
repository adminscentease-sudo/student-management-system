QCU STUDENT INFORMATION SYSTEM — SUPABASE BACKEND EDITION

The original HTML/CSS design and page layout are retained. Student records and administrator authentication now use Supabase instead of browser localStorage/demo credentials.

FILES
- Admin.html, Board.html, Add.html, Manage.html, Report.html, Improvement.html
- System.css, System-CSS-AddOn.css
- JS/ (shared Supabase integration and page scripts)
- Pictures/ (original QCU images)

SUPABASE PROJECT
- Project: student-management-system
- Project ref: ipjlesklwwgusewrmvjo
- Region: ap-southeast-1 (Singapore)
- URL: https://ipjlesklwwgusewrmvjo.supabase.co
- Frontend uses the publishable key in JS/Common.js. This key is intended for browser use; Row Level Security protects the data.

ADMIN ACCOUNT SETUP (REQUIRED BEFORE LOGIN)
1. Open the Supabase project dashboard and go to Authentication → Users.
2. Create an administrator user with an email and a strong password.
3. Open that user's details and set the user App Metadata to: {"role":"admin"}
   Set this in App Metadata (trusted metadata), NOT User Metadata.
4. Sign in through Admin.html using the admin email and password.
5. Only users with app_metadata.role = admin can read or modify student records. Do not put service-role or secret keys in this repository.

DATABASE
The schema and security migrations have already been applied to the new project:
- public.student_records (unique Student ID, validated profile and academic fields, timestamps)
- public.student_audit_log (insert/update/delete history)
- RLS policies restricted to authenticated users whose trusted app_metadata role is admin
- Realtime enabled for student_records
- Database constraints validate Student ID, age, Philippine mobile number, sex, year level, section, and year/section match.

RUN / DEPLOY
1. In GitHub, open Settings → Pages and select GitHub Actions as the build and deployment source. The included .github/workflows/pages.yml deploys the repository on each push to main.
2. In Supabase Authentication → URL Configuration, set the Site URL and add this Redirect URL: https://adminscentease-sudo.github.io/student-management-system/**
3. Open Admin.html to sign in. All protected pages require an authenticated admin session.

FEATURES
- Supabase Auth email/password login and logout; no hardcoded demo password.
- Student add, view, edit, delete and duplicate-ID protection.
- Server-side validation and RLS authorization.
- Dashboard counts and recent records from the database.
- Search, filters, pagination, reports, CSV export and printing.
- Realtime refresh when records change in another session.
- Audit log maintained by database triggers.

IMPORTANT
- The database starts empty. No demo students or fake dashboard counts are inserted.
- The browser publishable key is not a secret. Never add a service_role key to HTML/JS or GitHub.
- The current form uses the source project's Sex values (Male, Female, Intersex, Prefer not to say), contact format 09XXXXXXXXX, Student ID NN-NNNN, and section/year rules.
- The existing frontend's localStorage student data is no longer authoritative. If you need to migrate old browser-only records, export them before clearing browser data and import them through an authenticated admin workflow.
