# Website Course — 35-Question Assessment Replacement Bank (Review Draft)

**Status:** Editorial proposal only. Do not import into production until reviewed, mapped to the existing seven module quizzes, and approved. Preserve quiz/question/answer-key IDs through a versioned migration or create a new assessment version; never overwrite historical attempt evidence.

**Design:** Five questions per module; single best answer; one point each. Proposed module pass policy remains subject to product-owner approval. The existing 70% threshold on three-question quizzes effectively demands 3/3. With five questions, 4/5 = 80% and 3/5 = 60%; confirm rounding and pass behaviour in a test environment before release.

## Module 1 — Website foundations and planning

1. A Nairobi repair business wants a website mainly to receive qualified service enquiries. What should be defined first?
   - A. A list of animations
   - B. The primary audience, user need and measurable website goal
   - C. The hosting provider's logo
   - D. The number of stock photos
   - **Answer: B.** The goal and audience guide structure, content and measurement.

2. Which is the strongest first step before choosing a website platform?
   - A. Buy the most expensive plan
   - B. Map required features, content ownership, budget and maintenance capacity
   - C. Choose a theme based only on its demo
   - D. Register several unrelated domains
   - **Answer: B.** Platform choice should follow requirements and operating constraints.

3. A client needs editable pages, a product catalogue and simple staff updates, but no custom workflow. What is the sensible approach?
   - A. Automatically build a custom framework
   - B. Compare maintainable CMS/e-commerce options against the requirements
   - C. Use a static image as the whole site
   - D. Avoid documenting requirements
   - **Answer: B.** Select the simplest maintainable option that meets real needs.

4. What belongs in a useful website brief?
   - A. Audience, purpose, pages, features, content, constraints and success measures
   - B. Only the preferred colours
   - C. Only competitor URLs
   - D. A promise to rank first on Google
   - **Answer: A.** A brief makes scope and acceptance criteria testable.

5. A stakeholder requests a booking system after the agreed brochure-site scope is approved. What should the developer do?
   - A. Add it silently
   - B. Explain scope, assess effort/cost and document an approved change
   - C. Remove an existing page without asking
   - D. Ignore the request
   - **Answer: B.** Change control protects delivery expectations and budget.

## Module 2 — Information architecture and user journeys

6. What is the main purpose of a sitemap?
   - A. Show the planned pages and their hierarchy
   - B. Replace all page content
   - C. Store customer passwords
   - D. Measure internet speed
   - **Answer: A.** It makes site structure visible before detailed design.

7. A visitor wants to compare three service packages. Which structure best supports that task?
   - A. Hide prices and descriptions in unrelated blog posts
   - B. Provide a clearly labelled services/pricing area with comparable information
   - C. Put every detail only in the footer
   - D. Require a login before showing basic service information
   - **Answer: B.** Information should be organised around the visitor's decision.

8. What is a user journey?
   - A. A list of colours
   - B. The steps a person takes to complete a goal on the site
   - C. The hosting company's internal workflow
   - D. A record of developer working hours
   - **Answer: B.** Journeys help identify friction and missing information.

9. Which navigation label is clearest for a page describing what a business does?
   - A. Stuff
   - B. Explore
   - C. Services
   - D. More things
   - **Answer: C.** Familiar, descriptive labels improve findability.

10. A page has six equally prominent calls to action with different destinations. What is the best improvement?
    - A. Add six more
    - B. Identify the page's primary user goal and make its main CTA prominent
    - C. Make every button blink
    - D. Remove all links
    - **Answer: B.** A clear hierarchy reduces decision friction.

## Module 3 — Content, copy and visual direction

11. What should a homepage headline communicate most clearly?
    - A. The business value offered and who it helps
    - B. The developer's favourite quote
    - C. A string of unrelated keywords
    - D. A vague slogan with no context
    - **Answer: A.** Visitors should quickly understand relevance and value.

