\set ON_ERROR_STOP on
do $blocked_deletes$
begin
 begin delete from public.courses where id='a6000000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.courses where id='a6000000-0000-4000-8000-000000000001') then raise exception 'Course hard-delete cascaded into retained evidence'; end if;
 begin delete from public.course_modules where id='b6000000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.course_modules where id='b6000000-0000-4000-8000-000000000001') then raise exception 'Module hard-delete cascaded into retained evidence'; end if;
 begin delete from public.course_lessons where id='c6000000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.lesson_progress where id='b6100000-0000-4000-8000-000000000001') then raise exception 'Lesson hard-delete removed learner progress'; end if;
 begin delete from public.course_quizzes where id='d6000000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.quiz_attempts where id='c6100000-0000-4000-8000-000000000001') then raise exception 'Quiz hard-delete removed learner attempt'; end if;
 begin delete from public.quiz_questions where id='e6000000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.quiz_answer_keys where question_id='e6000000-0000-4000-8000-000000000001') then raise exception 'Question hard-delete removed answer key'; end if;
 begin delete from public.project_submissions where id='d6100000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.project_reviews where id='e6100000-0000-4000-8000-000000000001') then raise exception 'Submission hard-delete removed project review'; end if;
 begin delete from public.ai_challenge_days where id='b6200000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.ai_challenge_daily_work where id='c6200000-0000-4000-8000-000000000001') then raise exception 'Challenge day hard-delete removed learner work'; end if;
 begin delete from public.academy_community_posts where id='d6200000-0000-4000-8000-000000000001'; exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.academy_community_reports where id='f6200000-0000-4000-8000-000000000001') then raise exception 'Community post hard-delete removed report evidence'; end if;
end
$blocked_deletes$;
-- Archive content instead of deleting it; all academic and moderation evidence remains.
update public.courses set status='archived' where id='a6000000-0000-4000-8000-000000000001';
update public.course_modules set archived=true where id='b6000000-0000-4000-8000-000000000001';
update public.course_lessons set archived=true where id='c6000000-0000-4000-8000-000000000001';
update public.course_quizzes set archived=true where id='d6000000-0000-4000-8000-000000000001';
update public.ai_challenge_days set archived=true where id='b6200000-0000-4000-8000-000000000001';
do $retained$
begin
 if (select count(*) from public.course_enrollments)<>1 then raise exception 'Enrolment history lost'; end if;
 if (select count(*) from public.certificates)<>1 then raise exception 'Certificate history lost'; end if;
 if (select count(*) from public.lesson_progress)<>1 then raise exception 'Lesson progress lost'; end if;
 if (select count(*) from public.quiz_attempts)<>1 then raise exception 'Quiz attempt lost'; end if;
 if (select count(*) from public.quiz_answer_keys)<>1 then raise exception 'Answer key snapshot source lost'; end if;
 if (select count(*) from public.project_reviews)<>1 then raise exception 'Project review lost'; end if;
 if (select count(*) from public.payments)<>1 then raise exception 'Payment evidence lost'; end if;
 if (select count(*) from public.live_sessions)<>1 then raise exception 'Session history lost'; end if;
 if (select count(*) from public.ai_challenge_daily_work)<>1 then raise exception 'AI challenge work lost'; end if;
 if (select count(*) from public.academy_community_reports)<>1 then raise exception 'Community report lost'; end if;
 if (select status from public.courses where id='a6000000-0000-4000-8000-000000000001')<>'archived' then raise exception 'Course not archived'; end if;
end
$retained$;
select 'PASS: course, module, lesson, quiz, challenge-day and community hard deletes blocked while learner/moderation evidence exists; archive preserves records' as result;
