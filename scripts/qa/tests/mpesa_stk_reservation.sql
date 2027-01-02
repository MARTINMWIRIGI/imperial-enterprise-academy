-- Runs only against scripts/qa/fixtures/mpesa_stk_reservation_schema.sql.
\set ON_ERROR_STOP on

DO $$
DECLARE r record; v_count integer; v_id uuid;
BEGIN
  -- First reservation is created.
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    ARRAY['10000000-0000-0000-0000-000000000001']::uuid[], 299, 'test', '254712345678', 'production'
  );
  IF r.already_pending OR r.payment_id IS NULL THEN RAISE EXCEPTION 'first reservation was not created'; END IF;
  v_id := r.payment_id;

  -- A second request, regardless of age, returns the existing pending row.
  UPDATE public.payments SET submitted_at = now() - interval '30 days' WHERE id = v_id;
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    ARRAY['10000000-0000-0000-0000-000000000001']::uuid[], 299, 'retry', '254712345678', 'production'
  );
  IF NOT r.already_pending OR r.payment_id <> v_id THEN RAISE EXCEPTION 'stale pending request was not blocked'; END IF;

  -- Different user and different course can each reserve independently.
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    ARRAY['10000000-0000-0000-0000-000000000001']::uuid[], 299, 'other user', '254712345678', 'production'
  );
  IF r.already_pending THEN RAISE EXCEPTION 'different user was incorrectly blocked'; END IF;
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000002',
    ARRAY['10000000-0000-0000-0000-000000000002']::uuid[], 299, 'other course', '254712345678', 'production'
  );
  IF r.already_pending THEN RAISE EXCEPTION 'different course was incorrectly blocked'; END IF;

  -- Invalid amount, phone, environment and identifiers must fail closed.
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000003',
      '10000000-0000-0000-0000-000000000003',
    ARRAY['10000000-0000-0000-0000-000000000003']::uuid[], 0, 'bad amount', '254712345678', 'production'
    );
    RAISE EXCEPTION 'zero amount unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'zero amount unexpectedly accepted' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000003',
      '10000000-0000-0000-0000-000000000003',
    ARRAY['10000000-0000-0000-0000-000000000003']::uuid[], 299, 'bad phone', '0712345678', 'production'
    );
    RAISE EXCEPTION 'invalid phone unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'invalid phone unexpectedly accepted' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000003',
      '10000000-0000-0000-0000-000000000003',
    ARRAY['10000000-0000-0000-0000-000000000003']::uuid[], 299, 'bad environment', '254712345678', 'sandbox'
    );
    RAISE EXCEPTION 'non-production environment unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'non-production environment unexpectedly accepted' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      NULL, '10000000-0000-0000-0000-000000000003', ARRAY['10000000-0000-0000-0000-000000000003']::uuid[], 299, 'null user', '254712345678', 'production'
    );
    RAISE EXCEPTION 'null user unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'null user unexpectedly accepted' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000003',
      '10000000-0000-0000-0000-000000000003',
    ARRAY['10000000-0000-0000-0000-000000000003']::uuid[], 299, 'null phone', NULL, 'production'
    );
    RAISE EXCEPTION 'null phone unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'null phone unexpectedly accepted' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000003',
      '10000000-0000-0000-0000-000000000003',
    ARRAY['10000000-0000-0000-0000-000000000003']::uuid[], 299, 'null environment', '254712345678', NULL
    );
    RAISE EXCEPTION 'null environment unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'null environment unexpectedly accepted' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000003',
      NULL, ARRAY[NULL]::uuid[], 299, 'null course', '254712345678', 'production'
    );
    RAISE EXCEPTION 'null course unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'null course unexpectedly accepted' THEN RAISE; END IF;
  END;

  -- Bundle reservation blocks every included single-course reservation.
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000006',
    '20000000-0000-0000-0000-000000000001',
    ARRAY['20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000007']::uuid[],
    8499, 'ACADEMY_ALL_COURSES_BUNDLE_V1', '254712345678', 'production'
  );
  IF r.already_pending THEN RAISE EXCEPTION 'new bundle reservation was incorrectly blocked'; END IF;
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000006',
    '20000000-0000-0000-0000-000000000005',
    ARRAY['20000000-0000-0000-0000-000000000005']::uuid[],
    299, 'single overlaps bundle', '254712345678', 'production'
  );
  IF NOT r.already_pending THEN RAISE EXCEPTION 'single overlapping pending bundle was not blocked'; END IF;

  -- A pending single course blocks a bundle that includes it.
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000007',
    '20000000-0000-0000-0000-000000000004',
    ARRAY['20000000-0000-0000-0000-000000000004']::uuid[],
    299, 'single before bundle', '254712345678', 'production'
  );
  IF r.already_pending THEN RAISE EXCEPTION 'new single reservation was incorrectly blocked'; END IF;
  SELECT * INTO r FROM public.create_mpesa_stk_payment(
    '00000000-0000-0000-0000-000000000007',
    '20000000-0000-0000-0000-000000000001',
    ARRAY['20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000007']::uuid[],
    8499, 'ACADEMY_ALL_COURSES_BUNDLE_V1', '254712345678', 'production'
  );
  IF NOT r.already_pending THEN RAISE EXCEPTION 'bundle overlapping pending single course was not blocked'; END IF;

  -- A trigger failure rolls back the insert; no partial row remains.
  CREATE FUNCTION public.reject_test_reservation()
  RETURNS trigger LANGUAGE plpgsql AS $trigger$
  BEGIN
    IF NEW.learner_note = 'force-trigger-failure' THEN RAISE EXCEPTION 'synthetic trigger failure'; END IF;
    RETURN NEW;
  END
  $trigger$;
  CREATE TRIGGER payments_test_failure BEFORE INSERT ON public.payments
    FOR EACH ROW EXECUTE FUNCTION public.reject_test_reservation();
  BEGIN
    PERFORM * FROM public.create_mpesa_stk_payment(
      '00000000-0000-0000-0000-000000000004',
      '10000000-0000-0000-0000-000000000004',
    ARRAY['10000000-0000-0000-0000-000000000004']::uuid[], 299, 'force-trigger-failure', '254712345678', 'production'
    );
    RAISE EXCEPTION 'trigger failure was not raised';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'trigger failure was not raised' THEN RAISE; END IF;
  END;
  SELECT count(*) INTO v_count FROM public.payments
  WHERE user_id = '00000000-0000-0000-0000-000000000004'
    AND course_id = '10000000-0000-0000-0000-000000000004';
  IF v_count <> 0 THEN RAISE EXCEPTION 'failed reservation left a payment row'; END IF;
  DROP TRIGGER payments_test_failure ON public.payments;
  DROP FUNCTION public.reject_test_reservation();

  -- The live trigger invariant is represented in the fixture.
  BEGIN
    INSERT INTO public.payments(user_id,course_id,amount_kes,payment_method,status,learner_note,mpesa_phone_number,payment_environment)
    VALUES ('00000000-0000-0000-0000-000000000005','10000000-0000-0000-0000-000000000005',299,'mpesa_stk','verified','test','254712345678','production');
    RAISE EXCEPTION 'verified payment without receipt unexpectedly accepted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'verified payment without receipt unexpectedly accepted' THEN RAISE; END IF;
  END;

  IF has_function_privilege('anon','public.create_mpesa_stk_payment(uuid,uuid,uuid[],integer,text,text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'anon unexpectedly has execute privilege';
  END IF;
  IF has_function_privilege('authenticated','public.create_mpesa_stk_payment(uuid,uuid,uuid[],integer,text,text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'authenticated unexpectedly has execute privilege';
  END IF;
  IF NOT has_function_privilege('service_role','public.create_mpesa_stk_payment(uuid,uuid,uuid[],integer,text,text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'service_role is missing execute privilege';
  END IF;
END
$$;

SELECT 'STK reservation acceptance tests passed' AS result;
