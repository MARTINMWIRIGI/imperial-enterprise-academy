-- Disposable synthetic schema only. Never run against production.
-- Mirrors the relevant live Academy payments columns, constraints, indexes,
-- Auth/course foreign keys, RLS state, grants and STK verification trigger.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN; END IF;
END
$$;

CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE TABLE public.courses (
  id uuid PRIMARY KEY,
  price_kes integer NOT NULL CHECK (price_kes >= 0),
  status text NOT NULL CHECK (status IN ('draft', 'published', 'archived'))
);

-- Seed only synthetic identities and course IDs used by the tests.
INSERT INTO auth.users(id) VALUES
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002'),
 ('00000000-0000-0000-0000-000000000003'),
 ('00000000-0000-0000-0000-000000000004'),
 ('00000000-0000-0000-0000-000000000005'),
 ('00000000-0000-0000-0000-000000000006'),
 ('00000000-0000-0000-0000-000000000007'),
 ('00000000-0000-0000-0000-000000000098'),
 ('00000000-0000-0000-0000-000000000099');

INSERT INTO public.courses(id, price_kes, status) VALUES
 ('10000000-0000-0000-0000-000000000001', 299, 'published'),
 ('10000000-0000-0000-0000-000000000002', 299, 'published'),
 ('10000000-0000-0000-0000-000000000003', 299, 'published'),
 ('10000000-0000-0000-0000-000000000004', 299, 'published'),
 ('10000000-0000-0000-0000-000000000005', 299, 'published'),
 ('10000000-0000-0000-0000-000000000006', 599, 'published'),
 ('10000000-0000-0000-0000-000000000099', 299, 'published'),
 ('55d9d3fe-4ddd-4efa-a729-5f035f79c1ae', 2499, 'published'),
 ('498546fc-e547-4f7c-8539-1731cc520b93', 2499, 'published'),
 ('cb46031f-65f1-49bb-9927-1d0b40503b80', 1999, 'published'),
 ('2d3e4037-3021-4709-9e1e-f398ac632311', 2999, 'published'),
 ('f5693bc8-5d80-4e6b-82c1-99d85d27be4b', 1999, 'published'),
 ('2c9685c8-c49a-4241-9d94-67d7aabb7eff', 1499, 'published'),
 ('40809cc7-84bd-42c5-85ef-574f672f9384', 1999, 'published');

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  amount_kes integer NOT NULL CHECK (amount_kes > 0),
  payment_method text NOT NULL DEFAULT 'mpesa',
  mpesa_reference text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'verified', 'rejected')),
  learner_note text NOT NULL DEFAULT '',
  admin_note text NOT NULL DEFAULT '',
  submitted_at timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz,
  verified_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  mpesa_phone_number text,
  mpesa_checkout_request_id text,
  mpesa_merchant_request_id text,
  mpesa_receipt_number text,
  mpesa_result_code integer,
  mpesa_result_desc text,
  mpesa_transaction_date text,
  mpesa_callback_payload jsonb,
  payment_environment text NOT NULL DEFAULT 'manual',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX payments_mpesa_checkout_request_id_uidx
  ON public.payments (mpesa_checkout_request_id)
  WHERE mpesa_checkout_request_id IS NOT NULL;
CREATE UNIQUE INDEX payments_mpesa_receipt_number_uidx
  ON public.payments (mpesa_receipt_number)
  WHERE mpesa_receipt_number IS NOT NULL;
CREATE INDEX payments_status_submitted_idx
  ON public.payments (status, submitted_at DESC);
CREATE INDEX payments_user_status_created_idx
  ON public.payments (user_id, status, submitted_at DESC);
CREATE INDEX idx_payments_course_id ON public.payments (course_id);
CREATE INDEX idx_payments_verified_by ON public.payments (verified_by);

CREATE OR REPLACE FUNCTION public.enforce_mpesa_stk_verification()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $trigger$
BEGIN
  IF NEW.payment_method = 'mpesa_stk'
     AND NEW.status = 'verified'
     AND (
       NEW.mpesa_result_code IS DISTINCT FROM 0
       OR NULLIF(TRIM(NEW.mpesa_receipt_number), '') IS NULL
     ) THEN
    RAISE EXCEPTION 'M-PESA STK payments can only be verified after a successful Daraja callback with ResultCode 0 and a receipt number';
  END IF;
  RETURN NEW;
END
$trigger$;

