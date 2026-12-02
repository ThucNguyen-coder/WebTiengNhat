-- Konnichiwa: góp ý của người dùng (nút "Góp ý" trên web, tab "Góp ý" trong trang Quản lý nội dung).
-- Paste this whole file into Supabase > SQL Editor and click Run. Safe to run more than once.
-- Needs content.sql first (it creates is_content_admin()).
--
-- Who can do what:
--   everyone (even not signed in) : send a feedback (insert only, cannot read anything back)
--   content admins                : read all feedback, change its status, delete it

do $$
begin
  if to_regprocedure('public.is_content_admin()') is null then
    raise exception 'Chưa có hàm is_content_admin(). Hãy chạy supabase/content.sql trước.';
  end if;
end;
$$;

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'other' check (kind in ('bug', 'hard', 'idea', 'other')),
  message text not null check (char_length(btrim(message)) between 3 and 1000),
  email text check (email is null or (char_length(email) <= 120 and position('@' in email) > 1)),
  page text check (page is null or char_length(page) <= 200),       -- e.g. '#/relay/mua-banh'
  device text check (device is null or char_length(device) <= 300), -- browser user agent
  screen text check (screen is null or char_length(screen) <= 40),  -- e.g. '390x844'
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  status text not null default 'new' check (status in ('new', 'seen', 'fixed')),
  created_at timestamptz not null default now()
);

create index if not exists feedback_created on public.feedback (created_at desc);

-- Keep the inbox usable if someone floods the form: at most 30 new feedback per minute in total,
-- and at most 5 per minute from the same signed-in account. New rows always start as 'new'.
create or replace function public.feedback_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.status := 'new';
  new.created_at := now();
  new.user_id := auth.uid();
  if (select count(*) from public.feedback f where f.created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Đang có quá nhiều góp ý, vui lòng thử lại sau ít phút.' using errcode = 'P0001';
  end if;
  if new.user_id is not null and (
    select count(*) from public.feedback f
    where f.user_id = new.user_id and f.created_at > now() - interval '1 minute'
  ) >= 5 then
    raise exception 'Bạn gửi hơi nhanh, vui lòng thử lại sau ít phút.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists feedback_guard on public.feedback;
create trigger feedback_guard before insert on public.feedback
  for each row execute function public.feedback_guard();

revoke execute on function public.feedback_guard() from public, anon, authenticated;

alter table public.feedback enable row level security;

revoke all on public.feedback from anon, authenticated;
grant insert (kind, message, email, page, device, screen) on public.feedback to anon, authenticated;
grant select, update (status), delete on public.feedback to authenticated;

drop policy if exists "feedback: anyone sends" on public.feedback;
create policy "feedback: anyone sends" on public.feedback
  for insert to anon, authenticated with check (true);

drop policy if exists "feedback: admins read" on public.feedback;
create policy "feedback: admins read" on public.feedback
  for select to authenticated using ((select public.is_content_admin()));

drop policy if exists "feedback: admins update" on public.feedback;
create policy "feedback: admins update" on public.feedback
  for update to authenticated using ((select public.is_content_admin())) with check ((select public.is_content_admin()));

drop policy if exists "feedback: admins delete" on public.feedback;
create policy "feedback: admins delete" on public.feedback
  for delete to authenticated using ((select public.is_content_admin()));
