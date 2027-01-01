# Website course — production lesson migration map and review plan

**Course:** Build Websites with AI: From Idea to Launch  
**Course ID:** `2d3e4037-3021-4709-9e1e-f398ac632311`  
**Slug:** `build-websites-with-ai`  
**Status:** Review-only mapping. No production lesson content has been changed.

## 1. Read-only findings

The live course has seven modules and 21 lessons. Each of the six teaching modules has the expected three lesson types (Understand, Apply, Guided practice); the seventh is the capstone. The existing module and lesson IDs, order and durations are listed below so a future migration can target stable IDs rather than titles.

A targeted read-only marker check found:
- 21 lessons total.
- 7 lesson bodies contain a customer-segment phrase. This is likely unrelated boilerplate in a website-building course and needs full-context review/removal in the proposed rewrite.
- 14 lesson bodies matched at least one of the broad audit markers, so the entire course needs lesson-by-lesson content review against the website-specific outcomes.
- This is not evidence that all 21 lessons are wholly unusable; the complete lesson text must be reviewed before replacing any content.

## 2. Identity-preserving migration map

Keep all IDs, titles, positions and durations exactly as listed. The new lesson content should replace only the content field after review and approval.

| Module / lesson | Module ID | Lesson ID | Existing title | Duration | New content focus |
|---|---|---|---|---:|---|
| 1.1 | `4a3ba5c1-b023-473e-94b4-402b91f5cdc0` | `ccdde1ba-7038-492f-b883-d6b2d195698f` | Understand: Website Planning and AI Foundations | 15 min | Website purpose, audience, goals, platform choices, AI's role and limitations |
| 1.2 | same | `5504b62e-99b3-468d-81ea-589ce00d5350` | Apply: Website Planning and AI Foundations | 15 min | Compare a brochure site, catalogue and lead-generation site; select a proportionate platform |
| 1.3 | same | `c20d15a7-2f28-4cfc-8e79-573670e9a64f` | Guided practice: Website Planning and AI Foundations | 15 min | Create a website goal, audience profile, success measures and platform decision |
| 2.1 | `b33f4b62-5164-4391-997a-c6b256914026` | `8d35466c-0f45-42ab-a8aa-e54dbe2b887b` | Understand: Write a Website Brief | 15 min | Scope, business facts, audience needs, features, constraints, content ownership and acceptance criteria |
| 2.2 | same | `567976af-c9ba-4958-be73-661551760129` | Apply: Write a Website Brief | 15 min | Turn a fictional client interview into a scoped brief and flag missing facts |
| 2.3 | same | `3c84eaf5-157c-444d-9729-c14ed347da07` | Guided practice: Write a Website Brief | 15 min | Produce a complete brief with goals, audience, pages, features, constraints and approval |
| 3.1 | `f044e291-6ca6-448c-9a72-ca0852003e3f` | `1e8db09a-0188-48cb-815b-99ee1653016f` | Understand: Plan Pages and User Journeys | 15 min | Sitemap, navigation hierarchy, page purpose, user journeys, calls to action and conversion paths |
| 3.2 | same | `d3e163de-7188-4856-a34f-f1f6eb24af67` | Apply: Plan Pages and User Journeys | 15 min | Build a sitemap and map visitor journeys from entry page to desired action |
| 3.3 | same | `01667a29-3661-406e-baa6-0333af29d62c` | Guided practice: Plan Pages and User Journeys | 15 min | Submit a sitemap, page-purpose matrix and two user journeys |
| 4.1 | `6c22eba4-8b53-49d8-bb0d-bf2a7dcc5004` | `91772b9a-3168-409a-b73a-bc3d5b408091` | Understand: Website Copy and Visual Direction | 15 min | Page copy, headline hierarchy, trust signals, visual consistency, image rights and accessibility |
| 4.2 | same | `18104047-58be-4e12-a611-db6b2c5bda7a` | Apply: Website Copy and Visual Direction | 15 min | Draft home, service/product and contact page copy from verified business facts |
| 4.3 | same | `5da9bfd5-fa8a-458a-865b-e80799d2ed3d` | Guided practice: Website Copy and Visual Direction | 15 min | Create a copy deck and visual direction brief with image and accessibility notes |
| 5.1 | `2b0128e5-73e6-442c-aa88-8a7d186efe02` | `42f73918-3392-46c3-8478-2df8726433c8` | Understand: Build and Test Responsive Websites | 15 min | Components, responsive layouts, semantic structure, forms, navigation, device testing and usability |
| 5.2 | same | `33dedf8e-a04e-46be-8fed-e9e5a0eda2fa` | Apply: Build and Test Responsive Websites | 15 min | Build a small responsive page and test menu, CTA, form and layout states |
| 5.3 | same | `27344f4b-a0ee-4ab0-803f-795b3b6a9c32` | Guided practice: Build and Test Responsive Websites | 15 min | Run a device-width, keyboard, form and link test; record and fix defects |
| 6.1 | `160d2c4e-cc8d-4135-804f-eb54b0c356db` | `46c3c69a-6663-481d-9cc0-651b9710704c` | Understand: Publish, Secure and Maintain | 15 min | Domain/DNS, hosting, HTTPS, backups, access control, forms, privacy, SEO, performance and maintenance |
| 6.2 | same | `cf30fb36-06cc-4fe9-b8e9-4e8b2b0f343e` | Apply: Publish, Secure and Maintain | 15 min | Walk through a safe launch checklist, metadata, sitemap, robots, HTTPS and post-launch checks |
| 6.3 | same | `b66dd312-ffbc-4667-960a-4f65e175baa2` | Guided practice: Publish, Secure and Maintain | 15 min | Create a launch and maintenance checklist with owners, checks and rollback plan |
| 7.1 | `a2e495ff-4730-4e92-8b72-6aacaab99aa5` | `1ab55485-62d9-4e03-acc3-f085b1146a58` | Capstone brief and success criteria | 20 min | Define a working, responsive business website deliverable and rubric |
| 7.2 | same | `0883399e-6f6d-4a0b-8ba9-c14b62e812d1` | Build, test and document your project | 20 min | Build the site, test key journeys, document deployment and capture evidence |
| 7.3 | same | `468b1493-b1c0-4747-9c45-04aea9f36f09` | Submit, reflect and plan next steps | 20 min | Submit URL/screenshots/checklist, reflect on defects and plan maintenance |

