-- QCU Student Information System initial backend schema
create extension if not exists pgcrypto;

create table if not exists public.student_records (
 student_id text primary key,
 full_name text not null check(length(trim(full_name)) between 2 and 160),
 age integer not null check(age between 16 and 130),
 sex text not null check(sex in ('Male','Female','Intersex','Prefer not to say')),
 address text not null,
 contact_number text not null check(contact_number ~ '^09[0-9]{9}$'),
 campus text not null,
 course text not null,
 year_level text not null check(year_level in ('1st Year','2nd Year','3rd Year','4th Year')),
 section text not null,
 academic_standing text not null default 'Regular' check(academic_standing in ('Regular','Irregular')),
 created_by uuid references auth.users(id) on delete set null,
 updated_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint student_id_format check(student_id ~ '^[0-9]{2}-[0-9]{4}$'),
 constraint section_format check(section ~ '^([1-4][A-Z]|[A-Z]{2,4}-[1-4][A-Z])$'),
 constraint student_year_section_match check(substring(section from '[1-4]') = left(year_level,1))
);
create unique index if not exists student_records_student_id_ci on public.student_records(lower(student_id));
create index if not exists student_records_name_idx on public.student_records(lower(full_name));
create index if not exists student_records_filters_idx on public.student_records(campus,course,year_level,academic_standing);

create table if not exists public.student_audit_log (
 id bigint generated always as identity primary key,
 student_id text not null,
 student_name text not null,
 action text not null check(action in ('INSERT','UPDATE','DELETE')),
 changed_by uuid references auth.users(id) on delete set null,
 changed_at timestamptz not null default now()
);
create index if not exists student_audit_log_changed_at_idx on public.student_audit_log(changed_at desc);

create or replace function public.is_sis_admin()
returns boolean language sql stable security invoker set search_path=''
as $$ select coalesce((auth.jwt()->'app_metadata'->>'role')='admin',false); $$;

create or replace function public.set_student_record_metadata()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 if tg_op='INSERT' then
  new.created_by:=auth.uid(); new.updated_by:=auth.uid(); new.created_at:=now(); new.updated_at:=now();
 else
  new.created_by:=old.created_by; new.created_at:=old.created_at; new.updated_by:=auth.uid(); new.updated_at:=now();
 end if;
 return new;
end; $$;
drop trigger if exists student_records_metadata on public.student_records;
create trigger student_records_metadata before insert or update on public.student_records
for each row execute function public.set_student_record_metadata();

create or replace function public.log_student_record_change()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 if tg_op='DELETE' then
  insert into public.student_audit_log(student_id,student_name,action,changed_by) values(old.student_id,old.full_name,'DELETE',auth.uid()); return old;
 elsif tg_op='UPDATE' then
  insert into public.student_audit_log(student_id,student_name,action,changed_by) values(new.student_id,new.full_name,'UPDATE',auth.uid()); return new;
 else
  insert into public.student_audit_log(student_id,student_name,action,changed_by) values(new.student_id,new.full_name,'INSERT',auth.uid()); return new;
 end if;
end; $$;
drop trigger if exists student_records_audit on public.student_records;
create trigger student_records_audit after insert or update or delete on public.student_records
for each row execute function public.log_student_record_change();

alter table public.student_records enable row level security;
alter table public.student_audit_log enable row level security;
drop policy if exists "Admins can read student records" on public.student_records;
create policy "Admins can read student records" on public.student_records for select to authenticated using(public.is_sis_admin());
drop policy if exists "Admins can insert student records" on public.student_records;
create policy "Admins can insert student records" on public.student_records for insert to authenticated with check(public.is_sis_admin());
drop policy if exists "Admins can update student records" on public.student_records;
create policy "Admins can update student records" on public.student_records for update to authenticated using(public.is_sis_admin()) with check(public.is_sis_admin());
drop policy if exists "Admins can delete student records" on public.student_records;
create policy "Admins can delete student records" on public.student_records for delete to authenticated using(public.is_sis_admin());
drop policy if exists "Admins can read audit log" on public.student_audit_log;
create policy "Admins can read audit log" on public.student_audit_log for select to authenticated using(public.is_sis_admin());
grant select,insert,update,delete on public.student_records to authenticated;
grant select on public.student_audit_log to authenticated;
do $$ begin alter publication supabase_realtime add table public.student_records; exception when duplicate_object then null; when undefined_object then null; end $$;
