#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:=localhost}"
: "${PGPORT:=5432}"
: "${PGUSER:=postgres}"
: "${PGDATABASE:=academy_callback_test}"
: "${PGPASSWORD:=academy_callback_test}"
export PGHOST PGPORT PGUSER PGDATABASE PGPASSWORD

# The disposable fixture must already be loaded. Two independent sessions race
# to verify the same pending payment with different receipts. PostgreSQL's
# conditional UPDATE must permit exactly one transition.
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

psql -v ON_ERROR_STOP=1 -c "UPDATE callback_test.payments SET status='pending', receipt=NULL, verified_at=NULL WHERE checkout_request_id='checkout-1';"

psql -v ON_ERROR_STOP=1 >"$tmpdir/first.log" 2>&1 <<'SQL' &
BEGIN;
UPDATE callback_test.payments
SET status='verified', receipt='RACE_A', verified_at=now()
WHERE checkout_request_id='checkout-1' AND status IN ('pending','rejected');
SELECT pg_sleep(2);
COMMIT;
SQL
first_pid=$!

sleep 0.2
psql -v ON_ERROR_STOP=1 >"$tmpdir/second.log" 2>&1 <<'SQL' &
BEGIN;
UPDATE callback_test.payments
SET status='verified', receipt='RACE_B', verified_at=now()
WHERE checkout_request_id='checkout-1' AND status IN ('pending','rejected');
COMMIT;
SQL
second_pid=$!

wait "$first_pid"
wait "$second_pid"

result="$(psql -At -v ON_ERROR_STOP=1 -c "SELECT status || ':' || receipt FROM callback_test.payments WHERE checkout_request_id='checkout-1'")"
case "$result" in
  verified:RACE_A|verified:RACE_B) printf 'Concurrent callback transition passed: %s\n' "$result" ;;
  *) printf 'Unexpected concurrent callback state: %s\n' "$result" >&2; cat "$tmpdir/first.log" "$tmpdir/second.log" >&2; exit 1 ;;
esac
