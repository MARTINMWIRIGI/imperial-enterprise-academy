# Build Websites with AI — Module 7 capstone lesson drafts

**Course ID:** `2d3e4037-3021-4709-9e1e-f398ac632311`  
**Course slug:** `build-websites-with-ai`  
**Module:** 7 — Website Launch Capstone  
**Module ID:** `a2e495ff-4730-4e92-8b72-6aacaab99aa5`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

The capstone is a working, responsive business website with a tested visitor journey and launch evidence. Do not claim a website is live or functional without verifying the actual deployment and routes.

---

## Lesson 19 — Capstone brief and success criteria

**Lesson ID:** `1ab55485-62d9-4e03-acc3-f085b1146a58`  
**Duration:** 20 minutes

### Learning outcomes
Learners can choose a bounded website project, define scope and acceptance criteria, plan implementation and prepare a testable capstone.

### Why this matters
The capstone demonstrates that the learner can deliver a usable business outcome—not merely a visually appealing page or an untested AI-generated prototype.

### Worked example
A fictional Nairobi home-repair service needs visitors to understand confirmed services and send an enquiry. The learner builds a small responsive site, uses only owner-approved facts, tests the form with synthetic data and documents the remaining hosting and maintenance tasks. No live client or deployment is implied.

### Capstone outcome

Build a responsive website for a real business with permission or a clearly labelled fictional business. The final site must help a defined audience complete a clear task. It should contain accurate approved content, a logical page structure, responsive layouts and a working contact or enquiry route.

A visual mock-up alone is not sufficient. The project must include a running website or a verifiable test deployment and evidence that the main user journey works.

### Choose a suitable project

Select a project small enough to complete within the course. A five-page service website may be more appropriate than a full ecommerce platform with accounts, payments and inventory.

Verification, privacy and safety: maintain a source-of-truth register for business name, services, contact details, prices, testimonials and qualifications. Obtain owner approval before publishing claims. Use authorised or licensed images and obtain consent for identifiable people. Forms must collect only necessary information and have an approved recipient and handling owner. Never expose API keys, passwords, payment credentials or private customer records. Check accessibility with keyboard, mobile and relevant assistive-technology tests.

Define:
- business and intended audience;
- primary visitor goal;
- page list and sitemap;
- content and assets;
- required functionality;
- platform and hosting approach;
- accessibility and privacy requirements;
- maintenance owner;
- constraints and exclusions.

### Capstone deliverables

1. **Project brief:** goal, audience, scope, constraints and success criteria.
2. **Sitemap and user journey:** page hierarchy and the main visitor path.
3. **Content and visual direction:** approved copy, design system and authorised images.
4. **Working implementation:** responsive pages, navigation and required features.
5. **Functional tests:** forms, links, error and confirmation states.
6. **Accessibility checks:** headings, keyboard, focus, labels, contrast and image alternatives.
7. **Launch evidence:** deployment environment, domain/HTTPS check where applicable and screenshots or test records.
8. **Reflection and maintenance plan:** limitations, known issues, owner and next steps.

### Success criteria

Use the following course rubric:
- brief and scope clarity — 10;
- information architecture and user journey — 15;
- content and visual design — 15;
- responsive implementation — 15;
- functionality and testing — 15;
- accessibility — 10;
- SEO and performance basics — 10;
- security, privacy and responsible AI use — 5;
- reflection and maintenance — 5.

Total: 100 points. A critical issue such as exposed credentials, a broken primary contact route or a materially misleading public claim should be corrected before the project is considered ready, even if the numeric score is high.

### Guided practice
1. Write a one-paragraph project brief.
2. Define the primary audience and action.
3. Create the sitemap and journey.
4. List required content and assets.
5. Define functional and accessibility acceptance tests.
6. Identify launch blockers and maintenance owner.
7. Ask a reviewer to confirm the project is achievable.

### Common mistakes
- Choosing a project too large for the course.
- Building before confirming content and scope.
- Using unlicensed images or invented claims.
- Submitting a screenshot instead of a working site.
- No form or contact test.
- Ignoring mobile and keyboard use.
- No maintenance owner.

### Independent task
Ask a second person to complete the key visitor journey without guidance. Record one point of confusion, the change made and the retest result, then add the evidence to the handover.

### References
W3C WCAG 2.2 Quick Reference: https://www.w3.org/WAI/WCAG22/quickref/; OWASP Web Security Testing Guide: https://owasp.org/projects/web-security-testing-guide (versioned v4.2 is available; v5.0 is in development, so check the current stable release before use); ODPC Data Protection Laws in Kenya: https://www.odpc.go.ke/data-protection-laws-kenya/. Check current versions and apply only the requirements relevant to the actual project.

### Knowledge check

**1. What is required for the website capstone?**  
A. A design screenshot only.  
B. A working responsive website with a tested user journey and launch evidence.  
C. A list of AI tools.  
D. A logo without a website.  
**Correct answer: B.** The project must demonstrate working implementation.

