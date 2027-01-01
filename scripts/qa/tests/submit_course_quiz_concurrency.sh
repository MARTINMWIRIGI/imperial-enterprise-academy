#!/usr/bin/env bash
set -euo pipefail

: "${PGPASSWORD:?PGPASSWORD must be set}"
PGHOST="${PGHOST:-localhost}"
PGUSER="${PGUSER:-postgres}"
PGDATABASE="${PGDATABASE:-quiz_concurrency_test}"
export PGHOST PGUSER PGDATABASE

quiz_id="30000000-0000-4000-8000-000000000001"
user_id="00000000-0000-4000-8000-000000000002"
question_id="40000000-0000-4000-8000-000000000001"

# Start with a single-attempt quiz and no prior attempts for this learner.
psql -v ON_ERROR_STOP=1 <<SQL
update public.course_quizzes set attempts_allowed=1 where id=''${quiz_id}'';
delete from public.quiz_attempts where quiz_id=''${quiz_id}'' and user_id=''${user_id}'';
SQL

# Hold the quiz row lock until both independent RPC sessions are demonstrably waiting.
PGAPPNAME=quiz-lock-holder psql -v ON_ERROR_STOP=1 -c "
  begin;
  select id from public.course_quizzes where id=''${quiz_id}'' for update;
  select pg_sleep(15);
  commit;
" >/tmp/quiz-lock-holder.log 2>&1 &
holder_pid=$!

cleanup() {
  kill "$holder_pid" 2>/dev/null || true
}
trap cleanup EXIT

for _ in $(seq 1 100); do
  holder_ready=$(psql -Atqc "select count(*) from pg_stat_activity where application_name='quiz-lock-holder' and state='active'")
  [[ "$holder_ready" == "1" ]] && break
  sleep 0.1
done
[[ "${holder_ready:-0}" == "1" ]] || { echo "Lock holder did not become active"; cat /tmp/quiz-lock-holder.log; exit 1; }

submit_sql="begin; set role authenticated; select set_config('request.jwt.claim.sub','${user_id}',false); select public.submit_course_quiz('${quiz_id}', jsonb_build_object('${question_id}',1)); commit;"

set +e
PGAPPNAME=quiz-race-one psql -v ON_ERROR_STOP=1 -c "$submit_sql" >/tmp/quiz-race-one.log 2>&1 &
pid_one=$!
PGAPPNAME=quiz-race-two psql -v ON_ERROR_STOP=1 -c "$submit_sql" >/tmp/quiz-race-two.log 2>&1 &
pid_two=$!
set -e

# Require both calls to be blocked on a lock before releasing the holder.
waiting=0
for _ in $(seq 1 120); do
  waiting=$(psql -Atqc "select count(*) from pg_stat_activity where application_name in ('quiz-race-one','quiz-race-two') and wait_event_type='Lock'")
  [[ "$waiting" == "2" ]] && break
  sleep 0.1
done
if [[ "$waiting" != "2" ]]; then
  echo "Expected both RPC sessions to wait on the quiz row lock; observed $waiting"
  cat /tmp/quiz-race-one.log /tmp/quiz-race-two.log
  exit 1
fi

wait "$holder_pid"
set +e
wait "$pid_one"; status_one=$?
wait "$pid_two"; status_two=$?
set -e
trap - EXIT

successes=0
[[ "$status_one" -eq 0 ]] && successes=$((successes+1))
[[ "$status_two" -eq 0 ]] && successes=$((successes+1))
[[ "$successes" -eq 1 ]] || {
  echo "Expected exactly one successful submission; statuses: $status_one, $status_two"
  cat /tmp/quiz-race-one.log /tmp/quiz-race-two.log
  exit 1
}

if [[ "$status_one" -ne 0 ]] && ! grep -q "attempt limit" /tmp/quiz-race-one.log; then
  echo "First rejected submission did not fail due to the attempt limit"
  cat /tmp/quiz-race-one.log
  exit 1
fi
if [[ "$status_two" -ne 0 ]] && ! grep -q "attempt limit" /tmp/quiz-race-two.log; then
  echo "Second rejected submission did not fail due to the attempt limit"
  cat /tmp/quiz-race-two.log
  exit 1
fi

attempts=$(psql -Atqc "select count(*) from public.quiz_attempts where quiz_id=''${quiz_id}'' and user_id=''${user_id}''")
[[ "$attempts" == "1" ]] || { echo "Expected exactly one persisted attempt; found $attempts"; exit 1; }

echo "PASS: two concurrent submissions serialized; exactly one succeeded and one attempt row was persisted."
