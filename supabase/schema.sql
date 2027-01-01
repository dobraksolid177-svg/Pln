create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'user' check (role in ('user','admin')));
create table products (
  sku text primary key, provider_sku text not null, nominal int not null check (nominal>0),
  cost int not null check (cost>0), margin int not null default 0 check (margin>=0),
  discount int not null default 0 check (discount>=0), active boolean not null default false);
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  idempotency_key text not null unique,
  sku text not null references products, provider_sku text not null,
  meter text not null, amount int not null check (amount>0), cost int not null,
  status text not null default 'PENDING_PAYMENT' check (status in
    ('PENDING_PAYMENT','PAID','PROCESSING','SUCCESS','FAILED','EXPIRED')),
  payment_url text, token text, note text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index on orders (status, updated_at);
-- Tanpa policy tulis: hanya server (service role) yang bisa menulis.
alter table profiles enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
create policy own_profile on profiles for select using (auth.uid() = id);
create policy own_orders on orders for select using (auth.uid() = user_id);
