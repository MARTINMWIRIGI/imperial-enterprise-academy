# Academy live production readiness audit — 2 January 2027

## Executive decision

**Release status: BLOCKED — do not merge PR #31, apply review-only SQL, or deploy the branch to production yet.**

This audit used read-only access to the connected Supabase project and Vercel deployment metadata. No production SQL, data, payment, certificate, account, Storage object, Edge Function or deployment was changed.

The connected Supabase organisation is on the **Free** plan. The project is PostgreSQL 17.12 and ACTIVE_HEALTHY. This preserves the no-new-spend constraint.

## 1. Live database and RLS inventory

Read-only catalogue inspection returned:

- 27 application tables in `public`; RLS is enabled on all 27.
- 71 RLS policies across those tables.
- 1 policy explicitly targets `anon`: SELECT of published courses.
- A live `SET LOCAL ROLE anon` read probe returned seven published courses and zero rows for profiles, payments, certificates, enrolments and quiz attempts.
- `FORCE ROW LEVEL SECURITY` is not enabled on the 27 application tables. Table owners and privileged service roles therefore remain outside ordinary RLS enforcement, as expected for this architecture but requiring controlled server-side access.
- The live Storage bucket `academy-private` is private. Storage objects and policies still need full application-level upload/download/delete tests.

### Important grant finding

The live catalogue shows explicit `anon` table privileges on 26 of the 27 application tables, including DML and `TRUNCATE` privileges on many learner/payment/history tables. Current RLS policies block the anonymous row reads tested above, but **TRUNCATE is not governed by RLS**. This is an unnecessary high-risk privilege and must be reviewed and removed in a separately reviewed migration. Do not revoke privileges blindly: first verify Data API callers, functions, default privileges, and intended public reads. The recommended least-privilege target is anonymous SELECT only on published course catalogue data, with no anonymous DML or TRUNCATE on learner, payment, assessment, certificate, profile, role, or Storage metadata tables.

### Supabase Security Advisor findings

Live warning categories include:

- 2 anonymous-executable SECURITY DEFINER functions: `has_published_preview_lesson(uuid)` and `verify_course_certificate(text)`.
- 5 authenticated-executable SECURITY DEFINER functions: certificate eligibility, preview lookup, controlled certificate issuance, quiz submission, and certificate verification.
- Leaked-password protection is disabled.
- Multiple permissive policies are reported on 19 tables.

These warnings are not all proof of exploitable vulnerabilities. Function bodies and caller requirements were inspected. The two anonymous functions have user-facing purposes, but should receive explicit least-privilege review and regression tests. The authenticated functions contain caller checks, but must be verified under real learner/admin roles. Leaked-password protection should be enabled through Auth configuration after checking the learner sign-in/reset UX.

## 2. Account-closure incompatibility with live schema

The live database has 22 public application foreign keys referencing `auth.users(id)`:

- 18 `ON DELETE CASCADE`
- 3 `ON DELETE SET NULL`
- 1 `NO ACTION` (`project_reviews.reviewer_id`)

The cascade relationships include protected academic and commercial records: enrolments, lesson progress, quiz attempts, certificates, payment evidence, AI challenge history, community content, learner work, profiles and role assignments. Direct Auth-user deletion would destroy records that the approved retention policy says must survive.

**Release blocker:** account closure needs a durable retained learner subject, an explicit anonymisation transaction, updated foreign keys and policies, and verified treatment of staff/reviewer attribution. The design remains review-only. Do not delete Auth users or alter these foreign keys in production yet.

## 3. Certificate eligibility is inconsistent in production

Live course structure:

| Course module count | Courses |
|---:|---:|
| 7 | 5 |
| 9 | 1 |
| 10 | 1 |

All seven courses currently have a published quiz in every module.

The live automatic issuer still hard-codes exactly nine modules at positions 1–9. Therefore, the seven-module and ten-module programmes cannot satisfy that automatic path. The manual eligibility function calculates published quizzes dynamically, but does not apply the same capstone safety-score requirement as the automatic path and does not consistently bind the latest review to the latest submission. The certificate insert trigger has a third formulation.

**Release blocker:** consolidate all eligibility and issuance paths into one course-structure-independent contract, then run role, trigger, duplicate, concurrency and regression tests. The tested replacement SQL is still review-only and must not be applied until a migration is approved.

## 4. Live M-Pesa deployment is behind the hardened branch

Live Edge Function inventory:

| Function | Live version | JWT setting | Finding |
|---|---:|---|---|
| `mpesa-stk-push` | 19 | Required | Older source; not the branch's atomic reservation/classification implementation |
| `mpesa-callback` | 16 | Disabled | Older callback implementation; not the branch's handler hardening |

The live STK source still uses a read-then-insert pending-payment check, and treats malformed/ambiguous Daraja responses as rejection rather than preserving an uncertain state for reconciliation. The live callback does not correlate both checkout and merchant request identifiers with the stored payment and STK Query response, does not consistently check conditional update outcomes, and ignores some write errors in failed/manual-review callback branches.

The branch contains newer validation, state guards, reservation design and handler tests. Its STK reservation RPC does **not** exist in the live database, so deploying the branch STK function before the matching SQL and database regression would break the payment flow.

