# Build Websites with AI — Module 5 lesson drafts

**Course ID:** `2d3e4037-3021-4709-9e1e-f398ac632311`  
**Course slug:** `build-websites-with-ai`  
**Module:** 5 — Build and Test Responsive Websites  
**Module ID:** `2b0128e5-73e6-442c-aa88-8a7d186efe02`  
**Status:** Editorial review draft only. Preserve existing lesson IDs, titles, order and durations. Do not paste into production until reviewed and approved.

Technical instructions must be checked against the current platform and browser documentation before publication.

---

## Lesson 13 — Understand: Build and Test Responsive Websites

**Lesson ID:** `42f73918-3392-46c3-8478-2df8726433c8`  
**Duration:** 15 minutes

### Learning outcomes
Learners can explain responsive design, identify core page components, understand semantic HTML and describe a practical testing process for layout, functionality and accessibility.

### Why this matters
Visitors use different screens, input methods and assistive technologies. A responsive page must preserve the content and actions they need instead of merely shrinking a desktop layout.

### What responsive design means

A responsive website adapts its layout and content to different screen sizes and input methods. It should remain usable on a small phone, tablet, laptop and large display without forcing visitors to zoom or scroll sideways.

Responsive design is not simply shrinking a desktop page. It involves flexible layouts, images that fit their containers, readable typography, suitable spacing and interactions that work with touch, keyboard and assistive technology.

### Core building blocks

- **HTML:** describes the structure and meaning of page content.
- **CSS:** controls presentation, layout and responsive behaviour.
- **JavaScript:** adds interactive behaviour.
- **Components:** reusable pieces such as navigation, cards, buttons and forms.
- **Assets:** images, icons, fonts and other files used by the page.

Use semantic elements where appropriate: header, navigation, main, section, article, form and footer. Correct structure helps browsers, search engines and assistive technologies understand the page.

### Mobile-first thinking

Start with the smallest practical viewport:
- prioritise the main message and action;
- stack content when columns become too narrow;
- keep buttons and form controls easy to use;
- avoid tiny text and cramped spacing;
- make navigation understandable;
- ensure images do not overflow;
- test long headings and error messages.

Use breakpoints when the content needs a different layout, not merely because a particular device model exists.

### Accessibility basics

Check:
- keyboard navigation and visible focus;
- logical heading order;
- labels for form controls;
- meaningful link text;
- text alternatives for informative images;
- sufficient colour contrast;
- errors that are explained in text;
- reduced-motion preferences where animation is used.

### Worked example
A fictional repair service hero section has a heading, one-sentence service explanation, authorised image and enquiry link. On a narrow screen the content stacks without hiding the image or action; on a wider screen it can sit in two columns while preserving reading order.

### AI-generated code needs review

AI may produce code that appears correct but contains broken interactions, inaccessible controls, unsafe handling of input or dependencies that are unsuitable. Read the code, test it and understand the parts you intend to maintain.

### Demonstration prompt

“Review this small website component for responsive layout and accessibility. Identify issues with semantic HTML, keyboard operation, form labels, focus visibility, colour contrast, image sizing and horizontal overflow. Suggest specific changes and explain why. Do not claim the component is accessible without testing it. Keep the original business content and routes unchanged.”

### Guided practice
1. Open a sample page at mobile and desktop widths.
2. Identify overflow, unreadable text and awkward stacking.
3. Inspect headings, buttons and form labels.
4. Test keyboard navigation and visible focus.
5. Ask AI to review a component or code excerpt.
6. Apply one fix at a time and retest.
7. Record remaining issues.

### Verification, privacy and safety
Check the link destination, image source and alternative text, form labels, focus order and actual keyboard/touch behaviour. Use only authorised images and approved business copy. Never paste private customer details, credentials or confidential source code into an unapproved AI service.

### Independent task
Choose a second component and write a test card with expected mobile/desktop behaviour, keyboard steps, image or form checks, result and unresolved defects.

### References
W3C WCAG 2.2 Quick Reference: https://www.w3.org/WAI/WCAG22/quickref/. Use manual testing as well; automated checks do not prove that every user journey works.

### Common mistakes
- Designing only for a desktop screenshot.
- Using fixed widths that cause overflow.
- Removing focus outlines.
- Using buttons without labels or accessible names.
- Making text part of an image when real text is possible.
- Trusting generated code without running it.

