-- MessKhata: initial schema
-- Every business table carries owner_id. Row Level Security (RLS) makes sure an owner
-- can only ever read or write their own rows, even if app code has a bug.

-- ---------- enums ----------
create type public.food_type as enum ('VEG', 'NON_VEG');
create type public.meal_plan as enum (
  'BREAKFAST', 'LUNCH', 'DINNER',
  'BREAKFAST_LUNCH', 'LUNCH_DINNER', 'BREAKFAST_LUNCH_DINNER'
);
create type public.customer_status as enum ('ACTIVE', 'STOPPED');
create type public.pause_meal as enum ('BREAKFAST', 'LUNCH', 'DINNER', 'ALL');
create type public.payment_method as enum ('CASH', 'BANK_TRANSFER', 'CARD', 'OTHER');

-- ---------- owners ----------
create table public.owners (
  id uuid primary key references auth.users (id) on delete cascade,
  mess_name text not null check (char_length(mess_name) between 1 and 80),
  owner_name text not null check (char_length(owner_name) between 1 and 80),
  phone text,
  pause_cutoff_time time not null default '10:00',
  reminder_template text not null default
    'Hi {name}, this is {messName}. Your mess payment of AED {amount} for {month} is pending. Thank you!',
  created_at timestamptz not null default now()
);

-- ---------- customers ----------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.owners (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (char_length(phone) between 7 and 20),
  area text not null check (char_length(area) between 1 and 60),
  building_or_address text,
  food_type public.food_type not null,
  meal_plan public.meal_plan not null,
  monthly_price numeric(10, 2) not null check (monthly_price >= 0),
  start_date date not null,
  end_date date,
  status public.customer_status not null default 'ACTIVE',
  notes text,
  created_at timestamptz not null default now(),
  constraint customers_dates_ok check (end_date is null or end_date >= start_date),
  -- lets pauses/payments reference (id, owner_id) so a row can never point at another owner's customer
  constraint customers_id_owner_key unique (id, owner_id)
);
create index customers_owner_status_idx on public.customers (owner_id, status);
create index customers_owner_area_idx on public.customers (owner_id, area);

-- ---------- pauses ----------
create table public.pauses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  customer_id uuid not null,
  date date not null,
  meal public.pause_meal not null,
  created_at timestamptz not null default now(),
  constraint pauses_customer_fk foreign key (customer_id, owner_id)
    references public.customers (id, owner_id) on delete cascade,
  constraint pauses_unique unique (customer_id, date, meal)
);
create index pauses_owner_date_idx on public.pauses (owner_id, date);

-- ---------- payments ----------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  customer_id uuid not null,
  for_month date not null check (extract(day from for_month) = 1),
  amount numeric(10, 2) not null check (amount > 0),
  paid_on date not null default (now() at time zone 'Asia/Dubai')::date,
  method public.payment_method not null default 'CASH',
  notes text,
  created_at timestamptz not null default now(),
  constraint payments_customer_fk foreign key (customer_id, owner_id)
    references public.customers (id, owner_id) on delete cascade
);
create index payments_owner_month_idx on public.payments (owner_id, for_month);
create index payments_customer_month_idx on public.payments (customer_id, for_month);

-- ---------- Row Level Security ----------
alter table public.owners enable row level security;
alter table public.customers enable row level security;
alter table public.pauses enable row level security;
alter table public.payments enable row level security;

-- Logged-out visitors (anon) get no table access at all.
revoke all on public.owners, public.customers, public.pauses, public.payments from anon;

-- owners: you can see your own profile row only.
create policy "owners: read own profile" on public.owners
  for select to authenticated using ((select auth.uid()) = id);
-- owners: you can edit your own profile row only (rows are created by the sign-up trigger, never by the app).
create policy "owners: update own profile" on public.owners
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- customers / pauses / payments: one policy each covers select, insert, update and delete.
-- USING = which existing rows you can see or change; WITH CHECK = new or changed rows must be stamped with your id.
create policy "customers: owner has full access to own rows" on public.customers
  for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "pauses: owner has full access to own rows" on public.pauses
  for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "payments: owner has full access to own rows" on public.payments
  for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- ---------- create the owners row when someone signs up ----------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.owners (id, mess_name, owner_name, phone)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'mess_name'), ''), 'My Mess'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'owner_name'), ''), 'Owner'),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
