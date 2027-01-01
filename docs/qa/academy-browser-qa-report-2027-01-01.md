# Imperial Enterprise Academy — automated browser QA report

**Date:** 2027-01-01  
**Repository:** `MARTINMWIRIGI/imperial-enterprise-academy`  
**Branch:** `academy/course-excellence-phase-1`  
**Source commit tested:** `3200139d55e807061e1b00423e438698aa7b2a6f`  
**Status:** Local production build and automated browser checks passed. Latest source has not yet been deployed to a Vercel preview because the team deployment allowance is exhausted.

## 1. Build verification

Pulled the exact review branch into a clean QA workspace and ran:

```bash
npm install
npm run build
```

The build completed successfully:
- TypeScript project build passed.
- Vite production build passed.
- 1,648 modules transformed.
- No TypeScript or bundling errors.
- The repository does not contain a package-lock file, so `npm ci` is not available; `npm install` was used.

The build emits the existing non-blocking install-script warning for `esbuild`. This is not a TypeScript or application build failure.

## 2. Public-page browser coverage

Used Chromium and axe-core against the local production build at these viewport sizes:
- Desktop: 1280 × 800
- Tablet: 768 × 1024
- Mobile: 390 × 844

Tested routes:
- `/`
- `/programmes`
- `/about`
- `/how-it-works`
- `/ai-challenge`

Results across all 15 route/viewport combinations:
- 15/15 pages loaded successfully.
- 0 JavaScript page errors.
- 0 browser console errors.
- 0 failed HTTP responses.
- 0 horizontal-overflow cases.
- 0 axe-core violations for WCAG 2 A/AA and WCAG 2.1 A/AA rules.

These are automated checks; they do not replace a full manual visual review with real devices and assistive technology.

## 3. Navigation and authentication UI checks

Verified without submitting credentials or creating an account:
- Desktop: hamburger control is hidden; the desktop header sign-in action opens the sign-in dialog.
- Tablet and mobile: the hamburger control is visible and opens the main navigation drawer.
- The drawer's sign-in/create-account action opens the sign-in dialog.
- Sign-in dialog exposes labelled, required email and password fields.
- The create-account action opens the registration dialog.
- Registration dialog exposes labelled, required full-name, email and password fields.
- Automated accessibility scan of the sign-in and registration dialog states returned zero violations.
- No real sign-in, account creation, password reset email, checkout or payment was submitted.

## 4. Defects found and corrected

### Public-page contrast
Initial axe-core checks identified low-contrast secondary text, programme metadata, step labels and one blue call-to-action on public pages. Updated the public stylesheet with darker, readable text and brand-blue values while preserving the existing visual direction.

### Footer logo accessible name
Removed an overriding `aria-label` from the footer logo link so its visible brand text supplies the accessible name.

### Tablet navigation
The responsive stylesheet forced the hamburger control visible at desktop widths while its drawer was hidden at tablet breakpoints. Corrected the responsive rules:
- hide the hamburger above 1024px;
- show it at 1024px and below;
- explicitly show the public and learner/admin navigation drawers at the same tablet/mobile breakpoint.

The final local browser pass confirmed the desktop/tablet/mobile states and no horizontal overflow.

## 5. What was not tested

No test learner or admin credentials were supplied for this pass. The following production-connected flows remain unverified:
- real learner/admin authentication and role enforcement;
- enrolment and course access with an actual account;
- lesson progress persistence;
- quiz submission and score persistence;
- capstone submission and reviewer workflow;
- M-Pesa checkout, payment confirmation and course unlocking;
- certificate issuance and verification;
- live Supabase RLS and RPC behaviour from an authenticated browser session.

No production database calls or writes were made as part of this QA pass. No learner, enrolment, payment, progress, quiz-attempt, submission, review or certificate records were changed.

## 6. Vercel preview limitation

The previous READY preview is for commit `1fb4bb89196816ca31a9f888ea99388a0111a67d`; it does **not** contain the QA fixes documented here.

A new preview deployment for the latest branch head was attempted but Vercel returned:
- `402 payment_required`
- resource: `api-deployments-free-per-day`
- retry guidance: 24 hours

A deployment lookup for the latest source commit returned no deployment. The Vercel CLI fallback was also unavailable in the QA workspace because its stored token was invalid. No production deployment or alias promotion was attempted.

## 7. Release safeguards

- PR #31 remains draft and unmerged.
- All QA fixes and this report are on the review branch only.
- No production lesson content, quizzes, answer keys, functions or learner records were changed.
- The earlier AI Skills formatting cleanup remains the only production content change made during the wider course-excellence work.
- No verified restorable production backup is recorded; the user explicitly waived the backup step.
- Do not merge or promote this branch until a current preview can be built, authenticated learner/admin flows can be tested safely, remaining manual visual QA is complete and release approval is obtained.