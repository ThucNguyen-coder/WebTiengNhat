-- Konnichiwa: table for the "Lộ trình" page (links to the center's videos, forms and documents, lesson by lesson).
-- Paste this whole file into Supabase > SQL Editor and click Run. Safe to run more than once.
-- Run content.sql first: this file uses its functions (current_email, is_content_editor, set_content_stamp).
-- Then run links-seed.sql once to load the links the center sent (running it again adds nothing twice).
--
-- Who can do what (same as content_topics):
--   everyone (even not signed in) : read PUBLISHED links
--   teacher / admin               : read everything (drafts too), add / edit / hide / delete links

create table if not exists public.content_links (
  id uuid primary key default gen_random_uuid(),
  -- part of the course: nhap-mon (kana, before lesson 1), N5 (Minna 1-25), N4 (Minna 26-50), N3, luyen-thi (exam practice)
  part text not null check (part in ('nhap-mon', 'N5', 'N4', 'N3', 'luyen-thi')),
  -- lesson number; empty = shared item of the whole part
  lesson smallint check (lesson between 1 and 99),
  -- skill: bai-hoc (lesson video), tu-vung (vocabulary), nghe (listening), dap-an (listening answers),
  -- renshuu-b, kaiwa (Minna kaiwa video), luyen-kaiwa (kaiwa practice), bai-tap (exercises),
  -- kiem-tra (test), de-thi (exam), tai-lieu (documents)
  skill text not null check (skill in (
    'bai-hoc', 'tu-vung', 'nghe', 'dap-an', 'renshuu-b', 'kaiwa', 'luyen-kaiwa', 'bai-tap', 'kiem-tra', 'de-thi', 'tai-lieu'
  )),
  title text not null check (char_length(title) between 1 and 120),
  url text not null check (url ~ '^https://[^[:space:]]+$' and char_length(url) <= 500),
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The same link only once in the same place (also lets links-seed.sql run again without duplicates).
create unique index if not exists content_links_unique on public.content_links (part, coalesce(lesson, 0), skill, url);
create index if not exists content_links_order on public.content_links (part, lesson, sort_order);

drop trigger if exists set_content_stamp on public.content_links;
create trigger set_content_stamp before insert or update on public.content_links
  for each row execute function public.set_content_stamp();

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.content_links enable row level security;

revoke all on public.content_links from anon, authenticated;
grant select on public.content_links to anon, authenticated;
grant insert, update, delete on public.content_links to authenticated;

drop policy if exists "content_links: read published" on public.content_links;
create policy "content_links: read published" on public.content_links
  for select to anon, authenticated using (status = 'published' or (select public.is_content_editor()));
drop policy if exists "content_links: editors insert" on public.content_links;
create policy "content_links: editors insert" on public.content_links
  for insert to authenticated with check ((select public.is_content_editor()));
drop policy if exists "content_links: editors update" on public.content_links;
create policy "content_links: editors update" on public.content_links
  for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
drop policy if exists "content_links: editors delete" on public.content_links;
create policy "content_links: editors delete" on public.content_links
  for delete to authenticated using ((select public.is_content_editor()));
