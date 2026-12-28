-- 272: Job applications: new status "Internship Completed" (internship_completed).
--   * Includes everything in 271 ("Hired as Intern"), so it works whether or not 271 was run.
--     Do not run 271 after this one.
--   * A completed internship keeps the job's opening filled (the job does not reopen by itself).
--   * No existing application is changed.
-- Safe to run again. Run this BEFORE publishing the website code that offers the new status.
-- Rollback: supabase/rollbacks/272_rollback_job_application_internship_completed.sql

begin;

alter table public.job_applications drop constraint if exists job_applications_status_check;
alter table public.job_applications add constraint job_applications_status_check
  check (status in ('new', 'reviewed', 'shortlisted', 'interview', 'offer', 'hired', 'hired_intern', 'internship_completed', 'rejected'));

create or replace function public.job_openings_remaining()
returns table (job_id uuid, remaining integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select j.id,
         greatest(j.total_openings - coalesce(h.hired, 0), 0)::integer
    from public.job_postings j
    left join (
      select a.job_id, count(*)::integer as hired
        from public.job_applications a
       where a.status in ('hired', 'hired_intern', 'internship_completed')
       group by a.job_id
    ) h on h.job_id = j.id
   where j.status = 'open';
$$;

create or replace function public.recompute_job_status(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total_openings integer;
  v_selected_count integer;
begin
  select total_openings into v_total_openings
    from public.job_postings where id = p_job_id;

  select count(*) into v_selected_count
    from public.job_applications
   where job_id = p_job_id and status in ('hired', 'hired_intern', 'internship_completed');

  update public.job_postings
     set status = case
       when v_selected_count >= v_total_openings then 'closed'
       else 'open'
     end
   where id = p_job_id;
end;
$$;

select '272: internship completed' as step,
       pg_get_constraintdef(oid) like '%internship_completed%' as ok
  from pg_constraint
 where conrelid = 'public.job_applications'::regclass and conname = 'job_applications_status_check';

commit;
