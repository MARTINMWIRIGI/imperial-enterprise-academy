#!/usr/bin/env python3
"""Static structural checks for Academy review-only assessment banks.

This checks Markdown bank shape only. It does not prove subject-matter correctness,
correct-option semantics, production compatibility, or approval to import.
"""
from __future__ import annotations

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
            has_explanation = re.search(r"\\*\\*(?:Why|Explanation):\\*\\*|\\*\\*(?:Answer|Correct answer):\\s*[A-D]\\.\\*\\*\\s*\\S|\\*\\*Correct:\\*\\*\\s*[A-D]\\.\\s*\\S|(?:Why|Explanation|Rationale):\\s*\\S", q_text, re.IGNORECASE)
            if not has_explanation:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: missing answer explanation")

            stem = normalise_stem(q_lines[0], question_re)
            if not stem:
                fail(f"{relative_path} / {heading} / question {q_index + 1}: empty question stem")
            if stem in all_stems:
                fail(f"{relative_path}: duplicate question stem in {heading}: {stem}")
            all_stems[stem] = heading

        total += len(q_starts)
        summary.append(f"{heading}: {len(q_starts)} questions")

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
        if not re.search(r"\\*\\*Explanation:\\*\\*|\\*\\*Correct answer:\\s*[A-D]\\.\\*\\*\\s*\\S|(?:Explanation|Rationale):\\s*\\S", q, re.IGNORECASE):
            fail(f"{relative_path} / {heading}: missing answer explanation")
        stem = q_re.sub("", lines[starts[0]], count=1).strip().lower()
        if stem in seen:
            fail(f"{relative_path}: duplicate replacement stem: {stem}")
        seen.add(stem)
    return [f"{heading}: 1 targeted replacement" for heading, _ in replacements]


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
    except BankError as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
