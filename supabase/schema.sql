-- Schema nền; chưa tự động chạy trên dự án Supabase.
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 genz_id text unique, full_name text not null default '', avatar_url text,
 role text not null default 'member' check (role in ('founder','admin','teacher','student','member')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.announcements (
 id uuid primary key default gen_random_uuid(), title text not null, summary text, body text,
 is_published boolean not null default false, published_at timestamptz,
 created_by uuid references public.profiles(id), created_at timestamptz not null default now()
);
create table if not exists public.blog_posts (
 id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id),
 title text not null, excerpt text, content text not null default '', cover_url text,
 status text not null default 'draft' check (status in ('draft','pending','published','hidden')),
 is_featured boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.announcements enable row level security;
alter table public.blog_posts enable row level security;
-- Policies cần được thiết kế và kiểm thử trước khi đưa dữ liệu thật vào sử dụng.
