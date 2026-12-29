-- FrutGo Supabase Schema & Row-Level Security Policies
-- Run this in your Supabase SQL Editor before launching the app.

create extension if not exists pgcrypto;

-- 1. Profiles (linked 1:1 with auth.users, authoritative role source)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text not null default '',
  avatar_url text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin', 'driver')),
  language text not null default 'en' check (language in ('en', 'ta')),
  favorites text[] not null default '{}',
  active_hub text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper to inspect current user's role safely inside RLS policies
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Trigger to auto-create customer profile when a user registers via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Member'), '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Prevent users from self-escalating their own role via client updates
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and public.current_user_role() <> 'admin' then
    raise exception 'Only an admin can change profile roles.';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute procedure public.prevent_role_self_escalation();

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.current_user_role() = 'admin');

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (auth.uid() = id or public.current_user_role() = 'admin');

-- 2. Products Catalog
create table if not exists public.products (
  id text primary key,
  name text not null,
  name_ta text,
  category text not null,
  price numeric not null,
  unit text not null,
  unit_ta text,
  rating numeric not null default 5.0,
  reviews_count integer not null default 0,
  in_stock boolean not null default true,
  stock_count integer not null default 0,
  sku text not null,
  image text not null,
  gallery jsonb default '[]'::jsonb,
  tag text,
  tag_ta text,
  description text,
  description_ta text,
  origin text,
  origin_ta text,
  benefits jsonb default '[]'::jsonb,
  benefits_ta jsonb default '[]'::jsonb,
  brix_score text,
  harvest_window text,
  is_inactive boolean not null default false,
  is_fruit_salad_subscription_product boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (true);

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert" on public.products
  for insert with check (public.current_user_role() = 'admin');

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update" on public.products
  for update using (public.current_user_role() = 'admin');

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete" on public.products
  for delete using (public.current_user_role() = 'admin');

-- 3. Saved Addresses (per user)
create table if not exists public.saved_addresses (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('Home', 'Work', 'Other')),
  address text not null,
  location_link text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.saved_addresses enable row level security;

drop policy if exists "addresses_owner_all" on public.saved_addresses;
create policy "addresses_owner_all" on public.saved_addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Orders
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  date text not null,
  time text not null,
  customer_name text not null,
  customer_phone text,
  items_count integer not null default 1,
  total_amount numeric not null,
  delivery_fee numeric not null default 0,
  status text not null default 'PROCESSING',
  address text not null,
  location_link text,
  payment_status text not null default 'Pending',
  payment_method text,
  delivery_instructions text,
  slot_label text,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "orders_select_owner_staff" on public.orders;
create policy "orders_select_owner_staff" on public.orders
  for select using (
    auth.uid() = user_id
    or public.current_user_role() in ('admin', 'driver')
  );

drop policy if exists "orders_insert_authenticated" on public.orders;
create policy "orders_insert_authenticated" on public.orders
  for insert with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "orders_update_staff" on public.orders;
create policy "orders_update_staff" on public.orders
  for update using (public.current_user_role() in ('admin', 'driver'));

-- 5. Reviews
create table if not exists public.reviews (
  id text primary key,
  product_id text,
  product_name text,
  user_id uuid references auth.users(id) on delete set null,
  author text not null,
  rating numeric not null,
  comment text not null,
  date text,
  status text not null default 'approved',
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select using (true);

drop policy if exists "reviews_authenticated_insert" on public.reviews;
create policy "reviews_authenticated_insert" on public.reviews
  for insert with check (auth.uid() is not null);

drop policy if exists "reviews_admin_manage" on public.reviews;
create policy "reviews_admin_manage" on public.reviews
  for all using (public.current_user_role() = 'admin');

-- 6. Delivery Partners (driver fleet metadata; authentication uses Supabase Auth + profiles.role = 'driver')
create table if not exists public.delivery_partners (
  id text primary key,
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  login_id text not null,
  mobile text not null,
  vehicle_type text not null,
  hub text not null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  joined_date text,
  total_deliveries integer not null default 0,
  rating numeric not null default 5.0,
  created_at timestamptz not null default now()
);

alter table public.delivery_partners enable row level security;

drop policy if exists "partners_staff_select" on public.delivery_partners;
create policy "partners_staff_select" on public.delivery_partners
  for select using (public.current_user_role() in ('admin', 'driver'));

drop policy if exists "partners_admin_write" on public.delivery_partners;
create policy "partners_admin_write" on public.delivery_partners
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- 7. Driver Assignments
create table if not exists public.driver_assignments (
  id text primary key,
  driver_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  distance_km numeric not null,
  estimated_minutes integer not null,
  earnings_potential numeric not null default 0,
  is_express boolean not null default true,
  image text not null,
  location_link text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.driver_assignments enable row level security;

drop policy if exists "assignments_staff_select" on public.driver_assignments;
create policy "assignments_staff_select" on public.driver_assignments
  for select using (public.current_user_role() in ('admin', 'driver'));

drop policy if exists "assignments_staff_update" on public.driver_assignments;
create policy "assignments_staff_update" on public.driver_assignments
  for update using (public.current_user_role() in ('admin', 'driver'));

drop policy if exists "assignments_admin_write" on public.driver_assignments;
create policy "assignments_admin_write" on public.driver_assignments
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- 8. Salad Subscriptions
create table if not exists public.salad_subscriptions (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  customer_location_link text,
  variety text not null,
  variety_label text not null,
  variety_label_ta text,
  plan text not null,
  plan_label text not null,
  weight_grams integer not null default 200,
  price_per_day numeric not null,
  total_amount numeric not null,
  start_date text not null,
  end_date text not null,
  total_days integer not null,
  delivered_days integer not null default 0,
  remaining_days integer not null,
  status text not null default 'active',
  delivery_history jsonb not null default '[]'::jsonb,
  is_delivered_today boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.salad_subscriptions enable row level security;

drop policy if exists "subscriptions_select_owner_staff" on public.salad_subscriptions;
create policy "subscriptions_select_owner_staff" on public.salad_subscriptions
  for select using (
    auth.uid() = user_id
    or public.current_user_role() in ('admin', 'driver')
  );

drop policy if exists "subscriptions_insert_auth" on public.salad_subscriptions;
create policy "subscriptions_insert_auth" on public.salad_subscriptions
  for insert with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "subscriptions_update_staff" on public.salad_subscriptions;
create policy "subscriptions_update_staff" on public.salad_subscriptions
  for update using (public.current_user_role() in ('admin', 'driver'));

-- 9. Hubs / Delivery Cities & KML Ranges
create table if not exists public.hubs (
  name text primary key,
  kml_filename text,
  kml_point_count integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.hubs enable row level security;

drop policy if exists "hubs_public_read" on public.hubs;
create policy "hubs_public_read" on public.hubs
  for select using (true);

drop policy if exists "hubs_admin_write" on public.hubs;
create policy "hubs_admin_write" on public.hubs
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- 10. Storefront CMS Configuration
create table if not exists public.store_config (
  id text primary key default 'default',
  config jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.store_config enable row level security;

drop policy if exists "store_config_public_read" on public.store_config;
create policy "store_config_public_read" on public.store_config
  for select using (true);

drop policy if exists "store_config_admin_write" on public.store_config;
create policy "store_config_admin_write" on public.store_config
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- 11. Explicit API Role Grants (RLS enforces row-level access)
grant usage on schema public to anon, authenticated;
grant execute on function public.current_user_role() to anon, authenticated;

-- Public catalog & storefront read access
grant select on public.products to anon, authenticated;
grant select on public.hubs to anon, authenticated;
grant select on public.store_config to anon, authenticated;
grant select on public.reviews to anon, authenticated;

-- Authenticated user & staff operations (strictly filtered by RLS policies above)
grant select, update on public.profiles to authenticated;
grant insert, update, delete on public.products to authenticated;
grant insert, update, delete on public.hubs to authenticated;
grant insert, update, delete on public.store_config to authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant select, insert, update, delete on public.saved_addresses to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert, update, delete on public.delivery_partners to authenticated;
grant select, insert, update, delete on public.driver_assignments to authenticated;
grant select, insert, update on public.salad_subscriptions to authenticated;

