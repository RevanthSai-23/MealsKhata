-- Demo data for the Amaravati Mess owner account.
-- Safe to run again: it deletes that owner's customers (pauses and payments go with them) and inserts fresh data.
-- All dates are relative to "today" in Dubai, so the demo always looks current.
-- All phone numbers are fake (+971 50 000 00xx), so no real person can be messaged.
--
-- Usage (SQL editor or psql), with the email of an EXISTING owner account:
--   set seed.demo_email = 'owner@example.com';
--   \i supabase/seed/demo_data.sql      -- or paste this file after the line above
do $$
declare
  v_owner uuid;
  today date := (now() at time zone 'Asia/Dubai')::date;
  m0 date := date_trunc('month', (now() at time zone 'Asia/Dubai'))::date;  -- this month
  m1 date := (date_trunc('month', (now() at time zone 'Asia/Dubai')) - interval '1 month')::date;  -- last month
  m3 date := (date_trunc('month', (now() at time zone 'Asia/Dubai')) - interval '3 months')::date;
begin
  select id into v_owner from auth.users where email = current_setting('seed.demo_email');
  if v_owner is null then
    raise exception 'No account with that email. Create the owner first.';
  end if;

  update public.owners set mess_name = 'Amaravati Mess', owner_name = 'Revanth', pause_cutoff_time = '10:00' where id = v_owner;
  delete from public.customers where owner_id = v_owner;

  -- name, phone, area, building, food, plan, price, start, end, status, notes, paid this month, paid last month
  create temp table seed_c on commit drop as
  select * from (values
    ('Srinivas Rao',     '+971 50 000 0011', 'Hamdan Street',     'Al Masaood Tower, Flat 1204',  'NON_VEG', 'LUNCH_DINNER',           550, m3,               null::date,      'ACTIVE',  'Less spicy please',            550, 550),
    ('Lakshmi Prasanna', '+971 50 000 0012', 'Khalidiyah',        'Bloom Tower, Flat 1501',       'VEG',     'LUNCH',                  350, m3,               null,            'ACTIVE',  null,                           350, 350),
    ('Venkatesh Naidu',  '+971 50 000 0013', 'Mussafah',          'M-26, Block 4, Room 12',       'NON_VEG', 'BREAKFAST_LUNCH_DINNER', 650, m3,               null,            'ACTIVE',  'Call before delivery',         300, 650),
    ('Anjali Reddy',     '+971 50 000 0014', 'Al Reem Island',    'Sky Tower, Flat 2208',         'VEG',     'BREAKFAST_LUNCH',        450, m1,               null,            'ACTIVE',  'Leave at reception',           0,   450),
    ('Kiran Kumar',      '+971 50 000 0015', 'Electra Street',    'Liwa Centre, 9th floor',       'NON_VEG', 'LUNCH',                  380, m3,               null,            'ACTIVE',  null,                           380, 380),
    ('Pavan Varma',      '+971 50 000 0016', 'Tourist Club Area', 'Al Jazeera Tower, Flat 704',   'NON_VEG', 'LUNCH_DINNER',           550, m1,               null,            'ACTIVE',  null,                           0,   550),
    ('Sravani Devi',     '+971 50 000 0017', 'Al Najda',          'Najda Residence, Flat 305',    'VEG',     'DINNER',                 320, m3,               null,            'ACTIVE',  'No onion, no garlic',          320, 320),
    ('Suresh Babu',      '+971 50 000 0018', 'Mussafah',          'ICAD Camp, B-17',              'NON_VEG', 'LUNCH_DINNER',           520, m1,               today + 3,       'ACTIVE',  null,                           0,   520),
    ('Divya Sri',        '+971 50 000 0019', 'Khalidiyah',        'Corniche Residence B, 703',    'VEG',     'BREAKFAST_LUNCH_DINNER', 650, m3,               null,            'ACTIVE',  null,                           650, 650),
    ('Ramesh Chandra',   '+971 50 000 0020', 'Hamdan Street',     'Al Ain Tower, Flat 1102',      'VEG',     'LUNCH',                  350, m3,               null,            'ACTIVE',  null,                           150, 350),
    ('Harika Rao',       '+971 50 000 0021', 'Al Reem Island',    'Marina Square, Flat 1806',     'VEG',     'LUNCH_DINNER',           500, m1,               today + 5,       'ACTIVE',  null,                           500, 500),
    ('Naveen Goud',      '+971 50 000 0022', 'Electra Street',    'Al Otaiba Building, Flat 502', 'NON_VEG', 'BREAKFAST',              250, m1,               null,            'ACTIVE',  null,                           0,   0),
    ('Bhavani Shankar',  '+971 50 000 0023', 'Tourist Club Area', 'Mall Residence, Flat 1210',    'NON_VEG', 'BREAKFAST_LUNCH_DINNER', 680, m3,               null,            'ACTIVE',  'Extra rice at lunch',          680, 680),
    ('Gopi Krishna',     '+971 50 000 0024', 'Al Najda',          'Nation Tower 2, Flat 3002',    'NON_VEG', 'LUNCH',                  380, m3,               m1 + 20,         'STOPPED', 'Moved to Dubai',               0,   380)
  ) as v(name, phone, area, building, food, plan, price, start_date, end_date, status, notes, paid_now, paid_last);

  insert into public.customers (owner_id, name, phone, area, building_or_address, food_type, meal_plan, monthly_price, start_date, end_date, status, notes)
  select v_owner, name, phone, area, building, food::public.food_type, plan::public.meal_plan, price, start_date, end_date, status::public.customer_status, notes
  from seed_c;

  -- Last month: paid on different days.
  insert into public.payments (owner_id, customer_id, for_month, amount, paid_on, method)
  select v_owner, c.id, m1, s.paid_last, m1 + (row_number() over (order by c.name))::int % 12,
         (case when row_number() over (order by c.name) % 3 = 0 then 'BANK_TRANSFER' else 'CASH' end)::public.payment_method
  from seed_c s join public.customers c on c.owner_id = v_owner and c.name = s.name
  where s.paid_last > 0;

  -- This month: spread over the first days, never after today.
  insert into public.payments (owner_id, customer_id, for_month, amount, paid_on, method)
  select v_owner, c.id, m0, s.paid_now, least(today, m0 + ((row_number() over (order by c.name))::int * 2 % 11)),
         (case when row_number() over (order by c.name) % 4 = 0 then 'BANK_TRANSFER' else 'CASH' end)::public.payment_method
  from seed_c s join public.customers c on c.owner_id = v_owner and c.name = s.name
  where s.paid_now > 0;

  -- Pauses: three people tomorrow, and one 3-day holiday after that.
  insert into public.pauses (owner_id, customer_id, date, meal)
  select v_owner, c.id, p.d, p.meal::public.pause_meal
  from (values
    ('Pavan Varma',     today + 1, 'ALL'),
    ('Bhavani Shankar', today + 1, 'DINNER'),
    ('Ramesh Chandra',  today + 1, 'LUNCH'),
    ('Anjali Reddy',    today + 3, 'ALL'),
    ('Anjali Reddy',    today + 4, 'ALL'),
    ('Anjali Reddy',    today + 5, 'ALL')
  ) as p(name, d, meal)
  join public.customers c on c.owner_id = v_owner and c.name = p.name;
end $$;
