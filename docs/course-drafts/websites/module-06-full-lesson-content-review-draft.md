# Build Websites with AI — Module 6 lesson drafts

**Course ID:** `2d3e4037-3021-4709-9e1e-f398ac632311`  
**Course slug:** `build-websites-with-ai`  
**Module:** 6 — Publish, Secure and Maintain  
**Module ID:** `160d2c4e-cc8d-4135-804f-eb54b0c356db`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

Verify platform-specific settings against current official documentation before publication.

---

## Lesson 16 — Understand: Publish, Secure and Maintain

**Lesson ID:** `46c3c69a-6663-481d-9cc0-651b9710704c`  
**Duration:** 15 minutes

### Learning outcomes
Learners can explain the steps required to publish a website, identify basic security and privacy responsibilities, and create a simple maintenance checklist.

### Why this matters
Publishing is not complete when a page first appears online. The site must be secure enough for its purpose, its key journeys must work and someone must own updates, recovery and renewals.

### What publishing involves

Publishing makes a website available at its intended domain. The process commonly includes:
- selecting and configuring hosting;
- connecting the domain and DNS records;
- enabling HTTPS;
- configuring the production environment;
- checking redirects and canonical URLs;
- publishing the approved build;
- testing the live site and contact routes.

The exact process differs by platform. Follow the provider's current official documentation and avoid copying DNS or deployment values from an unrelated project.

### Worked example
A fictional Nairobi catering business prepares a staging site, confirms the correct domain records with its provider, tests HTTPS and enquiry forms, then obtains owner approval before publishing. The handover names the person responsible for renewals and monthly checks.

### Domain and HTTPS basics

A domain is the human-readable address visitors use. DNS records direct the domain or subdomain to the appropriate service. HTTPS encrypts traffic between the visitor and website and helps protect information in transit.

Do not assume HTTPS is active just because the domain resolves. Check the live site, certificate status and redirects. Never expose private keys, API tokens or environment secrets in source code or public repositories.

### Basic website security

- Use strong, unique administrator credentials and multi-factor authentication where supported.
- Keep the platform, dependencies and plugins updated.
- Remove unused accounts and grant minimum necessary permissions.
- Protect forms against spam and validate input.
- Do not store sensitive information unnecessarily.
- Use approved secret management for API keys.
- Back up important content and configuration using a tested recovery process.
- Monitor errors and suspicious activity.
- Keep a clear incident contact and response process.

A beginner checklist does not replace a professional security assessment for a site handling payments, accounts or sensitive data.

### Verification, privacy and safety
Verify DNS instructions and live redirects against the actual hosting project. Test the form using synthetic data and confirm the approved recipient. Keep API secrets in an approved secret manager, collect only necessary personal data and restrict administrator access. A generic AI-generated privacy notice is not legal approval.

### Privacy and forms

Collect only information needed for the stated purpose. Explain why it is collected and how it will be used. Confirm the correct recipient and storage process. Avoid collecting identity documents, payment credentials or sensitive personal details through an ordinary enquiry form.

Privacy notices and legal requirements must be reviewed for the actual business and jurisdiction. Do not copy a generic AI-generated privacy policy and assume it is compliant.

### Search and performance basics

Before launch:
- give each page a meaningful title and description;
- use clear headings and descriptive links;
- provide useful image alternatives;
- check mobile layout;
- compress and size images appropriately;
- remove unnecessary scripts and assets;
- verify robots directives and sitemap behaviour;
- test important pages and forms.

SEO does not guarantee a ranking or traffic level. Avoid claims of guaranteed first-page placement.

### Maintenance plan

A website needs ongoing ownership:
- check forms and key links;
- update content and business details;
- review dependencies and platform updates;
- inspect backups and recovery;
- monitor uptime and errors;
- review access and permissions;
- check performance and accessibility;
- renew domain and hosting services.

### Demonstration prompt

“Create a pre-launch and monthly maintenance checklist for a small business website. Include domain/DNS, HTTPS, redirects, forms, mobile layout, accessibility, page metadata, image performance, administrator access, secrets, updates, backups, monitoring and content ownership. Distinguish tasks the site owner can check from tasks requiring a qualified developer or security specialist. Do not claim legal compliance or guaranteed search rankings.”

### Guided practice
1. List the hosting and domain services used by a sample site.
2. Identify DNS and HTTPS checks.
3. Test the main form and contact route.
4. Review administrator access and secret handling.
5. Create a monthly maintenance checklist.
6. Identify which checks require specialist support.

### Independent task
Create a monthly maintenance checklist for a second fictional site. Assign an owner, frequency, evidence and escalation route for forms, updates, access, backups, renewals and accessibility.

