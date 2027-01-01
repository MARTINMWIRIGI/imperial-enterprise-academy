#!/usr/bin/env bash
set -euo pipefail
: "\${PGHOST:?PGHOST is required}"
: "\${PGUSER:?PGUSER is required}"
: "\${PGDATABASE:?PGDATABASE is required}"
: "\${PGPASSWORD:?PGPASSWORD is required}"

psql -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users(id) values ('b1000000-0000-4000-8000-000000000001');
insert into public.courses(id,title) values ('b2000000-0000-4000-8000-000000000001','Concurrent certificate production-shaped fixture');
insert into public.course_enrollments(user_id,course_id,status) values ('b1000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','active');
insert into public.course_modules(id,course_id,title,position) values ('b3000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','Module 1',1);
insert into public.course_lessons(id,module_id,title,position) values ('b4000000-0000-4000-8000-000000000001','b3000000-0000-4000-8000-000000000001','Lesson 1',1);
insert into public.lesson_progress(user_id,lesson_id,completed_at) values ('b1000000-0000-4000-8000-000000000001','b4000000-0000-4000-8000-000000000001',now());
insert into public.course_quizzes(id,module_id,title,is_published) values ('b5000000-0000-4000-8000-000000000001','b3000000-0000-4000-8000-000000000001','Quiz 1',true);
insert into public.quiz_attempts(user_id,quiz_id,passed) values ('b1000000-0000-4000-8000-000000000001','b5000000-0000-4000-8000-000000000001',true);
insert into public.project_submissions(id,user_id,course_id) values ('b6000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001');
insert into public.project_reviews(submission_id,reviewer_id,problem_score,prompt_score,usefulness_score,safety_score,reflection_score,feedback,passed)
values ('b6000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001',20,20,20,15,20,'Concurrency fixture',true);
SQL

tmp_a="$(mktemp)"
tmp_b="$(mktemp)"
trap 'rm -f "$tmp_a" "$tmp_b"' EXIT
query="select public._issue_course_certificate_shared('b1000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001')->>'certificate_id'"
psql -X -A -t -v ON_ERROR_STOP=1 -c "$query" >"$tmp_a" &
pid_a=$!
psql -X -A -t -v ON_ERROR_STOP=1 -c "$query" >"$tmp_b" &
pid_b=$!
wait "$pid_a"
wait "$pid_b"
id_a="$(tr -d '[:space:]' <"$tmp_a")"
id_b="$(tr -d '[:space:]' <"$tmp_b")"
if [[ -z "$id_a" || "$id_a" != "$id_b" ]]; then
 echo "FAIL: concurrent production-shaped issuance returned different or empty IDs" >&2
 cat "$tmp_a" "$tmp_b" >&2
 exit 1
fi
count="$(psql -X -A -t -v ON_ERROR_STOP=1 -c "select count(*) from public.certificates where user_id='b1000000-0000-4000-8000-000000000001' and course_id='b2000000-0000-4000-8000-000000000001'" | tr -d '[:space:]')"
if [[ "$count" != "1" ]]; then
 echo "FAIL: expected one certificate after simultaneous production-shaped issuance, found $count" >&2
 exit 1
fi
echo "PASS: production-shaped concurrent issuance returned one shared certificate ID and persisted one row"
