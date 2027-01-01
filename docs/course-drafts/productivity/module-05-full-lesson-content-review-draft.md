# Productivity course — full lesson-content draft, Module 5

**Course:** AI for Productivity and Professional Work  
**Course ID:** `2c9685c8-c49a-4241-9d94-67d7aabb7eff`  
**Module:** 5 — AI with Spreadsheets and Data  
**Module ID:** `f336fc83-646f-440f-a30d-e2af5250f86f`  
**Status:** Editorial draft for review. Not production content.

Keep existing lesson IDs, titles, order, 15-minute durations and publication settings. No production content or learner data is changed.

---

## Lesson 13 — Understand: AI with Spreadsheets and Data

**Lesson ID:** `0f999860-cff9-4cb2-8ef1-1ca52b443513`
**Duration:** 15 minutes

### Learning outcomes

Learners can:
1. Explain basic spreadsheet structure and common data types.
2. Identify missing, duplicate or inconsistent data that may affect a calculation.
3. Ask AI to explain a formula and independently test whether it works.

### Opening

Spreadsheets help organise information and answer practical questions. AI can explain a formula, suggest a way to summarise data or help interpret an error message. But a formula that looks correct can still use the wrong range or produce a misleading result.

Before asking AI for help, understand the data and the question you are trying to answer.

### Why this matters
A formula can be technically correct but still answer the wrong question if the data range, units or missing values are misunderstood.

### 1. Understand the structure

A spreadsheet is organised into:
- **Workbook:** the complete file.
- **Worksheet:** one tab or sheet within the file.
- **Row:** a record or observation.
- **Column:** a field such as date, item or quantity.
- **Cell:** one value at a row-column intersection.
- **Header:** the label describing a column.

A useful table has one clear header row, consistent field meanings and no unrelated totals inserted into the middle of the records.

### 2. Recognise data types

Common data types include text, numbers, dates, percentages and currency. A value that looks like a number may actually be stored as text. Dates may be interpreted differently across formats. Amounts should use a consistent currency and units.

Before calculating, check:
- Are dates valid and consistent?
- Are quantities numeric?
- Are currency values in the same currency?
- Are blanks meaningful or missing?
- Are there duplicate records?
- Are hidden rows or filters affecting the view?

### 3. Understand simple calculations

- **SUM:** adds values.
- **AVERAGE:** calculates the arithmetic mean.
- **COUNT:** counts numeric cells.
- **COUNTA:** counts non-empty cells.
- **MIN / MAX:** finds the smallest or largest value.
- **Percentage:** compares a part with a whole.

An average can be misleading when values are uneven or when the dataset is incomplete. Always explain what the calculation measures.

### 4. Test formulas independently

Suppose a fictional shop records 10, 12 and 8 units sold on three days. The total is 30. A SUM formula should return 30. This small hand-check gives you an expected result.

When AI suggests a formula, verify:
- The correct column and range.
- Whether the header row is excluded.
- How blanks and text are handled.
- Whether the formula matches the question.
- Whether a small known test case produces the expected result.

### 5. Privacy and safety

Do not paste payroll, customer contact details, bank information, identity documents or confidential company data into a general AI assistant without an authorised secure process. Use fictional or anonymised sample data for learning.

### Worked example

A fictional shop records units sold:

| Day | Units |
|---|---:|
| Monday | 10 |
| Tuesday | 12 |
| Wednesday | 8 |

Total units are 30. The daily average is 10. The average is meaningful here because all three days have one comparable units-sold value. It would not automatically describe revenue or profit.

### Common mistakes

- Calculating over the wrong range.
- Including a header or subtotal in the data range.
- Mixing currencies or units.
- Treating blanks as zero without checking what they mean.
- Ignoring duplicate rows.
- Copying a formula without testing it.
- Sharing identifiable or confidential data with an unapproved tool.

### Demonstration prompt

> Explain a spreadsheet formula for this fictional dataset and question: [describe columns and question]. State the assumed cell range and data types. Give a small test case with an expected result. Explain how blanks, text and duplicates may affect the result. Do not claim the formula is correct until the test case passes.

### Guided practice
Inspect a small fictional table, identify its headers and data types, then state the question the calculation should answer before writing a formula.

