#!/usr/bin/env python3
"""Static structural checks for Academy review-only assessment banks.

This checks Markdown bank shape only. It does not prove subject-matter correctness,
correct-option semantics, production compatibility, or approval to import.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class BankError(Exception):
    pass


def fail(message: str) -> None:
    raise BankError(message)


def normalise_stem(line: str, question_re: re.Pattern[str]) -> str:
    stem = question_re.sub("", line, count=1)
    stem = stem.replace("**", "").strip().lower()
    stem = re.sub(r"[^\w\s]", " ", stem, flags=re.UNICODE)
    return re.sub(r"\s+", " ", stem).strip()


def section_blocks(text: str, heading_re: re.Pattern[str], stop_re: re.Pattern[str]) -> list[tuple[str, str]]:
    lines = text.splitlines()
    starts = [i for i, line in enumerate(lines) if heading_re.match(line)]
    blocks: list[tuple[str, str]] = []
    for pos, start in enumerate(starts):
        end = starts[pos + 1] if pos + 1 < len(starts) else len(lines)
        for i in range(start + 1, end):
            if stop_re.match(lines[i]):
                end = i
                break
        blocks.append((lines[start].strip(), "\n".join(lines[start:end])))
    return blocks


def validate_bank(
    relative_path: str,
    expected_modules: int,
    expected_questions_per_module: int,
    module_heading: str,
    question_start: str,
    answer_pattern: str,
    expected_total: int,
) -> list[str]:
    path = ROOT / relative_path
    if not path.is_file():
        fail(f"Missing assessment bank: {relative_path}")
    text = path.read_text(encoding="utf-8")

    module_re = re.compile(module_heading)
    question_re = re.compile(question_start)
    answer_re = re.compile(answer_pattern)
    stop_re = re.compile(r"^## (?:\d+\.|Scoring|Release|Migration|Non-negotiable)")
    option_re = re.compile(r"^\s*(?:-\s*)?([A-D])\.\s+\S")
    modules = section_blocks(text, module_re, stop_re)

    if len(modules) != expected_modules:
        fail(f"{relative_path}: expected {expected_modules} modules, found {len(modules)}")

    summary: list[str] = []
    all_stems: dict[str, str] = {}
    total = 0
    for heading, block in modules:
        lines = block.splitlines()
        q_starts = [i for i, line in enumerate(lines) if question_re.match(line)]
        if len(q_starts) != expected_questions_per_module:
            fail(f"{relative_path} / {heading}: expected {expected_questions_per_module} questions, found {len(q_starts)}")

        answer_positions = {"A": 0, "B": 0, "C": 0, "D": 0}
        for q_index, q_start in enumerate(q_starts):
            q_end = q_starts[q_index + 1] if q_index + 1 < len(q_starts) else len(lines)
            q_lines = lines[q_start:q_end]
            q_text = "\n".join(q_lines)
            options = [m.group(1) for line in q_lines if (m := option_re.match(line))]
            answers = answer_re.findall(q_text)

            if len(options) != 4 or set(options) != {"A", "B", "C", "D"}:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: expected exactly options A-D, found {options}")
            if len(answers) != 1:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: expected exactly one keyed answer, found {len(answers)}")
            if answers[0] not in options:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: keyed answer {answers[0]} is not an available option")
            answer_positions[answers[0]] += 1
            has_explanation = re.search(r"\*\*(?:Why|Explanation):\*\*|\*\*(?:Answer|Correct answer):\s*[A-D]\.\*\*\s*\S|\*\*Correct:\*\*\s*[A-D]\.\s*\S|(?:Why|Explanation|Rationale):\s*\S", q_text, re.IGNORECASE)
            if not has_explanation:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: missing answer explanation")

            stem = normalise_stem(q_lines[0], question_re)
            if not stem:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: empty question stem")
            if stem in all_stems:
                fail(f"{relative_path}: duplicate question stem in {heading}: {stem}")
            all_stems[stem] = heading

        if any(count < 1 or count > 2 for count in answer_positions.values()):
            fail(
                f"{relative_path} / {heading}: five-question module must use each answer position "
                f"at least once and no more than twice; found {answer_positions}"
            )

        total += len(q_starts)
        summary.append(f"{heading}: {len(q_starts)} questions; answer positions {answer_positions}")

    if total != expected_total:
        fail(f"{relative_path}: expected {expected_total} questions total, found {total}")
    return summary


def validate_ai_skills_patch() -> list[str]:
    relative_path = "docs/course-drafts/assessment/ai-skills-targeted-assessment-replacements-review-draft.md"
    path = ROOT / relative_path
    if not path.is_file():
        fail(f"Missing targeted patch: {relative_path}")
    text = path.read_text(encoding="utf-8")
    replacements = section_blocks(
        text,
        re.compile(r"^### Replacement \d+"),
        re.compile(r"^## "),
    )
    if len(replacements) != 5:
        fail(f"{relative_path}: expected 5 targeted replacements, found {len(replacements)}")

    q_re = re.compile(r"^\*\*Question:\*\*\s+")
    answer_re = re.compile(r"\*\*Correct answer:\s*([A-D])\.\*\*")
    option_re = re.compile(r"^\s*([A-D])\.\s+\S")
    seen: set[str] = set()
    for heading, block in replacements:
        lines = block.splitlines()
        starts = [i for i, line in enumerate(lines) if q_re.match(line)]
        if len(starts) != 1:
            fail(f"{relative_path} / {heading}: expected one question, found {len(starts)}")
        q = "\n".join(lines[starts[0]:])
        options = [m.group(1) for line in q.splitlines() if (m := option_re.match(line))]
        answers = answer_re.findall(q)
        if len(options) != 4 or set(options) != {"A", "B", "C", "D"}:
            fail(f"{relative_path} / {heading}: expected options A-D, found {options}")
        if len(answers) != 1 or answers[0] not in options:
            fail(f"{relative_path} / {heading}: expected one valid keyed answer")
        if not re.search(r"\*\*Explanation:\*\*|\*\*Correct answer:\s*[A-D]\.\*\*\s*\S|(?:Explanation|Rationale):\s*\S", q, re.IGNORECASE):
            fail(f"{relative_path} / {heading}: missing answer explanation")
        stem = q_re.sub("", lines[starts[0]], count=1).strip().lower()
        if stem in seen:
            fail(f"{relative_path}: duplicate replacement stem: {stem}")
        seen.add(stem)
    return [f"{heading}: 1 targeted replacement" for heading, _ in replacements]


def validate_import_manifest() -> list[str]:
    manifest_rel = "docs/qa/assessment-import-manifest-review-draft.json"
    snapshot_rel = "docs/qa/course-quiz-production-snapshot-2027-01-02.json"
    manifest_path = ROOT / manifest_rel
    snapshot_path = ROOT / snapshot_rel
    if not manifest_path.is_file() or not snapshot_path.is_file():
        fail("Assessment import manifest or production snapshot is missing")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    snapshot = json.loads(snapshot_path.read_text(encoding="utf-8"))
    rows = manifest.get("rows", [])
    snapshot_rows = snapshot.get("rows", [])
    if manifest.get("status") != "review_only_not_approved":
        fail("Import manifest must remain explicitly review-only")
    if len(rows) != 54 or len(snapshot_rows) != 54:
        fail(f"Expected 54 quiz rows in manifest and snapshot; found {len(rows)} and {len(snapshot_rows)}")
    quiz_ids = [row.get("quiz_id") for row in rows]
    if len(set(quiz_ids)) != 54 or None in quiz_ids:
        fail("Manifest quiz IDs must be present and unique")
    snapshot_ids = {row.get("quiz_id") for row in snapshot_rows}
    if set(quiz_ids) != snapshot_ids:
        fail("Manifest quiz IDs do not exactly match the read-only production snapshot")

    replace_rows = [row for row in rows if row.get("proposed_action") == "replace_version"]
    retain_rows = [row for row in rows if row.get("proposed_action") == "retain_current"]
    if len(replace_rows) != 48 or len(retain_rows) != 6:
        fail(f"Expected 48 version replacements and 6 retained quizzes; found {len(replace_rows)} and {len(retain_rows)}")
    if any(not row.get("bank_source") or not row.get("requires_assessment_version") for row in replace_rows):
        fail("Every replacement row needs a bank source and versioning flag")
    if any(row.get("bank_source") is not None or row.get("requires_assessment_version") for row in retain_rows):
        fail("Retained rows must not claim a replacement bank or require a new version")
    if any(row.get("proposed_question_count") != 5 for row in rows):
        fail("Every proposed module quiz must contain five questions")
    if any(row.get("passing_score") != 70 or row.get("attempts_allowed") != 0 or not row.get("is_published") for row in rows):
        fail("Manifest scoring/publication settings differ from the production snapshot")
    if sum(row.get("question_count", 0) for row in rows) != 182:
        fail("Expected 182 current production questions")
    if sum(row.get("answer_key_count", 0) for row in rows) != 182:
        fail("Expected 182 current production answer keys")
    if sum(row.get("attempt_count", 0) for row in rows) != 2:
        fail("Expected two historical attempts in the snapshot")
    if sum((5 if row.get("proposed_action") == "replace_version" else row.get("question_count", 0)) for row in rows) != 270:
        fail("Expected 270 questions in the proposed final banks")

    historical = [row for row in rows if row.get("attempt_count", 0) > 0]
    if len(historical) != 1 or historical[0].get("course_slug") != "ai-skills-everyday-life-work-business" or historical[0].get("module_position") != 1 or historical[0].get("attempt_count") != 2 or not historical[0].get("historical_attempts_protection"):
        fail("Historical-attempt protection must identify AI Skills Module 1's two attempts")
    if any(row.get("attempt_count", 0) > 0 and row.get("proposed_action") != "replace_version" for row in rows):
        fail("A quiz with historical attempts must use a versioned replacement, not an in-place edit")
    return ["54 quiz IDs match the read-only snapshot", "48 versioned replacements and 6 retained quizzes", "270 proposed questions; two historical attempts protected"]

def main() -> int:
    specs = [
        ("docs/course-drafts/assessment/website-course-35-question-replacement-bank-review-draft.md", 7, 5, r"^## Module \d+", r"^\d+\.\s+\S", r"\*\*Answer:\s*([A-D])\.\*\*", 35),
        ("docs/course-drafts/assessment/chatgpt-mastery-45-question-replacement-bank-review-draft.md", 9, 5, r"^## Module \d+", r"^\d+\.\s+\S", r"\*\*Answer:\s*([A-D])\.\*\*", 45),
        ("docs/course-drafts/assessment/entrepreneurs-digital-marketing-replacement-question-banks-review-draft.md", 14, 5, r"^## Module \d+", r"^\*\*Q\d+\.\*\*\s+\S", r"\*\*Correct:\*\*\s*([A-D])\.", 70),
        ("docs/course-drafts/productivity/productivity-quiz-answer-key-review-draft.md", 7, 5, r"^### Module \d+", r"^\*\*Q\d+\.\*\*\s+\S", r"\*\*Correct:\*\*\s*([A-D])\.", 35),
        ("docs/course-drafts/prompt-engineering/prompt-engineering-quiz-answer-key-review.md", 7, 5, r"^### Module \d+", r"^\*\*\d+\.\s+\S", r"\*\*Answer:\s*([A-D])\.\*\*", 35),
    ]

    try:
        for spec in specs:
            summary = validate_bank(*spec)
            print(f"PASS {spec[0]} ({spec[-1]} questions)")
        ai_summary = validate_ai_skills_patch()
        print(f"PASS AI Skills targeted patch ({len(ai_summary)} replacements)")
        for line in validate_import_manifest():
            print(f"PASS import manifest: {line}")
    except BankError as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
