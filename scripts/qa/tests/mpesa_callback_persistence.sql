-- Disposable callback persistence invariants. This models DB semantics,
-- not a live Supabase Edge Runtime invocation.
\set ON_ERROR_STOP on
DO $$
DECLARE v_id bigint; v_count integer; v_status text;
BEGIN
  -- First success callback transitions pending -> verified and stores receipt.
  UPDATE callback_test.payments
  SET status='verified', receipt='RCPT001', verified_at=now(),
      callback_payload='{"ResultCode":0}'::jsonb
  WHERE checkout_request_id='checkout-1' AND status IN ('pending','rejected')
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN RAISE EXCEPTION 'initial verification did not transition'; END IF;

  -- Duplicate success callback cannot overwrite terminal receipt or timestamp.
  UPDATE callback_test.payments
  SET status='verified', receipt='DIFFERENT', verified_at=now()
  WHERE checkout_request_id='checkout-1' AND status IN ('pending','rejected');
  SELECT receipt INTO v_status FROM callback_test.payments WHERE id=v_id;
  IF v_status <> 'RCPT001' THEN RAISE EXCEPTION 'duplicate callback overwrote receipt'; END IF;

  -- Rejected payment can be promoted only by the successful verified path.
  UPDATE callback_test.payments
  SET status='verified', receipt='RCPT003', verified_at=now()
  WHERE checkout_request_id='checkout-3' AND status IN ('pending','rejected')
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN RAISE EXCEPTION 'rejected payment could not be recovered'; END IF;

  -- Failed callback only rejects a pending payment; never downgrades verified.
  UPDATE callback_test.payments SET status='rejected'
  WHERE checkout_request_id='checkout-1' AND status='pending';
  SELECT status INTO v_status FROM callback_test.payments WHERE checkout_request_id='checkout-1';
  IF v_status <> 'verified' THEN RAISE EXCEPTION 'failed callback downgraded verified payment'; END IF;

  -- Receipt uniqueness prevents two payments claiming the same provider receipt.
  BEGIN
    UPDATE callback_test.payments SET status='verified', receipt='RCPT001', verified_at=now()
    WHERE checkout_request_id='checkout-2' AND status IN ('pending','rejected');
    RAISE EXCEPTION 'duplicate receipt was accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  SELECT status INTO v_status FROM callback_test.payments WHERE checkout_request_id='checkout-2';
  IF v_status <> 'pending' THEN RAISE EXCEPTION 'receipt conflict changed payment state'; END IF;

  -- Enrolment upsert is idempotent and repairs a verified payment's missing access.
  INSERT INTO callback_test.course_enrollments(user_id,course_id,status)
  SELECT user_id,course_id,'active' FROM callback_test.payments
  WHERE checkout_request_id='checkout-1' AND status='verified'
  ON CONFLICT(user_id,course_id) DO UPDATE SET status='active';
  INSERT INTO callback_test.course_enrollments(user_id,course_id,status)
  SELECT user_id,course_id,'active' FROM callback_test.payments
  WHERE checkout_request_id='checkout-1' AND status='verified'
  ON CONFLICT(user_id,course_id) DO UPDATE SET status='active';
  SELECT count(*) INTO v_count FROM callback_test.course_enrollments
  WHERE user_id='learner-1' AND course_id='course-1';
  IF v_count <> 1 THEN RAISE EXCEPTION 'enrolment repair was not idempotent'; END IF;

  -- Unverified payments never grant access.
  INSERT INTO callback_test.course_enrollments(user_id,course_id,status)
  SELECT user_id,course_id,'active' FROM callback_test.payments
  WHERE checkout_request_id='checkout-2' AND status='verified'
  ON CONFLICT(user_id,course_id) DO UPDATE SET status='active';
  SELECT count(*) INTO v_count FROM callback_test.course_enrollments
  WHERE user_id='learner-2' AND course_id='course-2';
  IF v_count <> 0 THEN RAISE EXCEPTION 'unverified payment granted access'; END IF;

  -- Event idempotency key blocks replayed event processing records.
  INSERT INTO callback_test.callback_events(payment_id,event_key,outcome)
  SELECT id,'callback-success-1','verified' FROM callback_test.payments
  WHERE checkout_request_id='checkout-1'
  ON CONFLICT(payment_id,event_key) DO NOTHING;
  INSERT INTO callback_test.callback_events(payment_id,event_key,outcome)
  SELECT id,'callback-success-1','verified' FROM callback_test.payments
  WHERE checkout_request_id='checkout-1'
  ON CONFLICT(payment_id,event_key) DO NOTHING;
  SELECT count(*) INTO v_count FROM callback_test.callback_events
  WHERE event_key='callback-success-1';
  IF v_count <> 1 THEN RAISE EXCEPTION 'callback event replay was not idempotent'; END IF;
END $$;
SELECT 'callback persistence invariants passed' AS result;
