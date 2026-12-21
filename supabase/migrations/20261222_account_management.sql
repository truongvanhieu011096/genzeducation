-- GenZ Education: account management foundation
-- Run once in Supabase SQL Editor after reviewing the migration.
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('founder','admin','moderator','teacher','student','member'));

alter table public.profiles
  add column if not exists class_name text,
  add column if not exists must_change_password boolean not null default false;

create index if not exists profiles_class_name_idx
  on public.profiles (class_name);

create index if not exists profiles_genz_id_idx
  on public.profiles (genz_id);

comment on column public.profiles.class_name is 'Lớp học theo định dạng khối/lớp, ví dụ 6/10';
comment on column public.profiles.must_change_password is 'Yêu cầu người dùng đổi mật khẩu mặc định ở lần đăng nhập đầu tiên';
