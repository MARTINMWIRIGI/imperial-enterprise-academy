# Imperial Enterprise Academy

**Learn. Build. Grow.**

A mobile-first learning and digital-products platform by Imperial Enterprise Kenya.

## Stack
- React + TypeScript + Vite
- Tailwind CSS v4
- Supabase (planned backend, authentication, database and private storage)
- Vercel (planned hosting)
- GitHub (source control)

## Current stage
Stage 1 foundation: responsive public landing page, programme catalogue, course detail modal and initial brand styling.

The catalogue currently contains proposed launch offers and indicative prices. Checkout, student accounts, payment verification, course delivery and admin tools are not yet active.

## Local development
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```

## Environment variables
Copy `.env.example` to `.env.local` when Supabase integration is introduced. Never commit secrets.

## Planned milestones
1. Public website and catalogue
2. Supabase authentication, student dashboard and admin roles
3. Orders, manual M-Pesa verification and protected digital downloads
4. Courses, lessons, progress and certificates
5. Live training schedule, registrations and attendance
6. Daraja automation, notifications and reporting

## Security principles
- Enforce student/admin permissions with Supabase Row Level Security and server-side checks.
- Never expose Supabase service-role keys or payment credentials in browser code.
- Keep paid digital files private and issue short-lived signed download links.
- Grant access only after payment is verified by a trusted backend/admin workflow.