### Verification evidence and limits

- The branch's callback handler suite passed 23 Deno-native tests with mocked Supabase and Safaricom dependencies.
- PostgreSQL callback persistence/concurrency tests passed on synthetic PostgreSQL 16/17.
- The live database currently has 11 M-Pesa STK payment records: 2 verified and 9 rejected; no pending records at the time of this read-only audit.
- No live M-Pesa Edge Function invocation appeared in the inspected recent Edge log window. This does not prove that production Safaricom credentials, callback reachability, STK Query or webhook authenticity work.
- No real Safaricom production transaction was initiated during this audit.

**Release blocker:** run a controlled provider verification against a supported Daraja test environment first. A real production STK prompt is a money-moving action and requires an agreed test phone, amount, timing and explicit confirmation. Do not initiate it automatically.

## 5. Vercel production and learner/admin QA

The current Vercel production deployment remains:

- Deployment: `dpl_81J8svVeBrX8NzPFZQSGJ37FzFxD`
- State: READY
- Branch: `main`
- Commit: `7d3017103fa41a908a4b648bff6dcdfd4c87d3da`

The production deployment is not the current PR #31 head. Vercel reported no runtime errors in the inspected last 24-hour window; there were no runtime log entries in the most recent 50-minute window. These are useful signals, not a learner/admin end-to-end pass.

Public browsing through the available inspection channel could not independently fetch the custom Academy URL. The current logs do show successful authenticated REST reads for course catalogue, profile and role data, but they do not exercise the complete learner journey or administrator workflows.

**Release blocker:** execute authenticated end-to-end journeys with dedicated non-production learner and administrator test accounts, including sign-in, enrolment, lessons, progress, quizzes, feedback, capstone review, certificates, purchases, M-Pesa callback recovery, admin course management, moderation, payments, role boundaries, Storage and account closure. Do not use real learner records as test fixtures.

## 6. Backup and recovery — Free plan limitation

The connected Supabase organisation is confirmed as `tier_free`. Supabase's current documentation states that Free projects do not receive automatic daily backups or PITR; manual CLI exports are required. The standard CLI dump sequence also needs separate handling for Vault secrets, migration history, custom Auth/Storage schema changes and Storage API objects.

No restorable, off-site backup was verified during this audit. The earlier instruction to skip backup does not establish recoverability.

A no-cost manual export/restore runbook is being prepared. A backup is not considered complete until:
1. roles, schema and data are exported;
2. custom Auth/Storage policies and triggers are separately captured;
3. Storage objects are copied separately;
4. the dump is encrypted and stored outside the live project;
5. a restore into an isolated local PostgreSQL/Supabase environment succeeds;
6. key row counts and learner/payment/certificate invariants are checked.

No paid plan, paid PITR add-on or paid staging project is proposed.

## 7. Independent educator review

An AI-generated internal audit cannot truthfully be represented as an independent educator review. A named external educator must review all seven programmes, including learning outcomes, lesson accuracy, sequencing, Kenyan examples, practice tasks, assessment validity, capstone rubrics, accessibility and certificate requirements, and sign the review record.

A reviewer packet and sign-off template are being prepared. This gate cannot be self-certified by the implementation team.

## 8. Required release gates

1. Review and test least-privilege anonymous grants, especially TRUNCATE.
2. Reconcile every live table, policy, grant, trigger, function, FK and Storage policy against source-controlled migrations and synthetic fixtures.
3. Resolve certificate eligibility inconsistency and validate the course-structure-independent implementation.
4. Complete controlled Daraja test verification and reconcile payment state transitions.
5. Obtain successful restorable manual backup and recovery evidence under Free plan.
6. Obtain independent educator sign-off for all seven courses.
7. Complete learner/admin E2E with dedicated test accounts and no production data mutations.
8. Re-run all CI and Supabase security/performance/health checks on the final commit.
9. Obtain explicit release go/no-go after the evidence above is reviewed.
10. Only then schedule the single production release and post-deploy smoke test.

## Final disposition

The live inspection materially improves the evidence base, but also exposes release blockers that the synthetic suites could not reveal. **Do not merge PR #31 or deploy its Edge Functions/SQL yet.** Keep Supabase Free and production data unchanged until the gates above are closed.

## 9. Additional privilege-default inspection

A follow-up catalogue check confirmed that the anonymous grants are not limited to the current tables: default privileges for both `postgres` and `supabase_admin` in the `public` schema also include broad `anon` grants on new tables, functions and sequences. This can silently reintroduce excessive access when future objects are created.

The anonymous role can execute three currently visible public functions: the two intentional public read helpers described above and the M-Pesa verification trigger function. PostgreSQL trigger functions cannot be called as ordinary RPC functions, but their explicit execution grant is unnecessary.

**Required remediation design:** remove anonymous default DML/table/sequence grants and review function execution grants for each function owner; preserve only explicitly approved public course/preview/certificate verification calls. Check both `postgres` and `supabase_admin` default ACLs. Test fresh-table and fresh-function defaults in a disposable PostgreSQL fixture before preparing a migration. Do not apply these changes to production as part of this audit.
