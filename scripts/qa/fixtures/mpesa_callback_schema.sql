-- Disposable callback-state fixture only. Never run against Supabase or production.
\set ON_ERROR_STOP on
DROP SCHEMA IF EXISTS callback_test CASCADE;
CREATE SCHEMA callback_test;
CREATE TABLE callback_test.payments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  checkout_request_id text NOT NULL UNIQUE,
  merchant_request_id text NOT NULL,
  user_id text NOT NULL,
  course_id text NOT NULL,
  amount_kes integer NOT NULL CHECK (amount_kes > 0),
  status text NOT NULL CHECK (status IN ('pending','rejected','verified')),
  receipt text,
  verified_at timestamptz,
  callback_payload jsonb
);
CREATE UNIQUE INDEX payments_receipt_unique
  ON callback_test.payments(receipt) WHERE receipt IS NOT NULL;
CREATE TABLE callback_test.course_enrollments (
  user_id text NOT NULL,
  course_id text NOT NULL,
  status text NOT NULL,
  PRIMARY KEY (user_id, course_id)
);
CREATE TABLE callback_test.callback_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payment_id bigint NOT NULL REFERENCES callback_test.payments(id),
  event_key text NOT NULL,
  outcome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(payment_id, event_key)
);
INSERT INTO callback_test.payments
  (checkout_request_id, merchant_request_id, user_id, course_id, amount_kes, status)
VALUES
  ('checkout-1','merchant-1','learner-1','course-1',299,'pending'),
  ('checkout-2','merchant-2','learner-2','course-2',299,'pending'),
  ('checkout-3','merchant-3','learner-3','course-3',299,'rejected');