**2. Which is a critical launch blocker?**  
A. A minor decorative preference.  
B. A broken primary enquiry route or exposed credential.  
C. A heading that could be shorter.  
D. An optional animation not included in scope.  
**Correct answer: B.** Core functionality and security must be resolved.

**3. Why define exclusions in the project brief?**  
A. To make scope and boundaries clear.  
B. To hide unfinished work.  
C. To avoid choosing an audience.  
D. To guarantee that no changes occur.  
**Correct answer: A.** Exclusions help keep the project achievable.

### Recap
Choose a bounded project and define its brief, sitemap, content, implementation, tests and launch evidence. A working visitor journey matters more than decorative complexity.

### Reflection
What is the smallest complete website you can build that still solves the visitor's main problem?

---

## Lesson 20 — Build, test and document your project

**Lesson ID:** `0883399e-6f6d-4a0b-8ba9-c14b62e812d1`  
**Duration:** 20 minutes

### Demonstration goal
Guide the learner through building the agreed website scope and collecting evidence for responsive, functional and accessibility testing.

### Learning outcomes
Learners can implement the agreed pages, test key interactions, fix defects and document a release candidate.

### Why this matters
A deployment can appear successful while the actual domain, forms, redirects or access controls are still wrong. Final checks must target the real release environment.

### Worked example
A fictional training provider has a preview deployment and a production domain. The team confirms the production project, checks DNS records against provider instructions, tests the enquiry route on the live domain and records a rollback contact before launch approval.

### Build in a controlled sequence

1. Create the project structure and shared layout.
2. Build the header, navigation and footer.
3. Implement the required pages using the approved sitemap.
4. Add verified content and authorised assets.
5. Implement forms and other scoped features.
6. Apply responsive layout rules.
7. Add metadata and technical basics.
8. Run functional and accessibility tests.
9. Fix critical issues and retest.

Keep routes, content and project requirements consistent with the approved brief. Do not remove working features to simplify a build without recording and approving the scope change.

### Test the main journey

For an enquiry website:
1. Open the homepage on mobile.
2. Find the relevant service.
3. Review the information.
4. Navigate to Contact.
5. Submit a valid test enquiry.
6. Confirm the message reaches the approved recipient.
7. Confirm the visitor receives a clear success message.
8. Test missing required fields and error handling.

Use synthetic test data and an approved recipient. Do not submit real personal information during the exercise.

### Verification, privacy and safety
Confirm the correct production project and domain. Test the actual form recipient and confirmation state with synthetic data. Do not expose credentials in prompts, screenshots, source control or handover notes. Public repositories must not contain secrets; forms must collect only necessary information and have an approved handling owner.

### Test responsive and accessibility behaviour

At minimum:
- test a narrow phone, a wider phone or tablet and desktop;
- check horizontal overflow;
- test navigation with keyboard;
- verify focus indicators;
- check heading order and labels;
- inspect contrast;
- verify informative image alt text;
- test form errors and confirmation;
- ensure content remains readable at zoom.

Automated accessibility tools can identify some issues but cannot replace manual testing.

### Use AI responsibly during implementation

AI can explain code, suggest components and help diagnose errors. It may also invent package APIs, remove needed code or introduce security defects. Review diffs, run tests and keep a working version that can be restored.

### Guided practice
1. Build the shared layout and first page.
2. Add remaining scoped pages.
3. Connect navigation and primary action.
4. Test the form using synthetic data.
5. Run responsive and keyboard checks.
6. Fix and retest defects.
7. Record the final build version and unresolved issues.

### Common mistakes
- Building features not in the brief.
- Breaking routes while changing components.
- Treating a successful build as proof the site works.
- Testing only one device width.
- Using real customer data in form tests.
- Ignoring console errors and failed network requests.
- Forgetting to retest after fixes.

### Independent task
Ask a reviewer to complete one key journey using only your test notes. Record what they could not complete independently, improve the instructions and retest.

### References
Use the selected provider's current official deployment and DNS documentation. For security testing, consult OWASP Web Security Testing Guide: https://owasp.org/projects/web-security-testing-guide.

### Knowledge check

**1. Does a successful code build prove the website is ready?**  
A. Yes, all interactions must work if the build passes.  
B. No, routes, forms, responsive layout, accessibility and content still need testing.  
C. Yes, if AI wrote the code.  
D. Only if the homepage screenshot looks good.  
**Correct answer: B.** Build success is one technical check, not complete QA.

**2. What is the correct way to test a contact form during practice?**  
A. Submit a real customer's personal data.  
B. Use synthetic test information and verify the approved recipient and confirmation behaviour.  
C. Check only the button colour.  
D. Assume the form works.  
**Correct answer: B.** Test the full route safely.

