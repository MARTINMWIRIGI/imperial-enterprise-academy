#!/usr/bin/env bash
set -euo pipefail

: "\${PGPASSWORD:?PGPASSWORD must be set}"
common=( -h localhost -U postgres -d mpesa_stk_test -v ON_ERROR_STOP=1 -At )

user_id="00000000-0000-0000-0000-000000000099"
course_id="10000000-0000-0000-0000-000000000099"

# Session A holds the transaction advisory lock before calling the RPC.
# Session B starts while that lock is held and must wait, then observe A's row.
psql "\${common[@]}" > /tmp/stk-reservation-a.out <<SQL &
BEGIN;
SELECT pg_advisory_xact_lock(pg_catalog.hashtextextended('${user_id}:' || '${course_id}', 0));
SELECT pg_sleep(2);
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${user_id}', '${course_id}', 299, 'concurrency-a', '254712345678', 'production'
);
COMMIT;
SQL
pid_a=$!

sleep 0.4
psql "\${common[@]}" > /tmp/stk-reservation-b.out <<SQL &
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${user_id}', '${course_id}', 299, 'concurrency-b', '254712345678', 'production'
);
SQL
pid_b=$!

wait "$pid_a"
wait "$pid_b"

a="$(grep -E '^(t|f)$' /tmp/stk-reservation-a.out | tail -n 1)"
b="$(grep -E '^(t|f)$' /tmp/stk-reservation-b.out | tail -n 1)"
if [[ "$a" != "f" || "$b" != "t" ]]; then
  echo "Unexpected concurrency results: A=$a B=$b"
  cat /tmp/stk-reservation-a.out
  cat /tmp/stk-reservation-b.out
  exit 1
fi

count="$(psql "\${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${user_id}' AND course_id='${course_id}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$count" != "1" ]]; then
  echo "Expected exactly one pending row; found $count"
  exit 1
fi

echo "Concurrent same-learner/course reservation passed: one insert, one conflict."
