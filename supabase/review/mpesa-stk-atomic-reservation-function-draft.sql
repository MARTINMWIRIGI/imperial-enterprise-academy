-- REVIEW-ONLY PROPOSAL.
-- DO NOT APPLY TO PRODUCTION OR RUN IN THE SUPABASE SQL EDITOR.
-- This function is not installed in the live Academy project.
-- It was tested only against the disposable, production-shaped PostgreSQL fixture.
--
-- Prerequisites before any staging use:
-- 1. Independently review this SQL and the paired Edge Function.
-- 2. Confirm the seven bundle IDs and KSh 8,499 bundle price are still authoritative.
-- 3. Reconcile current production payments columns, trigger, indexes, grants and RLS.
-- 4. Test callback retries, payment-state transitions, bundle enrolments and manual recovery.
-- 5. Obtain explicit approval for a staging database change. Do not create a paid Supabase branch.

BEGIN;

CREATE OR REPLACE FUNCTION public.create_mpesa_stk_payment(
  p_user_id uuid,
  p_course_id uuid,
  p_reservation_course_ids uuid[],
  p_amount_kes integer,
  p_learner_note text,
  p_mpesa_phone_number text,
  p_payment_environment text
)
RETURNS TABLE(payment_id uuid, already_pending boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_existing_id uuid;
  v_payment_id uuid;
  v_lock_course_id uuid;
  v_expected_bundle_ids uuid[] := ARRAY[
    '55d9d3fe-4ddd-4efa-a729-5f035f79c1ae',
    '498546fc-e547-4f7c-8539-1731cc520b93',
    'cb46031f-65f1-49bb-9927-1d0b40503b80',
    '2d3e4037-3021-4709-9e1e-f398ac632311',
    'f5693bc8-5d80-4e6b-82c1-99d85d27be4b',
    '2c9685c8-c49a-4241-9d94-67d7aabb7eff',
    '40809cc7-84bd-42c5-85ef-574f672f9384'
  ]::uuid[];
  v_course_price integer;
BEGIN
  IF p_user_id IS NULL OR p_course_id IS NULL
     OR p_reservation_course_ids IS NULL
     OR pg_catalog.cardinality(p_reservation_course_ids) < 1
     OR pg_catalog.cardinality(p_reservation_course_ids) > 7
     OR pg_catalog.array_position(p_reservation_course_ids, NULL) IS NOT NULL
     OR (
       SELECT count(DISTINCT x)
       FROM pg_catalog.unnest(p_reservation_course_ids) AS ids(x)
     ) <> pg_catalog.cardinality(p_reservation_course_ids)
     OR p_reservation_course_ids[1] IS DISTINCT FROM p_course_id
     OR (
       p_learner_note = 'ACADEMY_ALL_COURSES_BUNDLE_V1'
       AND pg_catalog.cardinality(p_reservation_course_ids) <> 7
     )
     OR (
       p_learner_note IS DISTINCT FROM 'ACADEMY_ALL_COURSES_BUNDLE_V1'
       AND pg_catalog.cardinality(p_reservation_course_ids) <> 1
     )
     OR p_amount_kes IS NULL OR p_amount_kes <= 0
     OR p_payment_environment IS DISTINCT FROM 'production'
     OR p_mpesa_phone_number IS NULL
     OR p_mpesa_phone_number !~ '^254[17][0-9]{8}$' THEN
    RAISE EXCEPTION 'Invalid STK payment reservation parameters';
  END IF;

  -- Only the server-defined all-course bundle and price may use the bundle marker.
  IF p_learner_note = 'ACADEMY_ALL_COURSES_BUNDLE_V1' THEN
    IF p_reservation_course_ids IS DISTINCT FROM v_expected_bundle_ids
       OR p_amount_kes IS DISTINCT FROM 8499
       OR (
         SELECT count(*)
         FROM public.courses AS c
         WHERE c.id = ANY(v_expected_bundle_ids)
           AND c.status = 'published'
       ) <> 7 THEN
      RAISE EXCEPTION 'Invalid or unavailable all-courses bundle reservation';
    END IF;
  ELSE
    SELECT c.price_kes INTO v_course_price
    FROM public.courses AS c
    WHERE c.id = p_course_id
      AND c.status = 'published';

    IF v_course_price IS NULL OR p_amount_kes IS DISTINCT FROM v_course_price THEN
      RAISE EXCEPTION 'Course is unpublished or reservation amount does not match current price';
    END IF;
  END IF;

  -- Acquire every learner/course lock in stable order to avoid deadlocks.
  FOR v_lock_course_id IN
    SELECT DISTINCT ids.course_id
    FROM pg_catalog.unnest(p_reservation_course_ids) AS ids(course_id)
    ORDER BY ids.course_id
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(
        p_user_id::text || ':' || v_lock_course_id::text,
        0
      )
    );
  END LOOP;

  -- A bundle reserves all seven courses; a single purchase reserves its course.
  SELECT p.id INTO v_existing_id
  FROM public.payments AS p
  WHERE p.user_id = p_user_id
    AND p.payment_method = 'mpesa_stk'
    AND p.status = 'pending'
    AND (
      p.course_id = ANY(p_reservation_course_ids)
      OR (
        p.learner_note = 'ACADEMY_ALL_COURSES_BUNDLE_V1'
        AND p_reservation_course_ids && v_expected_bundle_ids
      )
    )
  ORDER BY p.submitted_at DESC
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    RETURN QUERY SELECT v_existing_id, true;
    RETURN;
  END IF;

  INSERT INTO public.payments (
    user_id,
    course_id,
    amount_kes,
    payment_method,
    status,
    learner_note,
    mpesa_phone_number,
    payment_environment
  ) VALUES (
    p_user_id,
    p_course_id,
    p_amount_kes,
    'mpesa_stk',
    'pending',
    coalesce(p_learner_note, ''),
    p_mpesa_phone_number,
    p_payment_environment
  )
  RETURNING id INTO v_payment_id;

  RETURN QUERY SELECT v_payment_id, false;
END;
$function$;

-- The RPC is a privileged server-side operation. It must not be callable
-- by browser roles or PUBLIC through the Supabase Data API.
REVOKE ALL ON FUNCTION public.create_mpesa_stk_payment(
  uuid, uuid, uuid[], integer, text, text, text
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_mpesa_stk_payment(
  uuid, uuid, uuid[], integer, text, text, text
) TO service_role;

COMMENT ON FUNCTION public.create_mpesa_stk_payment(
  uuid, uuid, uuid[], integer, text, text, text
) IS 'Server-only atomic reservation for M-Pesa STK payments; review-only proposal until staging and release approval.';

COMMIT;