### References
Use the current official documentation from the selected domain/hosting provider for DNS and HTTPS. For security controls, consult recognised guidance such as OWASP's Web Security Testing Guide: https://owasp.org/projects/web-security-testing-guide.

### Common mistakes
- Publishing with placeholder content.
- Copying DNS values from another project.
- Exposing secrets in a public repository.
- No tested backup or recovery plan.
- Treating a generic privacy notice as legal approval.
- Forgetting domain renewals and ongoing ownership.

### Knowledge check

**1. What does HTTPS help protect?**  
A. It guarantees the website has no vulnerabilities.  
B. It encrypts traffic between the browser and website.  
C. It guarantees search rankings.  
D. It replaces backups.  
**Correct answer: B.** HTTPS protects data in transit but does not eliminate all security risks.

**2. Where should API secrets be stored?**  
A. In public frontend source code.  
B. In a public GitHub README.  
C. In an approved secret-management or environment configuration system.  
D. In a visible HTML comment.  
**Correct answer: C.** Secrets must not be exposed in public code.

**3. Why is a tested recovery plan important?**  
A. It proves a site can never fail.  
B. It helps the owner restore the site or its data after loss or a serious incident.  
C. It replaces all security controls.  
D. It automatically renews the domain.  
**Correct answer: B.** Backups are useful only when restoration is understood and tested.

### Recap
Publishing includes domain, DNS, HTTPS and live testing. Security, privacy and maintenance continue after launch. Assign owners and verify each important route.

### Reflection
Who will own monthly website maintenance, and what will they check first?

---

## Lesson 17 — Apply: Publish, Secure and Maintain

**Lesson ID:** `cf30fb36-06cc-4fe9-b8e9-4e8b2b0f343e`  
**Duration:** 15 minutes

### Demonstration goal
Walk through a safe pre-launch checklist for a small website and identify the checks that must be performed on the actual production domain.

### Why this matters
A deployment can appear successful while the actual domain, forms, redirects or access controls are still wrong. The final checks must target the real release environment.

### Learning outcomes
Learners can prepare a launch checklist, verify the domain and HTTPS, test key routes and create a maintenance handover.

### Step 1 — Prepare the release

Confirm:
- the approved source branch or release version;
- the correct hosting project;
- the production domain and DNS configuration;
- the environment variables required by the site;
- that no secrets are committed to the repository;
- the rollback or recovery route;
- the person authorised to approve the release.

Do not deploy to production from an unreviewed branch.

### Step 2 — Verify the domain

Check the DNS instructions in the hosting provider's dashboard. Confirm the exact record type, host/name, target/value and any required proxy settings. Avoid changing unrelated records such as mail records.

After DNS changes, allow for propagation and verify that the intended domain resolves to the correct project. Test both the root domain and any required www or subdomain redirects.

### Step 3 — Test the live website

Use a pre-launch checklist:
- Home and required pages load;
- navigation links work;
- forms submit and reach the correct recipient;
- confirmation and error states are clear;
- images load and fit;
- mobile layout has no horizontal overflow;
- keyboard focus and labels are present;
- HTTPS is valid;
- page titles and descriptions are present;
- no placeholder content or test credentials remain.

### Worked example
A fictional training provider has a preview deployment and a production domain. The team confirms the production project, checks the DNS records against the provider's instructions, tests the enquiry route on the live domain and records a rollback contact before launch approval.

### Verification, privacy and safety
Use the correct environment and synthetic test submissions. Confirm the actual production form recipient and avoid exposing private customer data. Never copy secret values into prompts, screenshots or handover notes; verify that public repositories contain no credentials.

### Step 4 — Create a handover

Record:
- domain and hosting provider;
- project owner and authorised administrators;
- where approved secrets are managed (never include secret values);
- how content is updated;
- how to check forms and errors;
- backup and recovery instructions;
- renewal dates;
- maintenance owner and review schedule.

### Demonstration prompt

“Turn this website launch information into a pre-launch checklist and handover document. Identify missing values without guessing. Include domain, DNS, hosting project, HTTPS, forms, mobile tests, accessibility, metadata, access control, secret handling, recovery and maintenance. Do not include secret values. Mark tasks that require provider or developer confirmation.”

### Guided practice
1. Use a test or staging website.
2. Review the domain and DNS configuration without changing unrelated records.
3. Check HTTPS and redirects.
4. Test navigation and forms.
5. Review mobile layout and keyboard operation.
6. Create a maintenance handover with no secrets.
7. Record unresolved launch blockers.

### Independent task
Create a handover checklist for another website, including the actual domain, provider documentation links, named owner, secret-management location, renewal date, recovery contact and first maintenance review.

