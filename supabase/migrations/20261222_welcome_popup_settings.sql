-- GenZ Education: shared welcome pop-up settings.
-- Run once in Supabase SQL Editor.
create table if not exists public.genz_site_settings (
  id text primary key,
  welcome_enabled boolean not null default false,
  welcome_title text not null default 'Chào mừng bạn đến với GenZ Education!',
  welcome_message text not null default '',
  welcome_image_url text,
  updated_at timestamptz not null default now()
);

alter table public.genz_site_settings enable row level security;

-- The Cloudflare Pages Function accesses this table with the service-role key
-- only after validating the signed-in Founder/Admin. No direct client access.
drop policy if exists "No direct client access to GenZ site settings" on public.genz_site_settings;

comment on table public.genz_site_settings is 'Cấu hình dùng chung cho các thông điệp chào mừng của GenZ Education.';
