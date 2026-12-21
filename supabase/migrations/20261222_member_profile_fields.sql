-- GenZ Education: personal member profile fields.
-- Run once in Supabase SQL Editor.
alter table public.profiles
  add column if not exists birth_date date,
  add column if not exists phone_number text;

comment on column public.profiles.birth_date is 'Ngày sinh của thành viên, dùng để hiển thị lời chúc mừng sinh nhật.';
comment on column public.profiles.phone_number is 'Số điện thoại liên hệ do thành viên tự cập nhật.';