### Common mistakes
- Changing mail DNS while trying to connect a website.
- Assuming a preview URL is the production domain.
- Testing a form only visually.
- Forgetting redirects and HTTPS.
- Including credentials in handover notes.
- Publishing without an owner for maintenance.

### Knowledge check

**1. What should you verify before changing DNS?**  
A. The exact provider instructions and intended host/target values.  
B. A value copied from a different website.  
C. All records, including mail records, should be deleted.  
D. A random IP address.  
**Correct answer: A.** DNS changes must match the intended service and avoid unrelated records.

**2. Why test a form on the live site?**  
A. To see only whether it looks attractive.  
B. To confirm the submission reaches the correct approved destination and the visitor receives feedback.  
C. To collect real customer data for practice.  
D. To avoid checking mobile layout.  
**Correct answer: B.** The end-to-end route must work.

**3. What should a website handover never contain?**  
A. Project owner name.  
B. Maintenance schedule.  
C. Secret API keys or passwords in plain text.  
D. Provider documentation links.  
**Correct answer: C.** Handover notes must not expose credentials.

### Recap
Prepare the release, verify domain settings, test the actual live routes and hand over maintenance responsibilities. Never expose secrets or alter unrelated DNS records.

### Reflection
Which launch check would be most damaging to skip on your website?

---

## Lesson 18 — Guided practice: Publish, Secure and Maintain

**Lesson ID:** `b66dd312-ffbc-4667-960a-4f65e175baa2`  
**Duration:** 15 minutes

### Your challenge
Prepare a launch and maintenance plan for your website project using a staging or test environment.

### Learning outcomes
Learners can prepare a launch checklist, test a key user journey, identify security/privacy risks, document blockers and assign ongoing maintenance ownership.

### Why this matters
A safe release needs evidence that the site works, that sensitive values are protected and that someone is responsible after launch.

### Worked example
A fictional repair service tests its contact form with synthetic details, confirms the message reaches the approved inbox, checks the mobile layout and records one unresolved DNS question for the hosting provider before launch approval.

### Part A — Define
List the production domain, hosting project, launch owner and rollback/recovery contact. Do not publish credentials.

### Part B — Prepare
Create checks for DNS, HTTPS, redirects, forms, navigation, mobile layout, accessibility, metadata, performance and security.

### Part C — Apply
Run the checks in a staging or approved test environment. Record the result, evidence and responsible person for each check.

### Part D — Check and improve
Mark blockers, retest fixes and prepare a handover. Confirm the business owner understands how content and domain renewals will be managed.

### Verification, privacy and safety
Use staging or synthetic data for tests. Confirm the correct production project and domain before release. Do not expose credentials or collect real customer data during practice. Ensure forms have an approved recipient and a clear retention/handling owner.

### Common mistakes
Treating a preview URL as production, changing unrelated DNS records, skipping form delivery tests, putting secrets in handover notes and failing to assign renewal or backup ownership.

### Submission evidence
Submit the launch checklist, test results, unresolved blockers, maintenance calendar and handover outline.

### Success criteria
Correct environment; no exposed secrets; tested key routes; clear ownership; documented recovery; and a realistic maintenance schedule.

### Independent task
Ask a reviewer to run one key journey using the handover checklist. Record what they could not complete independently and improve the handover instructions.

### References
Use current provider documentation for domain, DNS and deployment settings. For security testing, consult OWASP Web Security Testing Guide: https://owasp.org/projects/web-security-testing-guide (versioned v4.2 is available; v5.0 is in development, so check the current stable release before use).

### Knowledge check

**1. What should happen if the contact form fails in pre-launch testing?**  
A. Launch and hope it works later.  
B. Record it as a blocker, fix it and retest the full submission route.  
C. Hide the contact page.  
D. Replace it with an invented email address.  
**Correct answer: B.** A core visitor journey must work before launch.

**2. What is a safe way to document environment variables?**  
A. Include their secret values in the handover.  
B. Document their names and where authorised administrators manage them, without exposing values.  
C. Publish them in a screenshot.  
D. Store them in a public issue.  
**Correct answer: B.** Handover can describe secret management without disclosing secrets.

**3. Who should own recurring maintenance?**  
A. Nobody.  
B. A named business or technical owner with a defined schedule and escalation route.  
C. The first website visitor.  
D. The AI model.  
**Correct answer: B.** Maintenance needs clear accountability.

### Recap
A website launch is complete only when key user journeys, security basics and ownership are checked. Keep a written maintenance and recovery plan.

### Reflection
What recurring maintenance task could be missed if no one is explicitly responsible?
