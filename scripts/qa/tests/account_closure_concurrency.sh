#!/usr/bin/env bash
set -euo pipefail
first_log="$(mktemp)"
second_log="$(mktemp)"
cleanup(){ rm -f "$first_log" "$second_log"; }
trap cleanup EXIT
export PGPASSWORD=academy_test_password
psql -h localhost -U postgres -d account_closure_atomicity_test -v ON_ERROR_STOP=1 -c "select public.synthetic_close_subject('d4000000-0000-4000-8000-000000000001',false,true);" >"$first_log" 2>&1 &
first_pid=$!
sleep 0.3
set +e
psql -h localhost -U postgres -d account_closure_atomicity_test -v ON_ERROR_STOP=1 -c "select public.synthetic_close_subject('d4000000-0000-4000-8000-000000000001',false,false);" >"$second_log" 2>&1
second_status=$?
wait "$first_pid"
first_status=$?
set -e
if [ "$first_status" -ne 0 ]; then cat "$first_log"; exit 1; fi
if [ "$second_status" -eq 0 ]; then cat "$second_log"; echo "Second concurrent closure unexpectedly succeeded"; exit 1; fi
if ! grep -q "subject is not active" "$second_log"; then cat "$second_log"; echo "Second request failed for an unexpected reason"; exit 1; fi
psql -h localhost -U postgres -d account_closure_atomicity_test -v ON_ERROR_STOP=1 -Atc "select case when state='closed' and auth_user_id is null and closed_at is not null then 'PASS' else 'FAIL' end from public.closure_subjects where id='d4000000-0000-4000-8000-000000000001';" | grep -qx PASS
echo "PASS: exactly one concurrent closure succeeded; the competing request was safely rejected"
