from pathlib import Path
import re
import sys

SQL_PATH = Path("supabase/review/assessment-versioning-migration-draft.sql")
MIGRATIONS_DIR = Path("supabase/migrations")

def fail(message: str) -> None:
    print(f"FAIL: {message}")
    raise SystemExit(1)

if not SQL_PATH.is_file():
    fail(f"Missing review-only SQL draft: {SQL_PATH}")

sql = SQL_PATH.read_text(encoding="utf-8")

if "DO NOT RUN AGAINST PRODUCTION" not in sql[:300]:
    fail("The review-only / production safety banner is missing.")

if re.search(r"(?im)^\s*as \$(?!\$)", sql):
    fail("Found malformed single-dollar AS delimiter.")
if re.search(r"(?m)^\$;\s*$", sql):
    fail("Found malformed single-dollar function-body terminator.")

delimiter_count = sql.count("$$")
if delimiter_count == 0 or delimiter_count % 2:
    fail(f"Expected balanced $$ delimiters; found {delimiter_count}.")

if not re.search(r"(?im)^\s*begin;\s*$", sql):
    fail("Migration draft is missing its transaction BEGIN.")
if not re.search(r"(?im)^\s*commit;\s*$", sql):
    fail("Migration draft is missing its transaction COMMIT.")

if MIGRATIONS_DIR.exists():
    draft_files = list(MIGRATIONS_DIR.glob("*assessment*version*"))
    if draft_files:
        fail("Assessment versioning draft must remain outside executable migrations.")

# The authoring contract requires a meaningful explanation for every question.
question_rpc = sql.split("create or replace function public.create_assessment_question(", 1)[1].split("\n$;", 1)[0]
if "p_explanation text default" in question_rpc:
    fail("Question RPC must not silently default an explanation.")
if "nullif(btrim(p_explanation),'') is null" not in question_rpc:
    fail("Question RPC must reject missing or blank explanations.")
if "btrim(p_explanation)" not in question_rpc:
    fail("Question RPC must persist a trimmed, non-empty explanation.")

required_rpcs = (
    "public.create_assessment_question(",
    "public.create_assessment_version(",
    "public.publish_assessment_version(",
    "public.replace_published_assessment_family(",
)
for rpc in required_rpcs:
    if rpc not in sql:
        fail(f"Expected RPC definition not found: {rpc}")

print("PASS: assessment SQL draft static safety checks")
print(f"PASS: {delimiter_count} balanced $$ delimiter tokens")
print("NOTE: this is not PostgreSQL parser, migration, RLS, or runtime validation.")
