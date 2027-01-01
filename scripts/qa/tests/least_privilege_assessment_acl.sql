-- Apply the least-privilege slice relevant to the production-shaped assessment
-- role/RLS matrix. This fixture uses only the assessment schema tables.
BEGIN;
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON TABLE public.courses, public.course_modules, public.course_lessons,
                public.course_quizzes, public.quiz_questions TO anon;

REVOKE TRUNCATE, REFERENCES, TRIGGER
ON ALL TABLES IN SCHEMA public
FROM authenticated;

-- Learners submit through submit_course_quiz(); questions and answer keys are
-- read-only in the browser. Keep SELECT for the admin UI; RLS filters keys.
REVOKE INSERT, UPDATE, DELETE
ON TABLE public.quiz_attempts, public.quiz_questions, public.quiz_answer_keys
FROM authenticated;
COMMIT;

DO $$
BEGIN
  IF NOT has_table_privilege('anon','public.courses','SELECT')
     OR NOT has_table_privilege('anon','public.course_modules','SELECT')
     OR NOT has_table_privilege('anon','public.course_lessons','SELECT')
     OR NOT has_table_privilege('anon','public.course_quizzes','SELECT')
     OR NOT has_table_privilege('anon','public.quiz_questions','SELECT')
     OR has_table_privilege('anon','public.quiz_answer_keys','SELECT') THEN
    RAISE EXCEPTION 'anonymous assessment ACL contract failed';
  END IF;
  IF has_table_privilege('authenticated','public.quiz_attempts','INSERT')
     OR has_table_privilege('authenticated','public.quiz_questions','INSERT')
     OR has_table_privilege('authenticated','public.quiz_answer_keys','INSERT')
     OR NOT has_table_privilege('authenticated','public.quiz_answer_keys','SELECT') THEN
    RAISE EXCEPTION 'authenticated assessment ACL contract failed';
  END IF;
END $$;
