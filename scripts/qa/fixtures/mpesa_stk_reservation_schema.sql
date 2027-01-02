-- Disposable synthetic schema only. Never run against production.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN; END IF;
END
$$;

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_id uuid NOT NULL,
  amount_kes integer NOT NULL CHECK (amount_kes > 0),
  payment_method text NOT NULL CHECK (payment_method IN ('mpesa_stk')),
  status text NOT NULL CHECK (status IN ('pending', 'verified', 'rejected')),
  learner_note text NOT NULL DEFAULT '',
  admin_note text,
  mpesa_phone_number text NOT NULL,
  payment_environment text NOT NULL CHECK (payment_environment IN ('production')),
  mpesa_checkout_request_id text,
  mpesa_receipt_number text,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX payments_checkout_request_id_unique
  ON public.payments (mpesa_checkout_request_id)
  WHERE mpesa_checkout_request_id IS NOT NULL;
CREATE UNIQUE INDEX payments_mpesa_receipt_unique
  ON public.payments (mpesa_receipt_number)
  WHERE mpesa_receipt_number IS NOT NULL;

CREATE FUNCTION public.guard_mpesa_verified_payment()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.payment_method = 'mpesa_stk'
     AND NEW.status = 'verified'
     AND (NEW.mpesa_receipt_number IS NULL OR NEW.mpesa_receipt_number = '') THEN
    RAISE EXCEPTION 'verified STK payment requires a receipt';
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER payments_verified_guard
BEFORE INSERT OR UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.guard_mpesa_verified_payment();

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE ON public.payments TO service_role;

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
      OR p.learner_note = 'ACADEMY_ALL_COURSES_BUNDLE_V1'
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