## 3. Six-module content sequence

The existing seven-module structure is retained. The six concept modules should follow this sequence:

1. **Plan:** define the website's purpose, audience, measurable goal and suitable platform.
2. **Brief:** document scope, content, features, constraints, ownership and acceptance criteria.
3. **Structure:** create a sitemap, navigation and user journeys.
4. **Communicate:** write accurate page copy and define an accessible visual direction.
5. **Build and test:** implement responsive pages, navigation, forms and key interactions; test across screen sizes and keyboard use.
6. **Launch and maintain:** configure domain/hosting/HTTPS, metadata and technical SEO, security, privacy, performance, backups and maintenance.

The existing lesson titles can remain unchanged. Where the title says “AI Foundations”, teach AI as a practical assistant for planning and building, not as a substitute for website fundamentals.

## 4. Capstone acceptance standard

The learner must deliver a working, responsive website for a real or clearly labelled fictional organisation. It must include:
- A clear website purpose and audience.
- A coherent sitemap and working navigation.
- Accurate page copy and appropriately licensed or original imagery.
- A responsive layout that works at mobile, tablet and desktop widths.
- At least one working primary conversion route (contact form, booking route, email or WhatsApp link), tested end-to-end where feasible.
- Accessible headings, labels, contrast, keyboard focus and meaningful link text.
- Basic on-page SEO: unique page title, meta description, descriptive headings, canonical URL where applicable, crawlable navigation and sitemap/robots checks.
- HTTPS and a documented approach to form handling, privacy and access control.
- A short test log, known limitations and maintenance plan.

### Proposed rubric (100 points)

| Category | Points | Evidence |
|---|---:|---|
| Brief and scope | 10 | Clear purpose, audience, requirements and constraints |
| Information architecture and journey | 15 | Sitemap, navigation and visitor task flow |
| Content and visual direction | 15 | Accurate copy, hierarchy, trust, image rights and consistency |
| Responsive implementation | 20 | Mobile/tablet/desktop layout and semantic structure |
| Functionality and testing | 15 | Working navigation, CTA/form and documented test results |
| Accessibility and usability | 10 | Labels, keyboard, contrast, headings and readable content |
| SEO, performance and security | 10 | Metadata, crawlability, speed basics, HTTPS and safe forms |
| Reflection and maintenance | 5 | Defect log, limitations and realistic next steps |

The rubric is a proposal for review. Before implementing it, inspect the current database rubric fields and learner submission UI. Do not alter historical reviews or certificate rules silently.

## 5. Migration safeguards

1. Fetch the complete current content for all 21 lesson IDs and preserve a source snapshot in the review branch.
2. Compare each proposed lesson against the matching ID and module; do not update by title or position alone.
3. Confirm no duplicate boilerplate remains and no customer-discovery paragraphs survive unless a specific website lesson genuinely requires them.
4. Verify every example, platform feature, security statement and SEO recommendation; avoid presenting vendor-specific capabilities as universal.
5. Keep all current quizzes and answer keys unchanged during content replacement. Review assessment coverage separately.
6. Align workbook, printable resource, resource hub, learner submission and reviewer rubric before release.
7. Recheck learner activity immediately before any future database write. Preserve learner progress and assessment history.
8. Run build, route smoke tests, mobile/tablet/desktop QA and a full learner-flow test before production approval.

**Backup disclosure:** The user previously asked to skip the backup step. No verified restorable production backup is recorded. This is a review-only mapping; it does not update production lessons or learner data.
