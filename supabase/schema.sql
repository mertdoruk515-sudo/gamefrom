-- GameFrom initial schema for Supabase PostgreSQL.
-- Apply only after creating a Supabase project and reviewing marketplace/legal requirements.
create extension if not exists pgcrypto;
create type public.account_role as enum ('customer','seller','admin');
create type public.product_category as enum ('game_currency','game_account','skin_item','digital_code');
create type public.product_status as enum ('pending','active','rejected','sold','paused');
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null,
 role public.account_role not null default 'customer',
 created_at timestamptz not null default now()
);
create table public.products (
 id uuid primary key default gen_random_uuid(),
 seller_id uuid not null references public.profiles(id),
 title text not null check (char_length(title) between 4 and 120),
 description text not null,
 game_name text not null,
 category public.product_category not null,
 price_try numeric(12,2) not null check (price_try > 0),
 status public.product_status not null default 'pending',
 delivery_note text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 buyer_id uuid not null references public.profiles(id),
 product_id uuid not null references public.products(id),
 seller_id uuid not null references public.profiles(id),
 amount_try numeric(12,2) not null check (amount_try > 0),
 commission_rate numeric(5,2) not null default 5.00 check (commission_rate between 0 and 100),
 commission_try numeric(12,2) not null,
 status text not null default 'awaiting_payment' check (status in ('awaiting_payment','paid','delivered','disputed','refunded','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
-- Public can view active listings. Only authenticated owners can see/edit their own profile.
create policy "Public can view active products" on public.products for select using (status = 'active');
create policy "Seller can create own pending listings" on public.products for insert to authenticated with check (seller_id = auth.uid() and status = 'pending');
create policy "Seller can update own listings" on public.products for update to authenticated using (seller_id = auth.uid()) with check (seller_id = auth.uid());
create policy "Users can view own profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "Users can update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "Buyer and seller can view own orders" on public.orders for select to authenticated using (buyer_id = auth.uid() or seller_id = auth.uid());
-- IMPORTANT: order/payment creation and commission settlement must be server-side only.
-- Do not expose service-role keys in the browser. Add admin policies and payment webhooks before launch.