CREATE TRIGGER enforce_mpesa_stk_verification
BEFORE INSERT OR UPDATE OF status, payment_method, mpesa_result_code, mpesa_receipt_number
ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.enforce_mpesa_stk_verification();

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER, TRUNCATE
  ON public.payments TO anon, authenticated, service_role;

-- Proposed production function, exercised only in this disposable database.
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
  v_expected_bundle_ids uuid[] := ARRAY['55d9d3fe-4ddd-4efa-a729-5f035f79c1ae','498546fc-e547-4f7c-8539-1731cc520b93','cb46031f-65f1-49bb-9927-1d0b40503b80','2d3e4037-3021-4709-9e1e-f398ac632311','f5693bc8-5d80-4e6b-82c1-99d85d27be4b','2c9685c8-c49a-4241-9d94-67d7aabb7eff','40809cc7-84bd-42c5-85ef-574f672f9384']::uuid[];
  v_course_price integer;
BEGIN
  IF p_user_id IS NULL OR p_course_id IS NULL
     OR p_reservation_course_ids IS NULL
     OR pg_catalog.cardinality(p_reservation_course_ids) < 1
     OR pg_catalog.cardinality(p_reservation_course_ids) > 7
     OR pg_catalog.array_position(p_reservation_course_ids, NULL) IS NOT NULL
     OR (SELECT count(DISTINCT x) FROM pg_catalog.unnest(p_reservation_course_ids) AS ids(x)) <> pg_catalog.cardinality(p_reservation_course_ids)
     OR p_reservation_course_ids[1] IS DISTINCT FROM p_course_id
     OR (p_learner_note = 'ACADEMY_ALL_COURSES_BUNDLE_V1' AND pg_catalog.cardinality(p_reservation_course_ids) <> 7)
     OR (p_learner_note IS DISTINCT FROM 'ACADEMY_ALL_COURSES_BUNDLE_V1' AND pg_catalog.cardinality(p_reservation_course_ids) <> 1)
     OR p_amount_kes IS NULL OR p_amount_kes <= 0
     OR p_payment_environment IS DISTINCT FROM 'production'
     OR p_mpesa_phone_number IS NULL
     OR p_mpesa_phone_number !~ '^254[17][0-9]{8}$' THEN
    RAISE EXCEPTION 'Invalid STK payment reservation parameters';
  END IF;

  -- Enforce server-owned course scope and current published pricing at the DB boundary.
  IF p_learner_note = 'ACADEMY_ALL_COURSES_BUNDLE_V1' THEN
    IF p_reservation_course_ids IS DISTINCT FROM v_expected_bundle_ids
       OR p_amount_kes IS DISTINCT FROM 8499
       OR (SELECT count(*) FROM public.courses c
           WHERE c.id = ANY(v_expected_bundle_ids) AND c.status = 'published') <> 7 THEN
      RAISE EXCEPTION 'Invalid or unavailable all-courses bundle reservation';
    END IF;
  ELSE
    SELECT c.price_kes INTO v_course_price
    FROM public.courses AS c
    WHERE c.id = p_course_id AND c.status = 'published';
    IF v_course_price IS NULL OR p_amount_kes IS DISTINCT FROM v_course_price THEN
      RAISE EXCEPTION 'Course is unpublished or reservation amount does not match current price';
    END IF;
  END IF;

  -- Acquire all requested learner/course locks in stable order.
  FOR v_lock_course_id IN
    SELECT DISTINCT ids.course_id
    FROM pg_catalog.unnest(p_reservation_course_ids) AS ids(course_id)
    ORDER BY ids.course_id
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(p_user_id::text || ':' || v_lock_course_id::text, 0)
    );
  END LOOP;

  -- Bundle rows reserve every course in their bundle scope, not only the anchor.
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
    user_id, course_id, amount_kes, payment_method, status,
    learner_note, mpesa_phone_number, payment_environment
  ) VALUES (
    p_user_id, p_course_id, p_amount_kes, 'mpesa_stk', 'pending',
    coalesce(p_learner_note, ''), p_mpesa_phone_number, p_payment_environment
  )
  RETURNING id INTO v_payment_id;

  RETURN QUERY SELECT v_payment_id, false;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_mpesa_stk_payment(uuid, uuid, uuid[], integer, text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_mpesa_stk_payment(uuid, uuid, uuid[], integer, text, text, text)
  TO service_role;