### Independent task
Create a small fictional dataset with one missing value or duplicate row. Explain how that issue could change the total or average and what must be checked before using the result.

### Knowledge check

**Question 1:** A spreadsheet contains the values 10, 12 and 8. What is their total?

A. 10  
B. 20  
C. 30  
D. 40

**Correct answer:** C.

**Question 2:** AI suggests a formula, but you have not tested it. What should you do?

A. Copy it into the live report immediately.  
B. Test it on a small known example and verify its range.  
C. Assume the formula is correct because it is formatted properly.  
D. Delete the source data.

**Correct answer:** B.

### Recap

Understand your data, define the question, check quality and test formulas independently. AI can explain and suggest; the learner remains responsible for verifying the calculation.

### Reflection

What is one data-quality issue that could make a spreadsheet total misleading?

---

## Lesson 14 — Apply: AI with Spreadsheets and Data

**Lesson ID:** `718fe1c1-4294-4fe6-acfb-71fba47da402`
**Duration:** 15 minutes

### Demonstration goal

Ask AI to explain a simple spreadsheet calculation, then verify the formula and result independently.

### Learning outcomes
Learners can describe a dataset, request an appropriate formula, verify the range and calculation manually, and explain what the result does and does not establish.

### Why this matters
A checked formula supports a useful calculation; an unchecked formula can turn a small data error into a misleading business conclusion.

### Worked example
The fictional stationery shop dataset contains three comparable daily unit counts. Its total is 30 and its average is 10; neither value proves revenue or profit.

### Fictional dataset

A fictional stationery shop records units sold over three days:

| Day | Units sold |
|---|---:|
| Monday | 10 |
| Tuesday | 12 |
| Wednesday | 8 |

The question is: “How many units were sold in total, and what was the average number of units sold per day?”

### Step 1 — State the data and question

Do not simply ask “analyse this spreadsheet”. Explain what each column means, the range and the result required.

### Step 2 — Ask for a formula

Prompt:

> I have a fictional spreadsheet with a header in row 1, days in A2:A4 and units sold in B2:B4. Explain a formula to calculate the total units and another to calculate the average per day. Explain the assumed range and provide a manual test calculation. Do not use any other columns or invent data.

The assistant may suggest:
- Total: `=SUM(B2:B4)`
- Average: `=AVERAGE(B2:B4)`

### Privacy and safety
Use the fictional values shown. For real work, use only approved data and an approved tool. Do not upload payroll, bank details, customer records, employee information or confidential business workbooks to a general AI assistant without an authorised secure process.

### Step 3 — Test the formula

Calculate independently:
- Total: 10 + 12 + 8 = 30.
- Average: 30 ÷ 3 = 10.

The formulas should return 30 and 10 respectively. If the spreadsheet returns a different value, inspect the data and formula range.

### Step 4 — Inspect data quality

Ask:
- Are all three values numeric?
- Is any day missing?
- Are there duplicate records?
- Does the range include the header?
- Are all values measured in units sold, rather than mixing units and currency?

If one cell is blank, do not automatically assume zero sales. Confirm what the blank means.

### Step 5 — Interpret carefully

A correct total of 30 means 30 units are recorded in this three-day sample. It does not establish revenue, profit, customer demand or a future sales forecast.

### Practice prompt

> Explain how to calculate [question] from this fictional table. State the formula, cell range, assumptions and one independent test. Identify missing values, duplicates, mixed units or other data-quality concerns. Do not make business conclusions beyond what the supplied data supports.

### Common mistakes
Using the wrong range, including the header, mixing units, treating a blank as zero without checking, or claiming that a three-day total predicts future sales.

### Guided practice
Complete the five steps: describe the data, request a formula, calculate manually, inspect data quality and write an evidence-limited interpretation.

### Independent task
Use a second fictional dataset with different values. Create a formula, test it manually and explain one limitation before sharing the result.

### Reflection
Which assumption would you need to verify before applying this calculation to a real business workbook?

### Instructor checkpoint

Ask learners to calculate the total manually before showing the formula. Then ask why a correct formula can still produce a misleading conclusion if the data is incomplete.

### Knowledge check

