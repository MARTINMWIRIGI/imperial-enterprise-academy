# Supabase security and policy-advisor review — 2 January 2027

## Scope

Read-only review of the connected production Supabase project's current Security, Performance and Health advisor findings. No settings, SQL, grants, policies, functions, data or Auth configuration were changed.

## Security findings

### SECURITY DEFINER RPC exposure — review required

The advisor reports two SECURITY DEFINER functions callable by `anon`:

- `public.has_published_preview_lesson(uuid)`
- `public.verify_course_certificate(text)`

It also reports five SECURITY DEFINER functions callable by `authenticated`:

- `public.get_certificate_eligibility(uuid, uuid)`
- `public.has_published_preview_lesson(uuid)`
- `public.issue_course_certificate(uuid, uuid)`
- `public.submit_course_quiz(uuid, jsonb)`
- `public.verify_course_certificate(text)`

These are advisor warnings, not proof that each function is exploitable. Some may be intentional public or authenticated RPC endpoints. However, every endpoint must be checked against its exact definition, EXECUTE grants, caller paths, auth.uid() checks, target-user authorization, search_path, and returned data before changing grants or security mode.

Specific priority:
1. `issue_course_certificate`: confirm a learner cannot issue a certificate for another user by supplying a target user ID.
2. `get_certificate_eligibility`: confirm callers cannot inspect another learner's eligibility by supplying a target user ID.
3. `verify_course_certificate`: confirm public output is deliberately minimal and does not disclose learner identity.
4. `submit_course_quiz`: preserve intended authenticated learner access and verify its in-function identity/enrolment checks.
5. `has_published_preview_lesson`: confirm the function exposes only a boolean and cannot be used to infer unpublished content.

Do not revoke or change any grants blindly: that could break preview access, quiz submission, certificate issuance, or public certificate verification. No production security change is approved by this audit.

### Leaked password protection

The advisor reports that Auth leaked-password protection is disabled. This is an Auth configuration setting, not a database migration. It should be evaluated and enabled through the Supabase Auth settings only after confirming the project's supported plan/feature availability and testing the learner sign-up/password-change experience. No Auth setting was changed.

## Performance findings

The advisor reports multiple permissive RLS policies on 19 tables. Examples include courses, course modules/lessons, enrolments, progress, quiz questions, quiz attempts, certificates, payments, profiles and project reviews.

Multiple permissive policies are not automatically an access-control failure: PostgreSQL combines permissive policies with OR semantics. Consolidation can improve clarity and query planning but must preserve each intended admin, enrolled learner, owner and public-preview path. Treat this as a policy-consolidation backlog, not a reason to remove policies without role-matrix tests.

## Required follow-up validation

- Fetch full definitions and ACLs for all seven function/role findings.
- Search frontend, Edge Function and server call sites for every RPC.
- Test anon, learner A, learner B, admin and service-role access with disposable JWT identities.
- Verify public certificate verification returns no direct personal identifiers.
- Verify cross-user certificate issuance/eligibility requests are rejected.
- Verify quiz submission still enforces authenticated identity, enrolment and attempt limits.
- Consolidate permissive policies only after generating an explicit truth table for each role/action/table.
- Confirm leaked-password protection availability and UX in a non-production environment before enabling.

## Current disposition

- Security advisor: complete; warnings recorded.
- Performance advisor: complete; policy consolidation queued.
- Health advisor: check completed; no additional health issue is recorded in this document.
- Production configuration: unchanged.
- Production data: unchanged.
- Supabase Free: retained.
- No migration, grant, RLS, function, Auth setting, merge or deployment performed.
