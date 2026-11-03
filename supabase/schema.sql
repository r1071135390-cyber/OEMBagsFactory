-- ---------------------------------------------------------------------------
-- oembagsfactory — initial schema
-- Run against the project's own Supabase instance (do NOT reuse another
-- project's database — every project owns its own data layer).
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";

-- --------------------------------------------------------------------------
-- products
-- --------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in (
    'tote', 'backpack', 'duffel', 'laptop-bag', 'cooler-bag', 'pouch', 'eco-bag'
  )),
  summary text not null default '',
  description text not null default '',
  image_url text not null,
  gallery jsonb not null default '[]'::jsonb,
  materials jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  customizations jsonb not null default '[]'::jsonb,
  moq integer not null default 100 check (moq > 0),
  lead_time_days integer not null default 25 check (lead_time_days > 0),
  unit_price numeric(12, 2),
  currency text not null default 'USD',
  capacity_per_month integer,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_published_idx on public.products (published, sort_order);

-- --------------------------------------------------------------------------
-- inquiries  (RFQ submissions)
-- --------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  product_id uuid references public.products (id) on delete set null,
  product_slug text,
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  country text,
  quantity integer not null check (quantity > 0),
  material text,
  target_price numeric(12, 2),
  currency text not null default 'USD',
  customizations jsonb not null default '[]'::jsonb,
  message text,
  status text not null default 'new' check (status in ('new', 'quoted', 'won', 'lost')),
  created_at timestamptz not null default now()
);

create index if not exists inquiries_status_idx on public.inquiries (status, created_at desc);

-- --------------------------------------------------------------------------
-- site_settings  (key/value: contact info, MOQ policy, lead times)
-- --------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------------------
-- next_inquiry_reference() — RFQ-YYYYMMDD-0001
-- --------------------------------------------------------------------------
create or replace function public.next_inquiry_reference()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day text := to_char(now(), 'YYYYMMDD');
  v_seq integer;
begin
  select count(*) + 1
    into v_seq
    from public.inquiries
   where to_char(created_at, 'YYYYMMDD') = v_day;

  return 'RFQ-' || v_day || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

revoke all on function public.next_inquiry_reference() from public;
grant execute on function public.next_inquiry_reference() to service_role;

-- --------------------------------------------------------------------------
-- Row level security
-- Public browsing of products / settings; RFQ writes go through the
-- service-role client only.
-- --------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.inquiries enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "products are publicly readable" on public.products;
create policy "products are publicly readable"
  on public.products for select
  using (published = true);

drop policy if exists "site settings are publicly readable" on public.site_settings;
create policy "site settings are publicly readable"
  on public.site_settings for select
  using (true);

-- No insert policy on inquiries: writes use the service-role client, which
-- bypasses RLS.
