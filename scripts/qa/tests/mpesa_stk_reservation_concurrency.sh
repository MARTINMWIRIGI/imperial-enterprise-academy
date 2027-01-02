#!/usr/bin/env bash
set -euo pipefail

: "${PGPASSWORD:?PGPASSWORD must be set}"
common=( -h localhost -U postgres -d mpesa_stk_test -v ON_ERROR_STOP=1 -At )

user_id="00000000-0000-0000-0000-000000000099"
course_id="10000000-0000-0000-0000-000000000099"

# Session A holds the transaction advisory lock before calling the RPC.
# Session B starts while that lock is held and must wait, then observe A's row.
psql "${common[@]}" > /tmp/stk-reservation-a.out <<SQL &
BEGIN;
SELECT pg_advisory_xact_lock(pg_catalog.hashtextextended('${user_id}:' || '${course_id}', 0));
SELECT pg_sleep(2);
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${user_id}', '${course_id}', ARRAY['${course_id}']::uuid[], 299, 'concurrency-a', '254712345678', 'production'
);
COMMIT;
SQL
pid_a=$!

sleep 0.4
psql "${common[@]}" > /tmp/stk-reservation-b.out <<SQL &
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${user_id}', '${course_id}', ARRAY['${course_id}']::uuid[], 299, 'concurrency-b', '254712345678', 'production'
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

count="$(psql "${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${user_id}' AND course_id='${course_id}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$count" != "1" ]]; then
  echo "Expected exactly one pending row; found $count"
  exit 1
fi

echo "Concurrent same-learner/course reservation passed: one insert, one conflict."
# Repeat with a seven-course bundle racing a single-course purchase.
bundle_user="00000000-0000-0000-0000-000000000098"
anchor="20000000-0000-0000-0000-000000000001"
overlap="20000000-0000-0000-0000-000000000005"
course_scope="ARRAY['20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000007']::uuid[]"

psql "${common[@]}" > /tmp/stk-bundle-a.out <<SQL &
BEGIN;
SELECT pg_advisory_xact_lock(pg_catalog.hashtextextended('${bundle_user}:' || course_id::text, 0))
FROM unnest(${course_scope}) AS scope(course_id)
ORDER BY course_id;
SELECT pg_sleep(2);
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${bundle_user}', '${anchor}', ${course_scope}, 8499,
  'ACADEMY_ALL_COURSES_BUNDLE_V1', '254712345678', 'production'
);
COMMIT;
SQL
bundle_pid_a=$!
sleep 0.4
psql "${common[@]}" > /tmp/stk-bundle-b.out <<SQL &
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${bundle_user}', '${overlap}', ARRAY['${overlap}']::uuid[], 299,
  'single-overlaps-bundle', '254712345678', 'production'
);
SQL
bundle_pid_b=$!
wait "$bundle_pid_a"
wait "$bundle_pid_b"

bundle_a="$(grep -E '^(t|f) | tail -n 1)"
bundle_b="$(grep -E '^(t|f) | tail -n 1)"
if [[ "$bundle_a" != "f" || "$bundle_b" != "t" ]]; then
  echo "Unexpected bundle/single concurrency results: bundle=$bundle_a single=$bundle_b"
  cat /tmp/stk-bundle-a.out
  cat /tmp/stk-bundle-b.out
  exit 1
fi

bundle_count="$(psql "${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${bundle_user}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$bundle_count" != "1" ]]; then
  echo "Expected exactly one pending bundle/single reservation; found $bundle_count"
  exit 1
fi

echo "Concurrent bundle/single overlap passed: one bundle insert, one single-course conflict."
 /tmp/stk-bundle-a.out | tail -n 1)"
bundle_b="$(grep -E '^(t|f) /tmp/stk-bundle-b.out | tail -n 1)"
if [[ "$bundle_a" != "f" || "$bundle_b" != "t" ]]; then
  echo "Unexpected bundle/single concurrency results: bundle=$bundle_a single=$bundle_b"
  cat /tmp/stk-bundle-a.out
  cat /tmp/stk-bundle-b.out
  exit 1
fi

bundle_count="$(psql "${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${bundle_user}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$bundle_count" != "1" ]]; then
  echo "Expected exactly one pending bundle/single reservation; found $bundle_count"
  exit 1
fi

echo "Concurrent bundle/single overlap passed: one bundle insert, one single-course conflict."
 /tmp/stk-bundle-b.out | tail -n 1)"
if [[ "$bundle_a" != "f" || "$bundle_b" != "t" ]]; then
  echo "Unexpected bundle/single concurrency results: bundle=$bundle_a single=$bundle_b"
  cat /tmp/stk-bundle-a.out
  cat /tmp/stk-bundle-b.out
  exit 1
fi

bundle_count="$(psql "${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${bundle_user}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$bundle_count" != "1" ]]; then
  echo "Expected exactly one pending bundle/single reservation; found $bundle_count"
  exit 1
fi

echo "Concurrent bundle/single overlap passed: one bundle insert, one single-course conflict."
 /tmp/stk-bundle-a.out | tail -n 1)"
bundle_b="$(grep -E '^(t|f) /tmp/stk-bundle-b.out | tail -n 1)"
if [[ "$bundle_a" != "f" || "$bundle_b" != "t" ]]; then
  echo "Unexpected bundle/single concurrency results: bundle=$bundle_a single=$bundle_b"
  cat /tmp/stk-bundle-a.out
  cat /tmp/stk-bundle-b.out
  exit 1
fi

bundle_count="$(psql "${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${bundle_user}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$bundle_count" != "1" ]]; then
  echo "Expected exactly one pending bundle/single reservation; found $bundle_count"
  exit 1
fi

echo "Concurrent bundle/single overlap passed: one bundle insert, one single-course conflict."
