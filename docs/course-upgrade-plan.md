# Imperial Enterprise Academy — Course Upgrade Plan

**Working branch:** `course-upgrade-2027-01`  
**Scope:** Seven published self-paced courses  
**Status:** Baseline audit complete; no live course records or learner records changed.

## 1. Baseline audit

The current published catalogue contains:

- 7 courses
- 54 modules
- 168 lessons
- 54 module quizzes
- 182 quiz questions
- Every module currently has a quiz.

The flagship **AI Skills for Everyday Life, Work & Business** contains 10 modules and 45 lessons. Its lessons average approximately 4,638 characters and use a more developed learner-facing structure than the other six courses.

The other six courses contain 123 lessons in total. The database audit found that, within each of those courses, the main `THE BIG IDEA`, `STEP-BY-STEP METHOD` and `TRY IT NOW` sections are repeated across lessons. This is a major content-quality issue: lesson titles and learning outcomes change, but the core teaching pattern does not sufficiently change with them.

Across the sample of current quiz questions reviewed, several courses reuse near-identical generic question patterns. Quiz coverage exists, but assessment quality and course-specific relevance need improvement.

All lesson `video_url` and `resource_path` fields checked were empty. The portal does have a course resource hub and assignment content, but separate lesson attachments are not currently connected through those fields.

## 2. Learning design standard

Each upgraded lesson should be written for a beginner and should include, where appropriate:

1. **What you will learn** — two to four observable outcomes.
2. **Plain-language explanation** — define unfamiliar terms and explain why the idea matters.
3. **Worked example** — show the process, not just the final answer.
4. **Kenyan application** — a realistic, clearly labelled fictional example from everyday life, work or a small business.
5. **Guided practice** — a short task the learner can complete with ordinary tools.
6. **Interactive knowledge check** — a course-specific scenario or decision with immediate feedback.
7. **Common mistakes and how to fix them** — practical corrections, not generic warnings.
8. **Take-away deliverable** — a tangible output learners can save or use.
9. **Recap and reflection** — concise summary and one transfer question.

Not every lesson needs every section in exactly the same order. The teaching method must suit the topic. Avoid boilerplate and avoid repeating the same example, prompt or exercise in neighbouring lessons.

## 3. Course-specific upgrade direction

### AI Skills for Everyday Life, Work & Business
- Retain its beginner-friendly breadth and stronger existing structure.
- Improve explanations of AI concepts, limitations, data privacy, verification and responsible use.
- Use distinct examples for everyday tasks, job seekers, office work and small businesses.
- Add simple exercises that help learners recognise AI, compare outputs, improve prompts and verify claims.
- Strengthen the final project with clear milestones and an accessible assessment checklist.

### AI for Entrepreneurs and SMEs
- Teach opportunity selection, task mapping, cost/risk thinking and practical adoption.
- Use realistic SME workflows: customer enquiries, stock communication, bookkeeping preparation, marketing and administration.
- Require learners to distinguish measured savings from assumptions.
- Capstone: a small-business AI adoption plan with one low-risk pilot.

### AI for Productivity and Professional Work
- Focus on personal workflows, email, meetings, reports, research, planning and task management.
- Teach verification, confidentiality, human approval and workplace policy.
- Capstone: a repeatable AI-assisted work system with a before/after process comparison.

### AI-Powered Digital Marketing for Small Businesses
- Cover audience research, offer clarity, channel-specific content, local search, campaign planning and measurement.
- Use realistic Kenyan SME scenarios and fact-checked sample briefs.
- Teach learners to avoid invented testimonials, unsupported claims and misleading performance promises.
- Capstone: a practical campaign pack with a measurement plan.

### Build Websites with AI: From Idea to Launch
- Teach planning, domain/hosting concepts, page structure, copy, responsive design, forms, accessibility, SEO, testing and launch.
- Explain technical concepts in beginner language and include screenshots or visual walkthroughs where available.
- Use a safe demo project and a pre-launch checklist.
- Capstone: a responsive website prototype with evidence of testing.

### ChatGPT Mastery for Kenyan Small Business Owners
- Focus specifically on ChatGPT workflows for business owners, not generic AI introductions.
- Include setup and privacy, prompt patterns, business writing, customer service, sales support, analysis and reusable workflows.
- Include realistic examples with fictional business data.
- Capstone: a tested business prompt playbook and one supervised workflow.

### Prompt Engineering Masterclass
- Teach prompt structure, context, constraints, examples, iteration, evaluation and reusable prompt systems.
- Progress from simple prompts to multi-step workflows and evaluation.
- Include before/after comparisons and scoring rubrics.
- Capstone: a tested prompt library with use cases, limitations and evaluation evidence.

## 4. Interactive learning approach

The current learner portal supports Markdown lesson content, module quizzes, a 28-day AI challenge, bookmarks/notes, resource hubs and final project submissions.

The upgrade should build on these capabilities. Proposed additions:

- Short in-lesson scenario checks with instant feedback.
- Prompt-building exercises with editable fields and a copy function.
- Checklists and guided mini-projects.
- Before/after comparisons and self-review rubrics.
- Course-specific question banks with explanations for correct and incorrect choices.
- Downloadable worksheets, templates and checklists for substantial assignments.

Any new activity format must remain mobile-friendly, keyboard accessible and safe for learners. If learner answers are saved, use an authenticated, row-level-secured storage design. Do not put correct answers or sensitive assessment keys in public lesson content.

## 5. Assessment standard

- Replace generic repeated questions with topic-specific questions.
- Use applied scenarios, not only recall.
- Explain why the correct answer is right and why tempting alternatives are wrong.
- Keep the current passing threshold and certificate eligibility rules unless separately reviewed and approved.
- Preserve existing quiz IDs and historical attempts wherever possible; do not delete quizzes or answer keys as a shortcut.

## 6. Safety and quality controls

- Use fictional or anonymised people, businesses and data in examples.
- Never ask learners to enter passwords, PINs, OTPs, identity numbers or private customer data into AI tools.
- Distinguish general educational information from legal, financial, medical or other professional advice.
- Verify current product instructions and tool features before publishing them.
- Do not claim that the Academy or its courses are accredited, certified by an external awarding body or officially endorsed unless documentary evidence is available.
- Label fictional case studies as examples, not testimonials.
- Make outcomes practical and achievable; do not promise income, jobs or business growth.

## 7. Implementation and release sequence

1. Complete a lesson-by-lesson content audit and identify duplicated, thin, outdated or unclear sections.
2. Produce an upgraded flagship course draft and review it for accuracy, clarity, progression and assessment alignment.
3. Build and test the reusable interactive lesson activity format on a non-production branch.
4. Upgrade flagship lessons and assessments in a reviewable draft.
5. Test the learner experience on mobile and desktop, including progress, quizzes, resources and certificate eligibility.
6. Apply the same course-specific standard to the remaining six courses.
7. Back up existing lesson and assessment records before any production data update.
8. Publish only after content and technical checks pass. Keep rollback data and avoid changing existing enrolment, payment, progress or certificate records.

## 8. Protected records

The following must not be changed as part of lesson-content work unless a separate approved requirement makes it necessary:

- Course and module identities/IDs
- Existing learner enrolments and payment records
- Lesson progress records
- Quiz attempt history
- Certificate records and eligibility rules
- M-Pesa checkout and callback flows