**Question:** A table contains a blank cell for Tuesday's sales. What is the safest first step?

A. Assume Tuesday had zero sales.  
B. Replace it with the average.  
C. Check what the blank means before calculating or interpreting the result.  
D. Delete the entire worksheet.

**Correct answer:** C.

### Recap

Describe the data, ask a precise question, test the formula and interpret only what the data supports. Never confuse a formula result with a broader business conclusion.

---

## Lesson 15 — Guided practice: AI with Spreadsheets and Data

**Lesson ID:** `9099b6cb-3951-4742-9ec7-372dd62b30ff`
**Duration:** 15 minutes

### Your challenge

Use this fictional sample dataset to calculate a total and average, inspect data quality and create a short summary.

### Learning outcomes
Learners can inspect a simple dataset, calculate and verify totals and averages, identify data-quality issues and write a summary that does not exceed the evidence.

### Why this matters
A correct calculation is only useful when the data is fit for purpose and the conclusion matches what was actually measured.

### Worked example
For a fictional five-day sample with 6, 9, 5, 8 and 7 orders, the total is 35 and the average is 7 orders per day. This describes the sample only; it does not forecast next week.

| Day | Orders |
|---|---:|
| Monday | 6 |
| Tuesday | 9 |
| Wednesday | 5 |
| Thursday | 8 |
| Friday | 7 |

These numbers are invented for practice and do not describe a real business.

### Part A — Inspect the table

Check:
- Is there one clear header row?
- Are all values numeric?
- Is each row one day's order count?
- Are any dates or values missing?
- Are there duplicate records?
- Are all values measured in the same unit?

### Part B — Calculate

Calculate the total number of orders and the average number of orders per day. Show your manual calculation before using a formula.

### Privacy and safety
Use only the fictional dataset. For real business work, remove personal identifiers and use approved storage and tools. Never upload customer records, payroll, bank information or confidential spreadsheets to a general AI service without authorisation.

### Part C — Ask AI for formula help

Use this prompt:

> I have a fictional table with day names in A2:A6 and order counts in B2:B6. Explain how to calculate the total and average. Give the formulas, state the ranges and show a manual test calculation. Identify what I should check if the result differs.

Compare the suggested formulas with your manual result.

### Part D — Interpret the result

Write two sentences:
1. One sentence that accurately describes the sample.
2. One statement that the data does not prove.

For example, a five-day sample does not establish a long-term trend or predict future demand.

### Part E — Prepare a short summary

Create a small summary table containing total, average and number of days. If you create a chart, label the axes and explain what the values represent.

### Common mistakes
Treating missing values as zero, mixing orders and customers, copying an untested formula, drawing a trend from five days and treating order counts as revenue.

### Knowledge check
**Question:** Does a five-day order total prove what next week's demand will be? **Correct answer:** No; it describes only the supplied sample and needs further evidence for forecasting.

### Recap
Inspect the data; calculate manually; test formulas; check units and missing values; interpret only what the sample supports.

### Submission evidence

Submit:
1. The sample dataset.
2. Data-quality notes.
3. Manual calculations.
4. AI prompt and formula explanation.
5. Formula test result.
6. Short summary and interpretation.
7. Reflection on one limitation.

### Success criteria

- Data types and units are checked.
- Formula ranges are correct.
- Total and average are independently verified.
- Missing values and duplicates are considered.
- Conclusions stay within the evidence.
- No private or confidential information is used.

### Reflection

What would you check before using a spreadsheet result to make a real business decision?

---

## Editorial and technical review checklist

- [ ] All three lessons teach spreadsheet/data literacy and formula verification.
- [ ] Fictional figures are clearly identified as practice data.
- [ ] Formulas use explicit ranges and are manually checked.
- [ ] The lessons distinguish units, revenue and profit.
- [ ] Privacy guidance is clear and proportionate.
- [ ] Activities can be completed on a phone with a basic spreadsheet app or calculator.
- [ ] Quiz and answer-key alignment is reviewed separately.
- [ ] Existing IDs, titles, order and durations are preserved.
- [ ] Mobile and desktop rendering is checked before release.

**Production status:** No production records changed. This is an editorial draft on the Academy review branch only.
