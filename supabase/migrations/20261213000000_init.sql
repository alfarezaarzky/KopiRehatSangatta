-- Kopi Rehat — migrasi awal
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

create table public.menu_categories (
  key text primary key,
  label text not null,
  sort_order int not null
);
insert into public.menu_categories (key, label, sort_order) values
  ('kopi', 'Kopi', 1),
  ('non_kopi', 'Non-Kopi', 2),
  ('makanan', 'Makanan', 3);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 60),
  category text not null references public.menu_categories (key),
  description text check (description is null or char_length(description) <= 120),
  price bigint not null check (price >= 0 and price <= 1000000),
  image text,
  is_best_seller boolean not null default false,
  status text not null default 'unknown'
    check (status in ('tersedia', 'habis', 'unknown')),
  updated_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 3 and 80),
  title text not null check (char_length(title) between 3 and 80),
  excerpt text check (excerpt is null or char_length(excerpt) <= 160),
  body text,
  cover text,
  published_at timestamptz not null default now(),
  status text not null default 'draft' check (status in ('draft', 'published')),
  tag text,
  created_at timestamptz not null default now()
);

create table public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  caption text check (caption is null or char_length(caption) <= 80),
  image text not null,
  area text not null default 'indoor'
    check (area in ('indoor', 'outdoor', 'bar', 'wifi', 'stop_kontak', 'ac', 'parkir', 'non_smoking')),
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(author_name) between 2 and 40),
  rating int not null check (rating between 1 and 5),
  body text check (body is null or char_length(body) <= 300),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'published'))
);

create table public.cafe_settings (
  id int primary key default 1 check (id = 1),
  whatsapp_number text not null default '6285654904024',
  instagram_url text not null default 'https://www.instagram.com/kopi.rehat',
  tiktok_url text not null default 'https://www.tiktok.com/@kopirehat',
  address text not null,
  hours text not null,
  updated_at timestamptz not null default now()
);

create table private.panel_pins (
  id int primary key default 1 check (id = 1),
  pin_hash text not null,
  failed_attempts int not null default 0,
  locked_until timestamptz
);
insert into private.panel_pins (pin_hash)
  values (extensions.crypt('1234', extensions.gen_salt('bf')));

-- RLS
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.articles enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.reviews enable row level security;
alter table public.cafe_settings enable row level security;
alter table private.panel_pins enable row level security;

create policy read_categories on public.menu_categories
  for select to anon, authenticated using (true);
create policy read_published_menu on public.menu_items
  for select to anon, authenticated using (true);
create policy write_menu_admin on public.menu_items
  for all to authenticated using (true) with check (true);
create policy read_published_articles on public.articles
  for select to anon, authenticated using (true);
create policy write_articles_admin on public.articles
  for all to authenticated using (true) with check (true);
create policy read_gallery on public.gallery_photos
  for select to anon, authenticated using (true);
create policy write_gallery_admin on public.gallery_photos
  for all to authenticated using (true) with check (true);
create policy read_reviews_pub on public.reviews
  for select to anon, authenticated using (status = 'published');
create policy write_reviews_admin on public.reviews
  for all to authenticated using (true) with check (true);
create policy read_settings on public.cafe_settings
  for select to anon, authenticated using (true);
create policy write_settings_admin on public.cafe_settings
  for update to authenticated using (true);

revoke all on public.menu_categories, public.menu_items, public.articles,
  public.gallery_photos, public.reviews, public.cafe_settings
  from anon, authenticated;
grant select on public.menu_categories, public.menu_items, public.articles,
  public.gallery_photos, public.cafe_settings to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.menu_items, public.articles,
  public.gallery_photos, public.reviews to authenticated;
grant update on public.cafe_settings to authenticated;

-- RPC: kirim ulasan (publik, dengan validasi)
create or replace function public.submit_review(
  p_author_name text, p_rating int, p_body text)
returns public.reviews language plpgsql security definer set search_path = '' as $$
declare v public.reviews;
begin
  if p_author_name is null or char_length(btrim(p_author_name)) not between 2 and 40 then
    raise exception 'REVIEW_NAME_INVALID';
  end if;
  if p_body is null or char_length(btrim(p_body)) not between 10 and 300 then
    raise exception 'REVIEW_BODY_INVALID';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'REVIEW_RATING_INVALID';
  end if;
  insert into public.reviews (author_name, rating, body, status)
    values (btrim(p_author_name), p_rating, btrim(p_body), 'published')
    returning * into v;
  return v;
end $$;

-- RPC: verifikasi PIN panel (mirip check_pin proyek lama)
create or replace function private.check_panel_pin(p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r private.panel_pins%rowtype; n int;
begin
  select * into r from private.panel_pins where id = 1 for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'ENTITY_NOT_FOUND');
  end if;
  if r.locked_until is not null and r.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'PIN_LOCKED', 'locked_until', r.locked_until);
  end if;
  if r.locked_until is not null then r.failed_attempts := 0; end if;
  if r.pin_hash = extensions.crypt(p_pin, r.pin_hash) then
    update private.panel_pins set failed_attempts = 0, locked_until = null where id = 1;
    return jsonb_build_object('ok', true);
  end if;
  n := r.failed_attempts + 1;
  update private.panel_pins
    set failed_attempts = n,
        locked_until = case when n >= 5 then now() + interval '15 minutes' end
    where id = 1;
  return jsonb_build_object('ok', false,
    'error', case when n >= 5 then 'PIN_LOCKED' else 'PIN_INVALID' end,
    'attempts_left', greatest(5 - n, 0));
end $$;

create or replace function public.verify_pin(p_pin text)
returns jsonb language sql security definer set search_path = '' as $$
  select private.check_panel_pin(p_pin);
$$;

revoke execute on function
  public.submit_review(text, int, text),
  public.verify_pin(text)
  from public, anon, authenticated;
grant execute on function
  public.submit_review(text, int, text),
  public.verify_pin(text)
  to anon, authenticated;

-- Realtime
alter publication supabase_realtime add table
  public.menu_items, public.articles, public.gallery_photos, public.reviews;
