# Imperial Enterprise Academy

**Learn. Build. Grow.**

A mobile-first learning and digital-products platform by Imperial Enterprise Kenya.

## Stack
- React + TypeScript + Vite
- Tailwind CSS v4
- Supabase Auth + Postgres with Row Level Security
- Vercel hosting
- GitHub source control

## Current stage
Stage 2 foundation: public programme catalogue, Supabase email/password authentication, student profile, role-aware dashboard shell and protected profile/role records.

## Local development
1. Copy `.env.example` to `.env.local`.
2. Add the Academy Supabase URL and publishable key.
3. Run `npm install`, then `npm run dev`.

## Security
- `profiles` and `user_roles` have Row Level Security enabled.
- Students can read and update only their own profile.
- Users can read only their own role; clients cannot grant or change roles.
- New accounts receive the `student` role through a database trigger.
- Never expose a Supabase service-role key or payment credentials in browser code.
- Admin access must be granted from a trusted database/admin workflow, never from user-editable metadata.

## Planned milestones
1. Public website and catalogue
2. Supabase authentication, student dashboard and admin roles (current)
3. Orders, manual M-Pesa verification and protected digital downloads
4. Courses, lessons, progress and certificates
5. Live training schedule, registrations and attendance
6. Daraja automation, notifications and reporting

Course prices are indicative until the Academy formally opens enrolment.
