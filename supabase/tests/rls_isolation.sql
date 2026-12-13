-- Data-isolation test for Row Level Security.
-- Creates two owners (A and B) inside one transaction, acts as each of them, and
-- finally raises an error on purpose so EVERYTHING is rolled back. The error message
-- carries the results. Run it in the Supabase SQL editor (or via the MCP execute_sql tool).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  a_customer uuid;
  n int;
  results text := '';
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values (a, 'authenticated', 'authenticated', 'rls-a@example.test', '{"mess_name":"Mess A","owner_name":"Owner A"}'),
         (b, 'authenticated', 'authenticated', 'rls-b@example.test', '{"mess_name":"Mess B","owner_name":"Owner B"}');

  -- ---------- act as owner A ----------
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);

  insert into public.customers (name, phone, area, food_type, meal_plan, monthly_price, start_date)
  values ('Customer of A', '+971500000001', 'Hamdan Street', 'VEG', 'LUNCH', 450, current_date)
  returning id into a_customer;
  insert into public.payments (customer_id, for_month, amount) values (a_customer, date_trunc('month', current_date)::date, 450);
  insert into public.pauses (customer_id, date, meal) values (a_customer, current_date + 1, 'LUNCH');

  select count(*) into n from public.customers;
  results := results || format(E'\n1. A sees own customers: %s (expect 1)', n);

  -- ---------- act as owner B ----------
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);

  select count(*) into n from public.customers;
  results := results || format(E'\n2. B sees A''s customers: %s (expect 0)', n);
  select count(*) into n from public.payments;
  results := results || format(E'\n3. B sees A''s payments: %s (expect 0)', n);
  select count(*) into n from public.pauses;
  results := results || format(E'\n4. B sees A''s pauses: %s (expect 0)', n);
  select count(*) into n from public.owners;
  results := results || format(E'\n5. Owner profiles B can see: %s (expect 1, only B)', n);

  with u as (update public.customers set name = 'hacked' where id = a_customer returning 1) select count(*) into n from u;
  results := results || format(E'\n6. B updates A''s customer: %s rows (expect 0)', n);
  with d as (delete from public.customers where id = a_customer returning 1) select count(*) into n from d;
  results := results || format(E'\n7. B deletes A''s customer: %s rows (expect 0)', n);

  begin
    insert into public.customers (owner_id, name, phone, area, food_type, meal_plan, monthly_price, start_date)
    values (a, 'Planted by B', '+971500000002', 'Al Wahda', 'VEG', 'LUNCH', 1, current_date);
    results := results || E'\n8. B inserts a customer stamped as A: ALLOWED (BAD)';
  exception when others then
    results := results || E'\n8. B inserts a customer stamped as A: BLOCKED (good) - ' || sqlerrm;
  end;

  begin
    insert into public.payments (customer_id, for_month, amount) values (a_customer, date_trunc('month', current_date)::date, 1);
    results := results || E'\n9. B adds a payment to A''s customer: ALLOWED (BAD)';
  exception when others then
    results := results || E'\n9. B adds a payment to A''s customer: BLOCKED (good) - ' || sqlerrm;
  end;

  -- ---------- logged-out visitor ----------
  execute 'set local role anon';
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin
    select count(*) into n from public.customers;
    results := results || format(E'\n10. Logged-out visitor reads customers: ALLOWED, %s rows (BAD)', n);
  exception when others then
    results := results || E'\n10. Logged-out visitor reads customers: BLOCKED (good) - ' || sqlerrm;
  end;

  execute 'reset role';
  raise exception 'RLS TEST RESULTS (rolled back):%', results;
end $$;
