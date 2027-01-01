#!/usr/bin/env bash
set -euo pipefail

: "\${PGHOST:?PGHOST is required}"
: "\${PGUSER:?PGUSER is required}"
: "\${PGDATABASE:?PGDATABASE is required}"
: "\${PGPASSWORD:?PGPASSWORD is required}"

psql -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users(id) values ('91000000-0000-4000-8000-000000000001');
insert into public.courses(id,title) values ('92000000-0000-4000-8000-000000000001','Concurrency fixture');
insert into public.course_modules(id,course_id,position) values ('93000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001',1);
insert into public.course_lessons(id,module_id) values ('94000000-0000-4000-8000-000000000001','93000000-0000-4000-8000-000000000001');
insert into public.course_enrollments(user_id,course_id,status) values ('91000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001','active');
insert into public.lesson_progress(user_id,lesson_id,completed_at) values ('91000000-0000-4000-8000-000000000001','94000000-0000-4000-8000-000000000001',now());
insert into public.course_quizzes(id,module_id,is_published) values ('95000000-0000-4000-8000-000000000001','93000000-0000-4000-8000-000000000001',true);
insert into public.quiz_attempts(user_id,quiz_id,passed) values ('91000000-0000-4000-8000-000000000001','95000000-0000-4000-8000-000000000001',true);
insert into public.project_submissions(id,user_id,course_id,submitted_at) values ('96000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001',now());
insert into public.project_reviews(submission_id,passed,safety_score) values ('96000000-0000-4000-8000-000000000001',true,15);
SQL

tmp_a="$(mktemp)"
tmp_b="$(mktemp)"
trap 'rm -f "$tmp_a" "$tmp_b"' EXIT

query="select public.issue_proposed_course_certificate('91000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001')"
psql -X -A -t -v ON_ERROR_STOP=1 -c "$query" >"$tmp_a" &
pid_a=$!
psql -X -A -t -v ON_ERROR_STOP=1 -c "$query" >"$tmp_b" &
pid_b=$!
wait "$pid_a"
wait "$pid_b"

id_a="$(tr -d '[:space:]' <"$tmp_a")"
id_b="$(tr -d '[:space:]' <"$tmp_b")"
if [[ -z "$id_a" || "$id_a" != "$id_b" ]]; then
  echo "FAIL: concurrent issuance returned different or empty certificate IDs" >&2
  cat "$tmp_a" "$tmp_b" >&2
  exit 1
fi

count="$(psql -X -A -t -v ON_ERROR_STOP=1 -c "select count(*) from public.certificates where user_id='91000000-0000-4000-8000-000000000001' and course_id='92000000-0000-4000-8000-000000000001'" | tr -d '[:space:]')"
if [[ "$count" != "1" ]]; then
  echo "FAIL: expected exactly one certificate after concurrent issuance, found $count" >&2
  exit 1
fi

echo "PASS: concurrent issuance returned the same certificate ID to both callers and persisted exactly one certificate"