### Knowledge check

**1. What is responsive design?**  
A. A desktop-only layout.  
B. A layout that adapts to different screen sizes and input methods.  
C. A website with many animations.  
D. A fixed-width page.  
**Correct answer: B.** Responsive design supports usable layouts across devices.

**2. Why use semantic HTML?**  
A. It gives content meaningful structure for browsers and assistive technologies.  
B. It automatically writes all website copy.  
C. It guarantees search ranking.  
D. It replaces CSS.  
**Correct answer: A.** Semantic elements communicate the role of content.

**3. What should happen after AI suggests a code fix?**  
A. Publish immediately.  
B. Test the change across relevant screen sizes and interactions.  
C. Remove all existing tests.  
D. Assume accessibility is complete.  
**Correct answer: B.** Generated code must be verified.

### Recap
Build responsive pages with flexible layouts, semantic structure and accessible interactions. Test real behaviour on mobile and desktop; do not trust code by appearance alone.

### Reflection
Which part of your page is most likely to fail on a narrow screen, and how will you test it?

---

## Lesson 14 — Apply: Build and Test Responsive Websites

**Lesson ID:** `33dedf8e-a04e-46be-8fed-e9e5a0eda2fa`  
**Duration:** 15 minutes

### Demonstration goal
Build or adapt a simple page section and test its layout and functionality across viewport sizes.

### Why this matters
A component that looks correct in one screenshot may still fail when a visitor uses a different screen, keyboard or assistive technology.

### Learning outcomes
Learners can use AI to assist with a responsive component, preserve the approved content and verify the component's behaviour.

### Demonstration scenario

A fictional service business needs a homepage hero section with a headline, short description, image and enquiry button. The button must lead to the approved contact section.

### Step 1 — Define expected behaviour

At mobile width:
- headline and description remain readable;
- image fits without cropping important content;
- call to action is visible and easy to tap;
- no horizontal scrolling occurs.

At wider widths:
- content may sit beside the image;
- text width remains readable;
- spacing and alignment remain consistent;
- the call to action remains clear.

### Step 2 — Ask AI for a component

Prompt:
“Create a responsive homepage hero section using semantic HTML and CSS. Include a heading, short description, image with appropriate alternative text and a link to the existing contact section. Use a mobile-first layout that stacks on narrow screens and uses two columns when space allows. Keep text readable, provide visible keyboard focus and avoid horizontal overflow. Do not add unsupported business claims or change the destination route.”

Review the code before use. Confirm that the link points to the correct existing route or section and that the image is authorised.

### Step 3 — Test the component

Test:
- narrow phone viewport;
- larger phone viewport;
- tablet;
- desktop;
- keyboard tab order;
- link destination;
- image loading and alt text;
- long headline and short headline;
- reduced-motion setting if animation is present.

Use browser developer tools or actual devices. A screenshot alone cannot prove the link, keyboard or form works.

### Worked example
A fictional repair service hero section uses an approved heading and contact link. The learner tests a long heading, a missing image and keyboard navigation, then records whether the layout and action remain usable.

### Verification, privacy and safety
Confirm the link reaches the approved route, the image is authorised, alt text matches its purpose and focus remains visible. Do not use real customer images or private information without permission; use sample content in AI prompts.

### Step 4 — Fix the root cause

If a heading overflows, inspect fixed widths, font sizing and text wrapping. If the image distorts, use an appropriate aspect ratio and fit rule. If the button is difficult to tap, adjust size and spacing. Avoid hiding overflow as a quick fix when it conceals content.

### Guided practice
1. Select a simple page component.
2. Write its expected mobile and desktop behaviour.
3. Generate or adapt the component.
4. Test at three viewport widths.
5. Test keyboard focus and link destinations.
6. Fix one issue at a time.
7. Record screenshots and functional test notes.

### Independent task
Create a separate test plan for a navigation menu or contact form, including expected behaviour, keyboard path, error state, approved destination and evidence to capture.

### Common mistakes
- Hard-coded widths.
- Images with missing or misleading alternative text.
- Links that point to a placeholder.
- Focus states removed for visual reasons.
- Testing only the first screen.
- Fixing overflow by clipping important content.

### Knowledge check

