-- GenZ Education: bootstrap the existing owner account as Founder.
-- Run once in the Supabase SQL Editor. This does NOT create a new Auth user
-- and does NOT change the account password.
do $$
declare
  founder_user_id uuid;
  conflicting_user_id uuid;
begin
  select id
    into founder_user_id
    from auth.users
   where lower(email) = lower('thayhieugenz@gmail.com')
   limit 1;

  if founder_user_id is null then
    raise exception 'Không tìm thấy tài khoản Auth thayhieugenz@gmail.com. Hãy kiểm tra tài khoản đăng nhập trước khi chạy lại.';
  end if;

  select id
    into conflicting_user_id
    from public.profiles
   where lower(coalesce(genz_id, '')) = 'genzedu'
     and id <> founder_user_id
   limit 1;

  if conflicting_user_id is not null then
    raise exception 'GenZ ID genzedu đang thuộc tài khoản khác. Dừng để tránh ghi đè dữ liệu.';
  end if;

  insert into public.profiles (id, genz_id, full_name, role)
  values (founder_user_id, 'genzedu', 'Trương Văn Hiếu', 'founder')
  on conflict (id) do update
    set genz_id = excluded.genz_id,
        role = 'founder',
        full_name = case
          when nullif(trim(public.profiles.full_name), '') is null
          then excluded.full_name
          else public.profiles.full_name
        end,
        updated_at = now();
end
$$;
