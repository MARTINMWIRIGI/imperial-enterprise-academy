#!/usr/bin/env bash
set -euo pipefail

: "${PGPASSWORD:?PGPASSWORD must be set}"
common=( -h localhost -U postgres -d mpesa_stk_test -v ON_ERROR_STOP=1 -At )

user_id="00000000-0000-0000-0000-000000000099"
course_id="10000000-0000-0000-0000-000000000099"

# Two simultaneous single-course requests for the same learner/course.
psql "${common[@]}" > /tmp/stk-reservation-a.out <<SQL &
BEGIN;
SELECT pg_advisory_xact_lock(pg_catalog.hashtextextended('${user_id}:' || '${course_id}', 0));
SELECT pg_sleep(2);
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${user_id}', '${course_id}', ARRAY['${course_id}']::uuid[], 299,
  'concurrency-a', '254712345678', 'production'
);
COMMIT;
SQL
pid_a=$!

sleep 0.4
psql "${common[@]}" > /tmp/stk-reservation-b.out <<SQL &
SELECT already_pending FROM public.create_mpesa_stk_payment(
  '${user_id}', '${course_id}', ARRAY['${course_id}']::uuid[], 299,
  'concurrency-b', '254712345678', 'production'
);
SQL
pid_b=$!

wait "$pid_a"
wait "$pid_b"

a="$(grep -E '^(t|f)$' /tmp/stk-reservation-a.out | tail -n 1)"
b="$(grep -E '^(t|f)$' /tmp/stk-reservation-b.out | tail -n 1)"
if [[ "$a" != "f" || "$b" != "t" ]]; then
  echo "Unexpected single-course concurrency results: A=$a B=$b"
  cat /tmp/stk-reservation-a.out
  cat /tmp/stk-reservation-b.out
  exit 1
fi

count="$(psql "${common[@]}" -c "SELECT count(*) FROM public.payments WHERE user_id='${user_id}' AND course_id='${course_id}' AND payment_method='mpesa_stk' AND status='pending';" | tail -n 1)"
if [[ "$count" != "1" ]]; then
  echo "Expected exactly one pending single-course row; found $count"
  exit 1
fi

echo "Concurrent same-learner/course reservation passed."

# A bundle and a single-course request race on an overlapping course.
bundle_user="00000000-0000-0000-0000-000000000098"
anchor="55d9d3fe-4ddd-4efa-a729-5f035f79c1ae"
overlap="f5693bc8-5d80-4e6b-82c1-99d85d27be4b"
course_scope="ARRAY['55d9d3fe-4ddd-4efa-a729-5f035f79c1ae','498546fc-e547-4f7c-8539-1731cc520b93','cb46031f-65f1-49bb-9927-1d0b40503b80','2d3e4037-3021-4709-9e1e-f398ac632311','f5693bc8-5d80-4e6b-82c1-99d85d27be4b','2c9685c8-c49a-4241-9d94-67d7aabb7eff','40809cc7-84bd-42c5-85ef-574f672f9384']::uuid[]"

psql "${common[@]}" > /tmp/stk-bundle-a.out <<SQL &
BEGIN;
DO \$\$
DECLARE v_course_id uuid;
BEGIN
  FOR v_course_id IN
    SELECT course_id FROM unnest(${course_scope}) AS scope(course_id) ORDER BY course_id
  LOOP
    PERFORM pg_advisory_xact_lock(
      pg_catalog.hashtextextended('${bundle_user}:' || v_course_id::text, 0)
    );
  END LOOP;
  PERFORM pg_sleep(2);
END
\$\$;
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
  '${bundle_user}', '${overlap}', ARRAY['${overlap}']::uuid[], 1999,
  'single-overlaps-bundle', '254712345678', 'production'
);
SQL
bundle_pid_b=$!

wait "$bundle_pid_a"
wait "$bundle_pid_b"

bundle_a="$(grep -E '^(t|f)$' /tmp/stk-bundle-a.out | tail -n 1)"
bundle_b="$(grep -E '^(t|f)$' /tmp/stk-bundle-b.out | tail -n 1)"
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