**1. What is the best response to horizontal scrolling on mobile?**  
A. Hide all overflow without checking.  
B. Inspect fixed widths, content sizing and layout rules, then correct the cause.  
C. Make the text smaller until it disappears.  
D. Remove the page navigation.  
**Correct answer: B.** Fix the layout cause rather than hiding content.

**2. How can you confirm an enquiry button works?**  
A. Check its colour.  
B. Activate it and verify that it reaches the approved destination.  
C. Ask AI whether the code looks right.  
D. Count its pixels.  
**Correct answer: B.** Functionality requires interaction testing.

**3. Why test keyboard focus?**  
A. To make the page slower.  
B. To ensure people can identify and operate interactive controls without a mouse or touch.  
C. To replace mobile testing.  
D. To improve the colour palette only.  
**Correct answer: B.** Keyboard access is an essential usability and accessibility check.

### Recap
Build from expected behaviour, test the page at relevant widths and verify interactions. Fix root causes and keep evidence of functional and accessibility checks.

### Reflection
What is one interaction that a screenshot cannot prove is working?

---

## Lesson 15 — Guided practice: Build and Test Responsive Websites

**Lesson ID:** `27344f4b-a0ee-4ab0-803f-795b3b6a9c32`  
**Duration:** 15 minutes

### Your challenge
Build or adapt one responsive page section and document its tests.

### Learning outcomes
Learners can state expected responsive behaviour, implement or adapt a component, test interactions and document defects and fixes.

### Why this matters
A component should be considered ready only when visitors can see, understand and operate it across the intended devices and input methods.

### Worked example
A fictional contact form is tested at narrow and wide widths. Required fields have visible labels, errors are explained in text, keyboard focus is visible and a test enquiry reaches the approved recipient.

### Part A — Define
Choose a component such as navigation, hero, service card, FAQ or contact form. State expected behaviour at mobile and desktop widths.

### Part B — Prepare
Gather approved copy, authorised images and the correct destination routes. Identify accessibility requirements and test cases.

### Part C — Apply
Build the component with semantic structure and responsive layout. Keep the existing business content and routes intact unless the approved brief explicitly requires a change.

### Part D — Check and improve
Test at narrow, medium and wide widths. Check keyboard operation, focus, text contrast, labels, links, image alternatives and horizontal overflow. Record defects and retest after changes.

### Verification, privacy and safety
Use approved content and authorised images. For forms, use synthetic test submissions, verify the approved recipient and do not collect unnecessary personal information. Confirm that error messages do not expose sensitive values.

### Common mistakes
Testing only one screen size, relying on screenshots, removing focus indicators, using unlabeled fields, hiding overflow instead of fixing it and failing to retest after a change.

### Submission evidence
Submit a component preview, brief code or implementation notes, viewport test evidence, interaction test notes and remaining issues.

### Success criteria
Responsive layout; working interactions; readable content; semantic structure; accessible controls; and documented tests.

### Independent task
Ask a second person to complete the component's main task using a different input method. Record the result, one issue found and the fix or follow-up action.

### References
W3C WCAG 2.2 Quick Reference: https://www.w3.org/WAI/WCAG22/quickref/. Validate the implemented page against the relevant criteria and user tasks.

### Knowledge check

**1. What should be tested after changing a responsive component?**  
A. Only the colour.  
B. Layout, content visibility and interactions across relevant viewport sizes.  
C. Only the desktop screenshot.  
D. Nothing if the code compiles.  
**Correct answer: B.** Responsive and functional behaviour both matter.

**2. What is the correct use of alternative text?**  
A. Repeat the filename.  
B. Describe the informative purpose of an image; use empty alt for purely decorative images where appropriate.  
C. Add keywords for ranking.  
D. Include every visual detail regardless of purpose.  
**Correct answer: B.** Alt text should serve the image's context and purpose.

**3. What is a valid completion signal for a contact form?**  
A. The button changes colour.  
B. A test submission reaches the approved destination and the user receives clear confirmation.  
C. The form appears in a screenshot.  
D. The model says it is complete.  
**Correct answer: B.** The full submission path must be tested.

### Recap
A responsive component is complete only when it works at relevant widths and its interactions are tested. Keep evidence and resolve critical accessibility defects before launch.

### Reflection
Which test result would prevent you from considering this component ready for launch?