12. Before publishing an AI-generated testimonial, what must the site owner do?
    - A. Publish it if it sounds realistic
    - B. Verify it is genuine, authorised and accurately attributed; otherwise do not present it as a real testimonial
    - C. Add a made-up customer name
    - D. Hide that it was invented
    - **Answer: B.** Fabricated social proof is deceptive.

13. Which image practice is best for performance and accessibility?
    - A. Upload enormous images and omit alternatives
    - B. Use appropriately sized/compressed images and meaningful alt text when informative
    - C. Put all text inside images
    - D. Use a different image format on every page without reason
    - **Answer: B.** Optimisation and useful alternatives support speed and access.

14. What is the best way to use AI to draft a service page?
    - A. Publish without checking claims
    - B. Provide verified business facts and audience context, then fact-check and edit the draft
    - C. Ask it to invent certifications
    - D. Copy a competitor's page verbatim
    - **Answer: B.** AI can assist drafting, but the business remains responsible for accuracy and originality.

15. Which content element most directly helps a visitor take the next step?
    - A. A clear contact or enquiry action with accurate details
    - B. An unrelated decorative quote
    - C. Hidden contact information
    - D. A broken form
    - **Answer: A.** A visible, working contact route supports conversion.

## Module 4 — Design systems and responsive layouts

16. What does responsive design mean?
    - A. The site adapts its layout and usability to different screen sizes and input methods
    - B. The desktop page is merely shrunk to fit a phone
    - C. The site works only in landscape mode
    - D. The site changes its business name on mobile
    - **Answer: A.** Responsive layouts preserve usability across devices.

17. A mobile page has horizontal scrolling because a fixed-width table is too wide. What is the best response?
    - A. Ignore it
    - B. Rework the table/layout for small screens, using a suitable scroll region only where necessary
    - C. Reduce all text to 6px
    - D. Hide the entire page
    - **Answer: B.** Content should remain readable and operable on narrow screens.

18. Which is a good touch-target practice?
    - A. Place tiny links tightly together
    - B. Provide adequately sized, spaced controls that are easy to tap
    - C. Use hover as the only interaction
    - D. Put buttons beneath fixed overlays
    - **Answer: B.** Touch interfaces need forgiving target sizes and spacing.

19. What is the role of a consistent design system?
    - A. Ensure repeated components use coherent typography, spacing, colour and states
    - B. Make every page visually unrelated
    - C. Eliminate content hierarchy
    - D. Prevent future maintenance
    - **Answer: A.** Consistency improves usability and reduces rework.

20. Which contrast choice is generally safer for body text?
    - A. Pale grey on white
    - B. Dark text on a sufficiently light background, meeting applicable contrast criteria
    - C. Yellow on white for long paragraphs
    - D. Text embedded in a busy photo
    - **Answer: B.** Adequate contrast helps more people read content.

## Module 5 — Building and implementing functionality

21. A contact form appears to submit but no message arrives. What should be tested?
    - A. Only the button colour
    - B. Validation, network request, server handling, delivery configuration and success/error feedback
    - C. The homepage slogan
    - D. The footer font
    - **Answer: B.** Test the complete submission path, not just the visual control.

22. Why should form inputs have programmatic labels?
    - A. They help assistive technologies identify each field and improve usability
    - B. They make the page load slower
    - C. They replace server-side validation
    - D. They are only decorative
    - **Answer: A.** Labels provide an accessible name and clear purpose.

23. Which is an appropriate client/server validation approach?
    - A. Client-side validation only
    - B. Server-side validation only with no helpful client feedback
    - C. Provide immediate client feedback and independently validate on the server
    - D. Accept every submitted value
    - **Answer: C.** Client checks aid usability; server checks enforce trust boundaries.

24. A website needs a map embed. What should be considered?
    - A. Privacy, third-party loading, mobile usability and a text alternative/address
    - B. Only the map's colour
    - C. Whether the map can autoplay sound
    - D. Whether to remove contact details
    - **Answer: A.** Embeds can affect privacy, performance and accessibility.

