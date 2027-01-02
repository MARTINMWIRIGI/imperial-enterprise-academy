# Academy course excellence — production change log

## 2027-01-01 — AI Skills control-character cleanup

**Scope:** Course slug `ai-skills-everyday-life-work-business` only.  
**Change:** Removed ASCII control character U+0001 (SOH) from the `content` field of each affected lesson. No other lesson text was intentionally changed.  
**Rows changed:** 45.  
**Verification:** Follow-up query returned 45 lessons, 0 remaining U+0001 occurrences and 45 retained `THE LEARNER STORY` headings.  
**Preserved:** Course/module/lesson IDs, titles, positions, durations, preview flags, quiz data, answer keys and learner records.  
**Backup status:** The user explicitly instructed that the backup step be skipped. This change was therefore made without a verified restorable database backup.  
**Deployment:** No website deployment was performed or required for this database content correction.

## Remaining AI Skills work
The IMPACT framework alignment, workbook/resource-hub consistency, capstone alignment and wider lesson-quality review remain draft work and have not been changed in production.