**3. Why retest after fixing a defect?**  
A. To check the fix and ensure it did not break another part of the site.  
B. To make the project take longer.  
C. To avoid recording changes.  
D. To remove the original requirement.  
**Correct answer: A.** Regression checks are part of reliable development.

### Recap
Build from the approved scope, test the real visitor journey and verify responsive, functional and accessible behaviour. Keep evidence and retest after every important fix.

### Reflection
Which test uncovered the most important defect in your project, and how did you verify the fix?

---

## Lesson 21 — Submit, reflect and plan next steps

**Lesson ID:** `468b1493-b1c0-4747-9c45-04aea9f36f09`  
**Duration:** 20 minutes

### Learning outcomes
Learners can prepare a complete website handover, explain project limitations, present launch evidence and plan maintenance.

### Why this matters
A website remains a business asset after launch. Clear evidence, ownership and maintenance instructions help prevent broken contact routes, outdated information and avoidable security problems.

### Worked example
A fictional repair service tests its contact form with synthetic details, confirms the message reaches the approved inbox, checks the mobile layout and records one unresolved DNS question for its hosting provider before launch approval.

### Final submission checklist

Include:
- approved project brief and scope;
- sitemap and primary user journey;
- page copy and asset notes;
- working website URL or verifiable test environment;
- responsive screenshots or test notes;
- navigation and form test evidence;
- accessibility checks;
- page metadata and performance observations;
- security and privacy notes;
- known issues and limitations;
- maintenance owner and schedule.

Do not include secret values, private user information or credentials in the submission. If the project is not publicly deployed, explain the test environment and how the reviewer can verify the functionality.

### Verification, privacy and safety
Use synthetic data for form tests. Confirm the correct environment and approved recipient. Do not expose credentials or include private customer records in the handover. Identify who is responsible for data access, updates, backups and incident escalation.

### Reflect on the result

Answer:
- Does the website solve the intended visitor problem?
- Which user journey works end to end?
- What did mobile testing reveal?
- Which accessibility checks passed or remain incomplete?
- What was changed after testing?
- What limitations remain?
- What would be the next improvement and why?

Do not claim accessibility, security or SEO compliance based only on an AI review or automated scan.

### Handover and maintenance

A basic handover should identify:
- domain and hosting provider;
- project and repository owner;
- authorised administrators;
- how content is updated;
- where secrets are securely managed, without including the values;
- how forms are monitored;
- backup and recovery process;
- domain and hosting renewal dates;
- update and security review schedule;
- escalation contact.

### Next-step plan

**First 7 days:** resolve any critical defects and confirm ownership.  
**First 30 days:** monitor forms, traffic and visitor feedback; update inaccurate or missing content.  
**Quarterly:** review dependencies, permissions, backups, accessibility and performance.  
**When the business changes:** update service details, prices, policies and contact information after owner confirmation.

### Guided practice
1. Use the final checklist to audit your project.
2. Test the primary journey one last time.
3. Prepare a short handover.
4. List known issues and prioritise them.
5. Assign a maintenance owner and review date.
6. Write a reflection supported by test evidence.

### Common mistakes
- Submitting an unverified preview link.
- No evidence that forms work.
- Hiding known issues.
- Including secret values in project documentation.
- No maintenance owner.
- Claiming guaranteed search performance or complete security.

### Independent task
Ask a reviewer to use the handover checklist to complete the main visitor journey. Record one gap, correct the handover and confirm that the reviewer can now complete the task independently.

### References
W3C WCAG 2.2 Quick Reference: https://www.w3.org/WAI/WCAG22/quickref/; OWASP Web Security Testing Guide: https://owasp.org/projects/web-security-testing-guide; ODPC Data Protection Laws in Kenya: https://www.odpc.go.ke/data-protection-laws-kenya. Check the current guidance before publication.

### Knowledge check

**1. What is the best launch evidence?**  
A. A claim that the website is finished.  
B. A working URL or test environment plus documented user-journey, responsive and functional checks.  
C. A screenshot of the editor.  
D. An AI-generated completion statement.  
**Correct answer: B.** Reviewers need verifiable evidence.

**2. What should the handover include?**  
A. Passwords in plain text.  
B. Project ownership, maintenance process, recovery information and renewal responsibilities.  
C. Unverified business claims.  
D. Private customer records.  
**Correct answer: B.** Handover should support safe ongoing ownership.

**3. How should known defects be handled in the submission?**  
A. Hide them.  
B. Document them, prioritise them and explain the next action.  
C. Claim they do not matter.  
D. Delete the test notes.  
**Correct answer: B.** Honest limitations make the handover actionable.

### Recap
Submit a working site with evidence, explain limitations and hand over maintenance. A website is an ongoing business asset, not a one-time screenshot.

### Reflection
What will you monitor during the first month after launch, and who will respond if the main contact route stops working?