25. What is the safest way to handle API secrets used by a website?
    - A. Put them in public frontend source code
    - B. Store them in an appropriate server-side secret manager/environment and restrict access
    - C. Add them to page metadata
    - D. Share them in a public repository
    - **Answer: B.** Public client code can be inspected by visitors.

## Module 6 — Publishing, SEO, security and performance

26. What does HTTPS provide?
    - A. Encrypted transport and server authentication when correctly configured
    - B. Guaranteed first-place Google ranking
    - C. Proof that all website content is true
    - D. Automatic malware removal
    - **Answer: A.** HTTPS protects data in transit but does not guarantee overall site security.

27. What is the purpose of a page title and meta description?
    - A. Help describe the page in search results and browser contexts
    - B. Replace useful page content
    - C. Guarantee a ranking position
    - D. Store private customer data
    - **Answer: A.** Accurate metadata helps users and search engines understand a page.

28. Which is a sound image optimisation step?
    - A. Serve dimensions appropriate to display size and use modern efficient formats where supported
    - B. Use the largest original file everywhere
    - C. Convert every image into a screenshot
    - D. Disable caching
    - **Answer: A.** Right-sized assets reduce page weight.

29. Before changing DNS to point a domain at a new host, what should be checked?
    - A. Existing DNS records, email dependencies, target records and rollback plan
    - B. Only the logo
    - C. Whether the domain name is short
    - D. Nothing; delete all records first
    - **Answer: A.** DNS changes can interrupt websites and email if dependencies are missed.

30. What is a sensible pre-launch security check?
    - A. Remove all access controls
    - B. Update dependencies, restrict admin access, verify backups/restore process and test forms
    - C. Publish database credentials
    - D. Disable HTTPS
    - **Answer: B.** Security is a set of controls, not a single plugin.

## Module 7 — Testing, launch and maintenance capstone

31. What is the strongest evidence that a website's main enquiry journey works?
    - A. The button is visible
    - B. A test enquiry completes end-to-end and reaches the intended recipient with appropriate feedback
    - C. The page has many animations
    - D. The developer says it should work
    - **Answer: B.** Verify the real outcome, not merely the appearance.

32. Which test set is most useful before launch?
    - A. One desktop screenshot
    - B. Functional, responsive, accessibility, content, SEO, performance and security checks
    - C. Only a spelling check
    - D. Only checking the homepage logo
    - **Answer: B.** Launch readiness spans multiple quality dimensions.

33. What should a launch checklist include?
    - A. Domain/DNS, HTTPS, redirects, forms, analytics, metadata, backups and owner handover
    - B. Only a social post
    - C. Only the colour palette
    - D. A promise that no future maintenance is needed
    - **Answer: A.** Launch requires operational and ownership checks.

34. A site update causes a critical error. What is the responsible response?
    - A. Keep retrying random changes on production
    - B. Follow the incident/rollback plan, restore service and investigate safely
    - C. Delete the domain
    - D. Hide the error from the owner
    - **Answer: B.** Restore service first, then diagnose with evidence.

35. Which metric best indicates whether a service website is achieving its primary goal?
    - A. Number of decorative icons
    - B. Qualified enquiries or completed target actions, interpreted with traffic and quality
    - C. Total words on the homepage
    - D. Number of background colours
    - **Answer: B.** Measure outcomes aligned to the business objective.

## Release review checklist

- [ ] Confirm each question maps to the actual module outcomes and lesson drafts.
- [ ] Independently verify technical claims and correct answers.
- [ ] Review language, accessibility and Kenyan context.
- [ ] Check no question relies on a paid tool or vendor-specific feature unless taught.
- [ ] Test question randomisation, answer feedback, score rounding and pass threshold in staging.
- [ ] Version the assessment; preserve existing question IDs/attempt history or retain the old version for historical attempts.
- [ ] Obtain course-owner approval before production migration.
