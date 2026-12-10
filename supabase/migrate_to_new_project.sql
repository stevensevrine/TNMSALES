-- ============================================================
-- Riders Pub POS - migrasi lengkap ke project Supabase baru
-- Jalankan SEKALI di Supabase Dashboard > SQL Editor (project baru).
-- Script ini membuat semua tabel, RLS, function, lalu mengisi data
-- dari database lama (15 karyawan, 6 menu, 96 penjualan, dll).
-- ============================================================

begin;

-- ---------- TABEL ----------

create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text not null,
  "hireDate" timestamptz not null,
  status text not null default 'active',
  "salesCount" integer default 0,
  "totalCommission" numeric default 0,
  created_at timestamptz default now()
);

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric not null,
  cost_price numeric not null,
  commission numeric not null default 500,
  description text,
  category text not null,
  contents text[] not null default '{}',
  stock integer not null default 0,
  created_at timestamptz default now()
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  total numeric not null,
  commission_employee numeric not null,
  commission_restaurant numeric not null,
  commission_paid boolean default false,
  created_at timestamptz default now()
);

create table if not exists sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales(id) on delete cascade,
  menu_item_id uuid not null references menu_items(id) on delete cascade,
  quantity integer not null,
  price_at_time numeric not null,
  created_at timestamptz default now()
);

create table if not exists employee_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  type text not null,
  status text not null default 'pending',
  start_date date not null,
  end_date date,
  reason text not null,
  created_at timestamptz default now()
);

create table if not exists ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null,
  stock numeric not null default 0,
  minimum_stock numeric not null default 0,
  category text not null,
  created_at timestamptz default now()
);

create table if not exists ingredient_transactions (
  id uuid primary key default gen_random_uuid(),
  "ingredient_Id" uuid not null references ingredients(id) on delete cascade,
  quantity numeric not null,
  type text not null,
  source text,
  usage text,
  price numeric,
  timestamp timestamptz not null default now()
);

create table if not exists recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  effect text,
  ingredients jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- ---------- INDEX ----------

create index if not exists idx_sales_employee_id on sales(employee_id);
create index if not exists idx_sales_created_at on sales(created_at);
create index if not exists idx_sale_items_sale_id on sale_items(sale_id);
create index if not exists idx_ingredient_transactions_ingredientid on ingredient_transactions("ingredient_Id");
create index if not exists idx_ingredient_transactions_timestamp on ingredient_transactions(timestamp);

-- ---------- FUNCTION ----------

create or replace function restore_menu_item_stock(
  item_id uuid,
  restore_quantity integer
)
returns void
language plpgsql
security definer
as $$
begin
  update menu_items
  set stock = stock + restore_quantity
  where id = item_id;
end;
$$;

grant execute on function restore_menu_item_stock to anon, authenticated;

-- ---------- RLS ----------
-- App ini tidak memakai Supabase Auth (login dicek di frontend),
-- jadi akses diberikan ke role anon + authenticated.

alter table employees enable row level security;
drop policy if exists "employees_all" on employees;
create policy "employees_all" on employees for all to anon, authenticated using (true) with check (true);

alter table menu_items enable row level security;
drop policy if exists "menu_items_all" on menu_items;
create policy "menu_items_all" on menu_items for all to anon, authenticated using (true) with check (true);

alter table sales enable row level security;
drop policy if exists "sales_all" on sales;
create policy "sales_all" on sales for all to anon, authenticated using (true) with check (true);

alter table sale_items enable row level security;
drop policy if exists "sale_items_all" on sale_items;
create policy "sale_items_all" on sale_items for all to anon, authenticated using (true) with check (true);

alter table employee_requests enable row level security;
drop policy if exists "employee_requests_all" on employee_requests;
create policy "employee_requests_all" on employee_requests for all to anon, authenticated using (true) with check (true);

alter table ingredients enable row level security;
drop policy if exists "ingredients_all" on ingredients;
create policy "ingredients_all" on ingredients for all to anon, authenticated using (true) with check (true);

alter table ingredient_transactions enable row level security;
drop policy if exists "ingredient_transactions_all" on ingredient_transactions;
create policy "ingredient_transactions_all" on ingredient_transactions for all to anon, authenticated using (true) with check (true);

alter table recipes enable row level security;
drop policy if exists "recipes_all" on recipes;
create policy "recipes_all" on recipes for all to anon, authenticated using (true) with check (true);

-- ---------- DATA ----------
-- Data dari database lama (di-generate otomatis)

-- employees: 15 baris
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('b27ee851-21ec-4293-a961-f6e402b1292b', 'Nyoo - sinyoo', 'Crew', '2025-07-27T00:00:00+00:00', 'active', 33, 325000, '2025-07-27T09:04:04.991655+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('15112e14-8714-4fd9-988f-1bdbabc8237f', 'Benjamin Engel', 'Crew', '2025-08-04T00:00:00+00:00', 'active', 0, 0, '2025-08-04T19:31:36.421135+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('9b202e83-0302-4245-bbb8-a8130b8bedf5', 'Ayaa Cellyna Victoria', 'Crew', '2025-08-23T00:00:00+00:00', 'active', 10, 208500, '2025-08-23T09:58:57.613518+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('68bbe247-bdc2-45e3-bdd1-d7abbe7d377d', 'Nash Wells', 'Supervisor', '2025-01-30T00:00:00+00:00', 'on-leave', 8, 7000, '2025-07-24T06:25:10.911691+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('fb945ccb-909e-46cd-98ed-bad032084e5b', 'Karasuma Brandon Vermillion', 'Crew', '2025-07-29T00:00:00+00:00', 'active', 5, 105500, '2025-07-29T06:47:54.357075+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('98110975-29fe-4f41-8d6f-adeb4f5ec8eb', 'Miyuna Selene', 'Crew', '2025-07-30T00:00:00+00:00', 'active', 4, 34500, '2025-07-30T17:57:58.430354+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('71c580f2-869b-4f5d-983a-3834899ca535', 'Aileen Bernadus', 'Training', '2025-08-09T00:00:00+00:00', 'active', 0, 0, '2025-08-09T19:20:27.552477+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('dd8f09b4-f17f-4b04-b415-17ee96317dad', 'Vander', 'Training', '2025-08-09T00:00:00+00:00', 'active', 2, 111500, '2025-08-09T19:20:55.695027+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('4c835bed-62c1-4168-94a0-c33c949e770e', 'Bhaskara Adhyatama', 'Owner', '2025-07-14T00:00:00+00:00', 'active', 3, 9500, '2025-07-24T16:22:03.151172+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('5678d402-c69e-46c3-bdeb-197a9652cfe6', 'Zeline Cornelia Leywin', 'Supervisor', '2025-09-07T00:00:00+00:00', 'active', 2, 55000, '2025-09-07T13:06:12.971873+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('d6163ad3-7bdb-42e1-a83b-7b60906f448a', 'Reina', 'Crew', '2025-08-04T00:00:00+00:00', 'active', 3, 14000, '2025-08-04T19:31:56.506231+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('1cb5dcea-28a4-440b-bd6d-4ad2c1412dc5', 'Kenn Winstonn', 'Training', '2025-09-09T00:00:00+00:00', 'active', 1, 2500, '2025-09-09T16:31:51.813511+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('1303d47a-1a6e-44ba-a091-c8d40de57c4a', 'Cleverio Adhyatama', 'Owner', '2025-07-11T00:00:00+00:00', 'active', 5, 55500, '2025-07-24T16:21:46.74742+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('d2c99b28-381b-450e-8868-94386ca98b1a', 'Kashikoi', 'Manager', '2025-07-27T00:00:00+00:00', 'active', 15, 213000, '2025-07-27T09:04:18.869075+00:00') on conflict (id) do nothing;
INSERT INTO employees (id, name, position, "hireDate", status, "salesCount", "totalCommission", created_at) VALUES ('3f1ca626-0206-42d8-8141-6f5802d718f2', 'Alvin Susanto', 'Crew', '2025-07-28T00:00:00+00:00', 'active', 11, 352000, '2025-07-28T04:48:11.132471+00:00') on conflict (id) do nothing;

-- menu_items: 6 baris
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock, created_at) VALUES ('dbf547a1-accd-453b-abcc-ba654bf66fc1', 'Piston Package', 35000, 15000, 'Spicy burrito feast with kombucha', 'food', ARRAY['5 Spicy Burrito', '5 Kombucha'], 0, '2025-02-03T10:20:16.472755+00:00') on conflict (id) do nothing;
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock, created_at) VALUES ('efcf2729-d447-447d-8ba6-fadaba461206', 'Tonic', 3000, 2000, 'Single serving of tonic water - Headache relief', 'stress-relief', ARRAY['1 Tonic'], 0, '2025-02-03T10:20:16.472755+00:00') on conflict (id) do nothing;
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock, created_at) VALUES ('1cfc50a0-5e47-4c87-9ad0-cef50228f226', 'Lava Package', 25000, 18000, 'A delicious dessert', 'food', ARRAY['5 Lava Choco', '5 Milkshake Strawberry'], 349, '2025-03-25T05:29:48.236224+00:00') on conflict (id) do nothing;
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock, created_at) VALUES ('b4450386-10bf-471e-a59e-6e4fcb2cf29d', 'Harley Package', 30000, 12500, 'Premium burger combo pack with refreshing mocktail', 'food', ARRAY['5 Beyond Burger', '5 Mocktail'], 82, '2025-02-03T10:20:16.472755+00:00') on conflict (id) do nothing;
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock, created_at) VALUES ('d9d7f6bf-630e-4ba8-a082-40c2015716b1', 'Rider Drink', 25000, 8500, 'Premium spirits combination - Reduces stress by 30%', 'stress-relief', ARRAY['5 Hennessy', '5 Tonic'], 450, '2025-02-03T10:20:16.472755+00:00') on conflict (id) do nothing;
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock, created_at) VALUES ('6be1490c-dab1-4252-be0e-81828986855b', 'Tour Drink', 20000, 8500, 'Classic tequila mix - Reduces stress by 15%', 'stress-relief', ARRAY['5 Tequila', '5 Tonic'], 402, '2025-02-03T10:20:16.472755+00:00') on conflict (id) do nothing;

-- ingredients: 10 baris
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('2b63243f-c4ff-4a2b-888c-32cdb02e142a', 'Onion', 'pcs', 400, 0, 'vegetable', '2025-07-24T12:27:12.16916+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('24d13962-85b0-4fd7-9042-89379b54c055', 'Tomato', 'pcs', 1321, 0, 'vegetable', '2025-07-24T12:28:03.850325+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('5fdd8b90-dfb2-4d40-9b76-99b4c43958c2', 'Watermelon', 'pcs', 440, 0, 'fruit', '2025-07-24T12:28:15.887463+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('8fc7576d-50dd-4387-90c6-1af2ef062608', 'Mineral Water', 'pcs', 240, 0, 'beverage', '2025-07-24T12:26:58.965534+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('c9141f45-0034-40f9-b44c-5ac32ca97196', 'Wheat', 'pcs', 101, 0, 'grain', '2025-07-24T12:28:26.730345+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('f52450fa-782b-49e6-a108-a5e63cc817bd', 'Carrot', 'pcs', 7, 0, 'vegetable', '2025-07-24T12:26:13.079219+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('07ea4570-50d6-49ca-a789-791a1aa69e8f', 'Tea', 'pcs', 3316, 0, 'beverage', '2025-07-24T12:27:47.83244+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('7009a081-3c80-48b5-a2e1-d82dd1279446', 'Potato', 'pcs', 1719, 0, 'vegetable', '2025-07-24T12:27:29.673001+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('ce2e40f7-f81e-4214-84f1-4e3ab5af74c7', 'Chicken Package', 'pcs', 3038, 0, 'protein', '2025-07-24T12:26:39.797566+00:00') on conflict (id) do nothing;
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category, created_at) VALUES ('727a30b0-e6b1-4094-ae5c-e298c1fd381d', 'Brocoli', 'pcs', 1722, 0, 'protein', '2025-07-24T12:25:45.560713+00:00') on conflict (id) do nothing;

-- sales: 96 baris
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('5d1f47af-3a8b-48c3-9e93-11be8bc981d3', 'b27ee851-21ec-4293-a961-f6e402b1292b', 50000, 1000, 0, FALSE, '2025-07-27T10:23:56.608205+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('9f5ce2ef-0e98-4848-839f-3ed7d1520519', 'b27ee851-21ec-4293-a961-f6e402b1292b', 200000, 4000, 0, FALSE, '2025-07-27T10:27:22.919265+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('3875a339-b213-491c-9d5a-fa1a7d147eb9', 'b27ee851-21ec-4293-a961-f6e402b1292b', 100000, 2000, 0, FALSE, '2025-07-27T10:32:34.740514+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('a44782df-b2a4-4d34-b8d4-087e691a7441', 'b27ee851-21ec-4293-a961-f6e402b1292b', 100000, 2000, 0, FALSE, '2025-07-27T10:32:38.319287+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2dd6ac6d-8aae-41b5-a6aa-77f02446abed', 'b27ee851-21ec-4293-a961-f6e402b1292b', 500000, 10000, 0, FALSE, '2025-07-27T10:36:37.305809+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('310fb297-b521-4be9-addd-761ae8fff37b', 'b27ee851-21ec-4293-a961-f6e402b1292b', 250000, 5000, 0, FALSE, '2025-07-27T10:40:21.509005+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('56bc3efe-707e-4fc7-98f8-3338d23667f9', 'b27ee851-21ec-4293-a961-f6e402b1292b', 125000, 2500, 0, FALSE, '2025-07-27T10:40:25.347601+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('0df613c2-a3b5-473c-989f-9ee0071a9b32', 'b27ee851-21ec-4293-a961-f6e402b1292b', 250000, 5000, 0, FALSE, '2025-07-27T10:54:44.296079+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('49bd8cf9-b885-4b2f-b74b-e532e51b191f', 'b27ee851-21ec-4293-a961-f6e402b1292b', 75000, 1500, 0, FALSE, '2025-07-27T10:55:29.049747+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('5cc97b8d-66e1-43c7-b80e-1f6d17ed030b', 'b27ee851-21ec-4293-a961-f6e402b1292b', 550000, 11000, 0, FALSE, '2025-07-27T11:18:57.842256+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('8f2d2757-f8ae-44c4-83d2-d2bddd292e64', 'b27ee851-21ec-4293-a961-f6e402b1292b', 300000, 6000, 0, FALSE, '2025-07-27T11:35:31.891208+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('ebc3f1b6-ee22-4397-9ac0-db2074c2f339', '3f1ca626-0206-42d8-8141-6f5802d718f2', 2990000, 61500, 0, FALSE, '2025-07-28T06:55:53.554587+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('dbf180c1-5e08-46f7-a199-ad5cdca00a5d', 'b27ee851-21ec-4293-a961-f6e402b1292b', 40000, 2500, 0, FALSE, '2025-07-28T10:07:53.42206+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('8ebbdfe2-68ff-462d-abd3-e9262536a928', 'b27ee851-21ec-4293-a961-f6e402b1292b', 80000, 5000, 0, FALSE, '2025-07-28T10:11:53.309849+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('4254bb6a-12b1-41de-8782-35e8dc6e49b8', 'b27ee851-21ec-4293-a961-f6e402b1292b', 80000, 5000, 0, FALSE, '2025-07-28T10:23:37.618456+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('d6a7ef2a-9ddb-4605-bab2-7498428a4471', 'b27ee851-21ec-4293-a961-f6e402b1292b', 125000, 2500, 0, FALSE, '2025-07-28T22:51:54.059789+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('5b83fd80-ae35-43bc-96db-1c961cd54158', 'b27ee851-21ec-4293-a961-f6e402b1292b', 25000, 500, 0, FALSE, '2025-07-28T22:53:48.429782+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('7ba9fdc7-d4d5-4237-bd30-1c771029d152', 'b27ee851-21ec-4293-a961-f6e402b1292b', 275000, 5500, 0, FALSE, '2025-07-28T22:58:12.049265+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('c66dec71-0da6-41dc-90c2-10142fc56fe2', 'b27ee851-21ec-4293-a961-f6e402b1292b', 250000, 5000, 0, FALSE, '2025-07-29T10:43:27.909843+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('427185c2-384d-42e1-80b6-1df8d36a5866', 'd2c99b28-381b-450e-8868-94386ca98b1a', 100000, 2000, 0, FALSE, '2025-07-29T10:50:11.717289+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('8365fc6c-5354-4398-9ab0-54926a89fd7d', 'b27ee851-21ec-4293-a961-f6e402b1292b', 150000, 7500, 0, FALSE, '2025-07-29T10:58:55.316796+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('265001af-7000-4de2-b751-fcedc5139317', 'b27ee851-21ec-4293-a961-f6e402b1292b', 250000, 5000, 0, FALSE, '2025-07-29T11:40:12.515494+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('e965e02d-95dc-4aa9-9bc3-cfc67d2264ec', 'b27ee851-21ec-4293-a961-f6e402b1292b', 2250000, 45000, 0, FALSE, '2025-07-29T11:45:12.340973+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('a538e941-efbd-4b83-baaf-ad4e8d176b4b', 'b27ee851-21ec-4293-a961-f6e402b1292b', 200000, 5000, 0, FALSE, '2025-07-29T11:46:49.113216+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('1ff453d5-3843-439d-894c-1e6bf5b228ea', 'b27ee851-21ec-4293-a961-f6e402b1292b', 60000, 1500, 0, FALSE, '2025-07-29T11:52:52.792116+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('0eb160e5-6688-49e9-a1e7-ef48b60b2b81', 'b27ee851-21ec-4293-a961-f6e402b1292b', 100000, 2500, 0, FALSE, '2025-07-29T11:52:56.545478+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('31322f73-ceb2-4e08-9b33-968999449dd7', 'b27ee851-21ec-4293-a961-f6e402b1292b', 1000000, 25000, 0, FALSE, '2025-07-29T11:55:47.444701+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('687d7cc8-67cc-4c87-b247-4f5a4ccf3996', 'b27ee851-21ec-4293-a961-f6e402b1292b', 640000, 16000, 0, FALSE, '2025-07-29T12:00:35.199325+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('1f749625-733c-4a84-82c3-193ec155ac54', 'fb945ccb-909e-46cd-98ed-bad032084e5b', 50000, 1000, 0, FALSE, '2025-07-29T12:03:20.304582+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('3a263bca-b50a-4a28-9fcd-444ec033cdb0', 'b27ee851-21ec-4293-a961-f6e402b1292b', 3100000, 65000, 0, FALSE, '2025-07-29T12:16:50.216019+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2b31d6a4-5200-4aec-9a75-25fcdcfebcae', 'b27ee851-21ec-4293-a961-f6e402b1292b', 150000, 3000, 0, FALSE, '2025-07-29T12:32:01.903819+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('29db4218-c3d1-409d-b24e-d11d5f8d33e9', 'b27ee851-21ec-4293-a961-f6e402b1292b', 125000, 2500, 0, FALSE, '2025-07-29T12:34:03.091145+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f7700d40-9636-4ba8-821f-9d0a47f3deef', 'b27ee851-21ec-4293-a961-f6e402b1292b', 250000, 5000, 0, FALSE, '2025-07-29T12:37:09.012398+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('eb3dd351-c507-41ed-af55-085d18786d20', 'b27ee851-21ec-4293-a961-f6e402b1292b', 3000000, 60000, 0, FALSE, '2025-07-29T18:00:29.733709+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('739e9b13-1862-493f-82df-9d4c70b88219', '3f1ca626-0206-42d8-8141-6f5802d718f2', 2500000, 50000, 0, FALSE, '2025-07-30T06:23:49.600807+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f3d9223b-e0da-4264-a57f-85513f93cec5', '3f1ca626-0206-42d8-8141-6f5802d718f2', 2540000, 52500, 0, FALSE, '2025-08-01T09:15:21.803139+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('c181baa3-7477-40a1-b010-d4d8c0e5484e', 'd2c99b28-381b-450e-8868-94386ca98b1a', 500000, 10000, 0, FALSE, '2025-08-01T10:34:49.361309+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('c315d824-ade8-47d8-8da3-651e9751252a', 'b27ee851-21ec-4293-a961-f6e402b1292b', 260000, 5500, 0, FALSE, '2025-08-01T12:54:47.626791+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('1dde9631-ce43-4bd8-8392-91fa8c2f3ef0', '3f1ca626-0206-42d8-8141-6f5802d718f2', 500000, 10000, 0, FALSE, '2025-08-02T06:21:04.068491+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('3b5554ee-2a4e-4fb4-a5bc-8beb6fbd48d6', 'fb945ccb-909e-46cd-98ed-bad032084e5b', 1250000, 25000, 0, FALSE, '2025-08-02T13:52:14.34232+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('24392cec-b496-4b29-b655-ebd33de18462', 'fb945ccb-909e-46cd-98ed-bad032084e5b', 120000, 3000, 0, FALSE, '2025-08-02T14:18:07.8557+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('c5411944-f2ea-49b6-8547-1e94bd4d5e70', 'fb945ccb-909e-46cd-98ed-bad032084e5b', 75000, 1500, 0, FALSE, '2025-08-02T14:20:22.385786+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2093de7e-ef64-4f1e-ac22-5c1cfc956bc0', 'd2c99b28-381b-450e-8868-94386ca98b1a', 270000, 6000, 0, FALSE, '2025-08-02T14:21:33.835632+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('a3a4e536-595e-4c12-8f96-f0f287c15fee', 'd2c99b28-381b-450e-8868-94386ca98b1a', 10000, 500, 0, FALSE, '2025-08-02T16:37:54.49933+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('336fcaae-aa15-4c69-9c17-ae550af3123b', 'b27ee851-21ec-4293-a961-f6e402b1292b', 10000, 500, 0, FALSE, '2025-08-04T14:29:14.392486+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('5a6cc7dc-4d21-4db4-ad46-90d724b0b7ce', 'd2c99b28-381b-450e-8868-94386ca98b1a', 10000, 500, 0, FALSE, '2025-08-04T18:51:19.620297+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('48561a82-49e6-4ff5-a1fb-0606b2f88241', 'd6163ad3-7bdb-42e1-a83b-7b60906f448a', 500000, 10000, 0, FALSE, '2025-08-06T12:02:26.276747+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('ff8cf5dc-f771-4667-abe3-7e24790dd3bf', '5678d402-c69e-46c3-bdeb-197a9652cfe6', 1500000, 25000, 0, FALSE, '2025-09-07T13:47:14.720989+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('adae415c-4fa7-4fe3-b947-52df7b12a016', 'd2c99b28-381b-450e-8868-94386ca98b1a', 900000, 15000, 0, FALSE, '2025-09-07T14:28:16.22073+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('24d32d61-6681-4e89-89bc-b19b84f4fd38', '1cb5dcea-28a4-440b-bd6d-4ad2c1412dc5', 150000, 2500, 0, FALSE, '2025-09-09T17:13:00.839707+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('c57d0b26-8333-44bd-8e31-3c77b69949d7', '1303d47a-1a6e-44ba-a091-c8d40de57c4a', 160000, 4000, 0, FALSE, '2025-07-29T17:46:18.648347+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('7b8a1a90-7bd6-4195-95f7-42ea055432b0', '98110975-29fe-4f41-8d6f-adeb4f5ec8eb', 180000, 3000, 0, FALSE, '2025-08-06T14:50:58.883663+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f9bb3f98-ecf2-473f-a469-22c0c1b51462', '98110975-29fe-4f41-8d6f-adeb4f5ec8eb', 240000, 4000, 0, FALSE, '2025-08-06T14:51:09.688056+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('b0db0fdd-2683-46bd-a04f-b5c1350f1221', 'd2c99b28-381b-450e-8868-94386ca98b1a', 500000, 10000, 0, FALSE, '2025-08-07T14:53:57.799686+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('1646b857-f750-4530-98a7-260d924f68bb', 'd2c99b28-381b-450e-8868-94386ca98b1a', 2500000, 50000, 0, FALSE, '2025-08-07T15:42:09.350073+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('6cdc5226-0c57-4c19-97b5-f3dbbed76ceb', 'd6163ad3-7bdb-42e1-a83b-7b60906f448a', 50000, 1000, 0, FALSE, '2025-08-08T10:37:45.416301+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('a347919f-3fb0-4a38-889d-4a12022c2be7', 'd6163ad3-7bdb-42e1-a83b-7b60906f448a', 0, 0, 0, FALSE, '2025-08-08T10:36:14.067735+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('c0f6261f-61ed-4577-bedd-1727575aa6ad', 'fb945ccb-909e-46cd-98ed-bad032084e5b', 4250000, 75000, 0, FALSE, '2025-08-09T09:53:17.344472+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f5b52379-c17b-4875-adc2-a01cc283f136', '98110975-29fe-4f41-8d6f-adeb4f5ec8eb', 900000, 15000, 0, FALSE, '2025-08-09T13:52:40.880903+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('d1011ffe-2fd3-4629-a3ce-09e7f6d9d671', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 180000, 3000, 0, FALSE, '2025-09-12T17:09:29.077434+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2df038f0-bf1d-4354-a110-6bae585e2b92', '98110975-29fe-4f41-8d6f-adeb4f5ec8eb', 500000, 12500, 0, FALSE, '2025-08-09T16:44:56.958603+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2cf6e53c-bc73-41c8-8f59-b16d09dbbbc7', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 180000, 3000, 0, FALSE, '2025-09-12T17:09:37.83005+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('1130a78a-f274-4763-a96d-686949e61e89', 'd2c99b28-381b-450e-8868-94386ca98b1a', 1500000, 25000, 0, FALSE, '2025-08-10T05:07:50.594662+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('b0727cbb-0f7d-47bf-bdbe-b02723407585', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 120000, 2000, 0, FALSE, '2025-09-12T17:09:45.611192+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('921238ee-d7df-44e6-8b83-fd8b32bdb88c', 'd2c99b28-381b-450e-8868-94386ca98b1a', 2500000, 50000, 0, FALSE, '2025-08-10T06:32:52.085072+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('82783a20-46ae-4e19-8238-e822179d3afa', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 150000, 2500, 0, FALSE, '2025-09-12T17:09:51.215515+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('a993c148-03a7-47c0-b336-c6b42cb1d1f2', 'dd8f09b4-f17f-4b04-b415-17ee96317dad', 5090000, 86500, 0, FALSE, '2025-08-10T18:19:59.112922+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('6f995a3b-e9cf-447d-bbf4-300a8bfb4bcb', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 4500000, 75000, 0, FALSE, '2025-09-12T17:45:09.615997+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f51ebf7d-dbf1-41d1-b8e7-194278dd5876', '4c835bed-62c1-4168-94a0-c33c949e770e', 60000, 1000, 0, FALSE, '2025-08-11T11:01:49.649667+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('d467d7a5-55f2-477c-911f-d3c8ad2b4ce1', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 600000, 10000, 0, FALSE, '2025-09-12T17:54:57.901104+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('87d566f9-39ac-4528-8202-a0727b314ba6', 'd2c99b28-381b-450e-8868-94386ca98b1a', 300000, 5000, 0, FALSE, '2025-08-12T13:03:16.306274+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('1401501c-44ca-443d-be82-6826df733111', 'd2c99b28-381b-450e-8868-94386ca98b1a', 300000, 5000, 0, FALSE, '2025-08-12T13:38:10.629519+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('43323fe7-1b56-4f15-b8e4-d3e049d502cb', 'd2c99b28-381b-450e-8868-94386ca98b1a', 240000, 4000, 0, FALSE, '2025-08-12T14:16:56.465732+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('e65615a6-b278-4462-b478-9696759d12e6', 'd6163ad3-7bdb-42e1-a83b-7b60906f448a', 150000, 3000, 0, FALSE, '2025-08-12T17:45:03.979045+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('6421cd5e-1a83-4e9b-9bff-7488e72d17e6', 'dd8f09b4-f17f-4b04-b415-17ee96317dad', 1500000, 25000, 0, FALSE, '2025-08-12T17:56:13.639912+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('098aea9e-3995-4471-8345-6042f9db68a7', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 6000000, 100000, 0, FALSE, '2025-08-23T10:00:46.158654+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f4278261-5a38-4bf9-ab1a-61df9b83c6be', '4c835bed-62c1-4168-94a0-c33c949e770e', 425000, 7500, 0, FALSE, '2025-08-23T11:11:18.011231+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('ce096806-9046-4833-a393-f95637579133', '1303d47a-1a6e-44ba-a091-c8d40de57c4a', 500000, 10000, 0, FALSE, '2025-08-23T18:37:36.547226+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('41c87743-74e7-4548-8e27-8b030290bd6f', '1303d47a-1a6e-44ba-a091-c8d40de57c4a', 1200000, 20000, 0, FALSE, '2025-08-23T18:51:04.060508+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('cf84c5a5-5da9-46c4-b737-ef55021171be', '1303d47a-1a6e-44ba-a091-c8d40de57c4a', 690000, 11500, 0, FALSE, '2025-08-23T18:54:32.482173+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('99b45b6f-17f7-4b47-8caa-ede8dc57ea5a', '3f1ca626-0206-42d8-8141-6f5802d718f2', 3300000, 55000, 0, FALSE, '2025-09-05T13:27:34.813958+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('9ccdb028-449d-4d73-819b-e21c5a711913', '5678d402-c69e-46c3-bdeb-197a9652cfe6', 1800000, 30000, 0, FALSE, '2025-09-07T13:08:00.267148+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('e64802f1-c672-4ca0-84fc-27ba30452117', 'd2c99b28-381b-450e-8868-94386ca98b1a', 1200000, 20000, 0, FALSE, '2025-09-07T13:08:43.707964+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('de46839a-1e2d-4f91-86bf-6c708f7f22f2', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 600000, 10000, 0, FALSE, '2025-09-12T18:15:51.657435+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('a7a56df9-a6ad-4340-837c-ee209c404cac', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 150000, 2500, 0, FALSE, '2025-09-12T18:20:44.209113+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('8df3f0a3-2bde-449c-bcff-488a324b41e4', 'd2c99b28-381b-450e-8868-94386ca98b1a', 600000, 10000, 0, FALSE, '2025-09-14T10:40:08.388639+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('5def7ef1-6a5b-4137-82d0-0954512b3e6c', '1303d47a-1a6e-44ba-a091-c8d40de57c4a', 600000, 10000, 0, TRUE, '2025-09-10T14:17:44.981941+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('3e8394a4-107b-47b2-b1aa-d09ad710a6d8', '4c835bed-62c1-4168-94a0-c33c949e770e', 40000, 1000, 0, TRUE, '2025-09-05T06:10:15.014806+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('f53d2fbf-1321-4800-8a02-f351a01e361c', '3f1ca626-0206-42d8-8141-6f5802d718f2', 150000, 2500, 0, FALSE, '2025-09-14T10:40:26.151843+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2d2ef56c-bc90-48f4-9569-169cab70fd29', '3f1ca626-0206-42d8-8141-6f5802d718f2', 300000, 5000, 0, FALSE, '2025-09-16T11:35:35.833149+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('0703c679-7aba-4724-ba62-3635390a9708', '3f1ca626-0206-42d8-8141-6f5802d718f2', 300000, 5000, 0, FALSE, '2025-09-16T11:48:24.554357+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('24582883-15c8-4b79-ac88-efb9d40eb73a', '3f1ca626-0206-42d8-8141-6f5802d718f2', 30000, 500, 0, FALSE, '2025-09-16T11:48:28.360422+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('fa6bca35-5ce6-4399-b1c5-55605e55657f', '3f1ca626-0206-42d8-8141-6f5802d718f2', 1500000, 25000, 0, FALSE, '2025-09-16T12:17:52.562508+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('745c6a30-c8b7-44f3-91fd-79f778b84cf4', '3f1ca626-0206-42d8-8141-6f5802d718f2', 5780000, 108000, 0, FALSE, '2025-09-16T16:21:21.914363+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('e89c56e8-638f-4485-b7f8-503e4d3fd7e5', '9b202e83-0302-4245-bbb8-a8130b8bedf5', 30000, 500, 0, FALSE, '2025-09-20T15:16:08.004126+00:00') on conflict (id) do nothing;
INSERT INTO sales (id, employee_id, total, commission_employee, commission_restaurant, commission_paid, created_at) VALUES ('2b2226f8-f7f2-4d5d-b8fb-7a58e7e235d9', '3f1ca626-0206-42d8-8141-6f5802d718f2', 100000, 2000, 0, FALSE, '2026-12-09T12:21:30.562392+00:00') on conflict (id) do nothing;

-- sale_items: 113 baris
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0b1ce233-37e6-4a6c-8221-ca37108abbba', '5d1f47af-3a8b-48c3-9e93-11be8bc981d3', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 2, 25000, '2025-07-27T10:23:56.739443+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('d65ccbb1-e567-43f7-be58-b238e35b9a0c', '9f5ce2ef-0e98-4848-839f-3ed7d1520519', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 8, 25000, '2025-07-27T10:27:22.98749+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('a5e09239-bb33-41e4-831e-e252af70e024', '3875a339-b213-491c-9d5a-fa1a7d147eb9', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 4, 25000, '2025-07-27T10:32:34.816552+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c25d082d-2922-4e63-bab9-7384538c4e59', 'a44782df-b2a4-4d34-b8d4-087e691a7441', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 4, 25000, '2025-07-27T10:32:38.382304+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('6e44895a-18e5-4251-afbf-0eb6f690ba2d', '2dd6ac6d-8aae-41b5-a6aa-77f02446abed', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 25000, '2025-07-27T10:36:37.378983+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c637fdf7-44e4-471f-b56f-07589e6613c1', '310fb297-b521-4be9-addd-761ae8fff37b', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-07-27T10:40:21.572422+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('f85cd12f-25f2-48d7-9c65-6f1b719534a0', '56bc3efe-707e-4fc7-98f8-3338d23667f9', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 25000, '2025-07-27T10:40:25.406847+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('b7c8d2e0-c44e-45f5-85f6-9fa318a893a0', '0df613c2-a3b5-473c-989f-9ee0071a9b32', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-07-27T10:54:44.356516+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('6f455981-5111-4282-85b0-e91fa08a7602', '49bd8cf9-b885-4b2f-b74b-e532e51b191f', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 3, 25000, '2025-07-27T10:55:29.110772+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('f8efc2af-b1b2-432d-ba4d-8cc7c3018a6c', '5cc97b8d-66e1-43c7-b80e-1f6d17ed030b', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 22, 25000, '2025-07-27T11:18:57.90967+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('8ca51bf8-b743-4230-bfb6-a73a86f060fc', '8f2d2757-f8ae-44c4-83d2-d2bddd292e64', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 12, 25000, '2025-07-27T11:35:31.984037+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('ba8888cc-8ff4-4e24-8e2a-d620a1ed3c1c', 'ebc3f1b6-ee22-4397-9ac0-db2074c2f339', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 118, 25000, '2025-07-28T06:55:53.683187+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('7540feb3-6bcf-4411-891f-32d14c5271ff', 'ebc3f1b6-ee22-4397-9ac0-db2074c2f339', '6be1490c-dab1-4252-be0e-81828986855b', 5, 8000, '2025-07-28T06:55:53.683187+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0f19cc4f-0323-4182-bbc0-181e5efdb1d1', 'dbf180c1-5e08-46f7-a199-ad5cdca00a5d', '6be1490c-dab1-4252-be0e-81828986855b', 5, 8000, '2025-07-28T10:07:53.635963+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('f514d32f-3e7f-4e0f-853f-32d8830fa64c', '8ebbdfe2-68ff-462d-abd3-e9262536a928', '6be1490c-dab1-4252-be0e-81828986855b', 10, 8000, '2025-07-28T10:11:53.386993+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('fb536fbb-111a-469b-aaf0-801a19925286', '4254bb6a-12b1-41de-8782-35e8dc6e49b8', '6be1490c-dab1-4252-be0e-81828986855b', 10, 8000, '2025-07-28T10:23:37.705654+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('16251b84-096d-46c0-a358-fe4ae83cc6a2', 'd6a7ef2a-9ddb-4605-bab2-7498428a4471', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 25000, '2025-07-28T22:51:54.182209+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('e9dfaa12-fb2d-4691-b915-0aa6cfb5c4f0', '5b83fd80-ae35-43bc-96db-1c961cd54158', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 1, 25000, '2025-07-28T22:53:48.513413+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('b42d572c-3871-44ed-adee-c3f0b7d9edcc', '7ba9fdc7-d4d5-4237-bd30-1c771029d152', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 11, 25000, '2025-07-28T22:58:12.129571+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0c553f06-b90a-43f2-ad3d-40d1f8f7cd2b', 'c66dec71-0da6-41dc-90c2-10142fc56fe2', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-07-29T10:43:28.014859+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('8cb38bcc-b904-4cb8-bf17-174ee1b17bec', '427185c2-384d-42e1-80b6-1df8d36a5866', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 4, 25000, '2025-07-29T10:50:11.832996+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('12dc9347-cda0-439c-80e0-ea8eb719475f', '8365fc6c-5354-4398-9ab0-54926a89fd7d', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 15, 10000, '2025-07-29T10:58:55.377465+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('66354f6c-2041-4e39-b64c-70a24a6e7b21', '265001af-7000-4de2-b751-fcedc5139317', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-07-29T11:40:12.616673+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('35f833f0-76d2-4093-baaf-01511f6c0b0e', 'e965e02d-95dc-4aa9-9bc3-cfc67d2264ec', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 90, 25000, '2025-07-29T11:45:12.448807+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('4f64c23c-8789-4e9b-bf26-8ee54a246110', 'a538e941-efbd-4b83-baaf-ad4e8d176b4b', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 10, 20000, '2025-07-29T11:46:49.185921+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('1e4066dd-5ae9-4f72-926e-83fefc70d765', '1ff453d5-3843-439d-894c-1e6bf5b228ea', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 3, 20000, '2025-07-29T11:52:52.866051+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('ca3c34cb-f226-4e0d-bb85-2baac40b15e4', '0eb160e5-6688-49e9-a1e7-ef48b60b2b81', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 5, 20000, '2025-07-29T11:52:56.604835+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('43cca9e7-c9c8-4ba9-936e-455330248eef', '31322f73-ceb2-4e08-9b33-968999449dd7', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 50, 20000, '2025-07-29T11:55:47.528625+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('569bf679-5731-4120-ac9b-d1669f1e8e28', '687d7cc8-67cc-4c87-b247-4f5a4ccf3996', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 32, 20000, '2025-07-29T12:00:35.292806+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('3c8121ce-ed21-495d-a93d-26ad7c5c66f1', '1f749625-733c-4a84-82c3-193ec155ac54', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 2, 25000, '2025-07-29T12:03:20.660927+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('94dd5f5f-d470-48f5-8ec6-eb8255d8852e', '3a263bca-b50a-4a28-9fcd-444ec033cdb0', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 100, 25000, '2025-07-29T12:16:50.291549+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('87af8904-4eb6-41de-a4c9-3d4de5fa7b39', '3a263bca-b50a-4a28-9fcd-444ec033cdb0', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 30, 20000, '2025-07-29T12:16:50.291549+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('812678f6-ce32-4302-9450-b4801a86efec', '2b31d6a4-5200-4aec-9a75-25fcdcfebcae', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 6, 25000, '2025-07-29T12:32:01.964411+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('9144a17a-3fd2-4604-adb8-4cf0e67312b2', '29db4218-c3d1-409d-b24e-d11d5f8d33e9', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 25000, '2025-07-29T12:34:03.151713+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('a9a4c29c-fcfc-4cae-b197-164e3062ae21', 'f7700d40-9636-4ba8-821f-9d0a47f3deef', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-07-29T12:37:09.111418+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('a8c38494-b23d-4ae9-aa31-2bacc915e734', 'c57d0b26-8333-44bd-8e31-3c77b69949d7', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 4, 25000, '2025-07-29T17:46:18.761031+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('5e9a35d9-5138-41b7-9975-31da8b6c27c8', 'c57d0b26-8333-44bd-8e31-3c77b69949d7', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 2, 20000, '2025-07-29T17:46:18.761031+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c689931e-0daa-40a2-9df1-7053046b859a', 'c57d0b26-8333-44bd-8e31-3c77b69949d7', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 2, 10000, '2025-07-29T17:46:18.761031+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('b65591fb-fdfb-4271-bd8e-5d1911a1301e', 'eb3dd351-c507-41ed-af55-085d18786d20', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 120, 25000, '2025-07-29T18:00:29.821297+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('d39621b0-9346-42c5-a3ac-af5346019127', '739e9b13-1862-493f-82df-9d4c70b88219', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 100, 25000, '2025-07-30T06:23:49.905061+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('fb954df7-d45a-4f4d-b3f6-8dda0093b382', 'f3d9223b-e0da-4264-a57f-85513f93cec5', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 100, 25000, '2025-08-01T09:15:21.939161+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('fadb590b-8bf4-4069-b4de-55867fa28c9f', 'f3d9223b-e0da-4264-a57f-85513f93cec5', '6be1490c-dab1-4252-be0e-81828986855b', 5, 8000, '2025-08-01T09:15:21.939161+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('3f3bf8fe-a435-4606-b4fe-81d57ca63b10', 'c181baa3-7477-40a1-b010-d4d8c0e5484e', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 25000, '2025-08-01T10:34:49.457527+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('24ea020a-1da6-458a-9ca0-f940c2135fc0', 'c315d824-ade8-47d8-8da3-651e9751252a', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-08-01T12:54:47.778834+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('57331059-f925-4290-ac4c-d83f1e96b9d5', 'c315d824-ade8-47d8-8da3-651e9751252a', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 1, 10000, '2025-08-01T12:54:47.778834+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c6e00948-b64c-4b44-bd4e-eb3f09d2ba12', '1dde9631-ce43-4bd8-8392-91fa8c2f3ef0', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 25000, '2025-08-02T06:21:04.207939+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c4b63e5a-6653-4840-8f40-6a70e127608a', '3b5554ee-2a4e-4fb4-a5bc-8beb6fbd48d6', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 50, 25000, '2025-08-02T13:52:14.765953+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('701a8c22-f6ec-45fc-b1f5-068e7c1bac41', '24392cec-b496-4b29-b655-ebd33de18462', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 4, 25000, '2025-08-02T14:18:08.176972+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('a18f97e9-9bbf-4808-8292-07aa41d8178a', '24392cec-b496-4b29-b655-ebd33de18462', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 2, 10000, '2025-08-02T14:18:08.176972+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('3930ce1b-d1d2-4295-a1c2-9fde9b737d80', 'c5411944-f2ea-49b6-8547-1e94bd4d5e70', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 3, 25000, '2025-08-02T14:20:22.758387+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('cd141d03-98cd-4b64-817e-f7bf58e9df76', '2093de7e-ef64-4f1e-ac22-5c1cfc956bc0', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 25000, '2025-08-02T14:21:33.926391+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('6e2a7960-06ff-4f4b-a2c1-eb221852fc0a', '2093de7e-ef64-4f1e-ac22-5c1cfc956bc0', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 2, 10000, '2025-08-02T14:21:33.926391+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('bb8b1fde-deab-46ee-a6c1-375e291be8cd', 'a3a4e536-595e-4c12-8f96-f0f287c15fee', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 1, 10000, '2025-08-02T16:37:54.614167+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('578491c1-1318-41f9-8d1f-d491778da8f2', '336fcaae-aa15-4c69-9c17-ae550af3123b', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 1, 10000, '2025-08-04T14:29:14.541688+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('551c66a1-4027-4c3f-a6d5-f00e6649747b', '5a6cc7dc-4d21-4db4-ad46-90d724b0b7ce', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 1, 10000, '2025-08-04T18:51:19.750744+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('cc3cbde0-32ec-492c-b946-f0fffdde0d8f', '48561a82-49e6-4ff5-a1fb-0606b2f88241', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 25000, '2025-08-06T12:02:26.437807+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('72afe76c-2d35-4950-920c-c9dccefd1ba9', '7b8a1a90-7bd6-4195-95f7-42ea055432b0', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 6, 30000, '2025-08-06T14:50:59.040083+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('cfad92e7-f02b-4f2c-a4c9-cda8d442a8b3', 'f9bb3f98-ecf2-473f-a469-22c0c1b51462', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 8, 30000, '2025-08-06T14:51:09.748059+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0bd98998-4613-4bc9-94b5-567ebbb12df2', 'b0db0fdd-2683-46bd-a04f-b5c1350f1221', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 20, 25000, '2025-08-07T14:53:57.931488+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('d9cf99de-91c0-4223-a516-a2c58f4011eb', '1646b857-f750-4530-98a7-260d924f68bb', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 100, 25000, '2025-08-07T15:42:09.449168+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0e1eb3fe-81b6-46aa-8a8e-8b64678461dd', 'a347919f-3fb0-4a38-889d-4a12022c2be7', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 2, 25000, '2025-08-08T10:36:14.234731+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('30cbf394-7b70-4aef-9e43-ea200ec1666f', '6cdc5226-0c57-4c19-97b5-f3dbbed76ceb', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 2, 25000, '2025-08-08T10:37:45.607007+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('df67c87a-361d-4c7f-bbb9-bd885a923cc2', 'c0f6261f-61ed-4577-bedd-1727575aa6ad', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 100, 30000, '2025-08-09T09:53:17.755672+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('e548cb9a-ce82-4f08-908d-309f4eaa9baf', 'c0f6261f-61ed-4577-bedd-1727575aa6ad', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 50, 25000, '2025-08-09T09:53:17.755672+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('03ddf407-5ccf-4be2-93a7-5a2170cb8520', 'f5b52379-c17b-4875-adc2-a01cc283f136', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 30, 30000, '2025-08-09T13:52:41.090129+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('23ce7acd-990a-4471-a3a3-8a9d12e3e67d', '2df038f0-bf1d-4354-a110-6bae585e2b92', '6be1490c-dab1-4252-be0e-81828986855b', 25, 20000, '2025-08-09T16:44:57.068276+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c6cd0cc1-f4cf-4444-ac6a-70d9eef42e16', '1130a78a-f274-4763-a96d-686949e61e89', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 50, 30000, '2025-08-10T05:07:50.714911+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('17084e05-4b49-43f6-a6d2-af35f3477088', '921238ee-d7df-44e6-8b83-fd8b32bdb88c', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 100, 25000, '2025-08-10T06:32:52.191472+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('23c5fdb7-3b49-4bff-8e39-a13eb600653b', 'a993c148-03a7-47c0-b336-c6b42cb1d1f2', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 163, 30000, '2025-08-10T18:19:59.212378+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('3f85291c-0dde-4096-a9a0-bb694335ac6c', 'a993c148-03a7-47c0-b336-c6b42cb1d1f2', '6be1490c-dab1-4252-be0e-81828986855b', 10, 20000, '2025-08-10T18:19:59.212378+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c9f86d08-9147-4f87-9246-1cf634f2c1da', 'f51ebf7d-dbf1-41d1-b8e7-194278dd5876', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 2, 30000, '2025-08-11T11:01:49.795887+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('de292163-109b-42bc-b031-a08826c4fdab', '87d566f9-39ac-4528-8202-a0727b314ba6', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 30000, '2025-08-12T13:03:16.517883+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('2b2f6437-3a55-4211-adab-5c7660daa5c9', '1401501c-44ca-443d-be82-6826df733111', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 30000, '2025-08-12T13:38:10.883922+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('48f7f517-7503-4cae-b485-2d4b044b4361', '43323fe7-1b56-4f15-b8e4-d3e049d502cb', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 8, 30000, '2025-08-12T14:16:56.60922+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('b7816a6c-448a-469a-90d4-4cf8df53b9d9', 'e65615a6-b278-4462-b478-9696759d12e6', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 6, 25000, '2025-08-12T17:45:04.059391+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('a4794c85-668e-485c-a745-7b705b45805a', '6421cd5e-1a83-4e9b-9bff-7488e72d17e6', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 50, 30000, '2025-08-12T17:56:13.737088+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('b3ec807c-3253-4e53-a568-f69a009d4df2', '098aea9e-3995-4471-8345-6042f9db68a7', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 200, 30000, '2025-08-23T10:00:46.280817+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('531f07e1-b219-4cef-a315-de16bbb173f2', 'f4278261-5a38-4bf9-ab1a-61df9b83c6be', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 30000, '2025-08-23T11:11:18.136554+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('5880037f-96fb-4cc5-be8d-fe5544b38d56', 'f4278261-5a38-4bf9-ab1a-61df9b83c6be', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 5, 25000, '2025-08-23T11:11:18.136554+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('77459e87-645f-4edc-82c3-044abdf554c6', 'ce096806-9046-4833-a393-f95637579133', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 30000, '2025-08-23T18:37:36.729439+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('88faec99-c3cd-4fb3-b957-5c82e5ed18be', 'ce096806-9046-4833-a393-f95637579133', '6be1490c-dab1-4252-be0e-81828986855b', 10, 20000, '2025-08-23T18:37:36.729439+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('4c776700-055c-49ae-86e8-885933a196a4', '41c87743-74e7-4548-8e27-8b030290bd6f', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 40, 30000, '2025-08-23T18:51:04.173318+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('435554f1-4539-4f48-a5f8-fd61fc72af19', 'cf84c5a5-5da9-46c4-b737-ef55021171be', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 23, 30000, '2025-08-23T18:54:32.567333+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0f6a3073-7ea0-4327-a6b1-3bc8287d8e90', '3e8394a4-107b-47b2-b1aa-d09ad710a6d8', '6be1490c-dab1-4252-be0e-81828986855b', 2, 20000, '2025-09-05T06:10:15.211847+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('fc2ecced-1c81-4e52-99bd-bd78008d97f8', '99b45b6f-17f7-4b47-8caa-ede8dc57ea5a', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 110, 30000, '2025-09-05T13:27:34.991544+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('8880689d-799f-4ba2-9689-5cd3e047e3f3', '9ccdb028-449d-4d73-819b-e21c5a711913', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 60, 30000, '2025-09-07T13:08:00.499971+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('b43cbe61-8cda-4338-97ab-7eac712ea253', 'e64802f1-c672-4ca0-84fc-27ba30452117', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 40, 30000, '2025-09-07T13:08:43.846125+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('cd3a7d01-3b76-4a55-b789-e00225433a74', 'ff8cf5dc-f771-4667-abe3-7e24790dd3bf', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 50, 30000, '2025-09-07T13:47:15.003368+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('9e2a957c-ff36-4810-9c53-c0f9d9b311a6', 'adae415c-4fa7-4fe3-b947-52df7b12a016', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 30, 30000, '2025-09-07T14:28:16.466685+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('ef4ef09f-55b0-418f-a4c4-e6fef75b72ae', '24d32d61-6681-4e89-89bc-b19b84f4fd38', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 30000, '2025-09-09T17:13:01.062095+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('006e9636-7d16-46fe-85e0-2025c82a5da8', '5def7ef1-6a5b-4137-82d0-0954512b3e6c', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 30000, '2025-09-10T14:17:45.236902+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c3aeb110-1050-46bd-9fc5-3debbe16df67', 'd1011ffe-2fd3-4629-a3ce-09e7f6d9d671', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 6, 30000, '2025-09-12T17:09:29.22272+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('02e45955-d26d-474b-90f6-6ff81e374326', '2cf6e53c-bc73-41c8-8f59-b16d09dbbbc7', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 6, 30000, '2025-09-12T17:09:37.899571+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('75e3a689-8990-49f5-9963-beb20fcb186c', 'b0727cbb-0f7d-47bf-bdbe-b02723407585', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 4, 30000, '2025-09-12T17:09:45.707125+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('a0e226df-dfdd-4ca4-a702-337478ae8b6e', '82783a20-46ae-4e19-8238-e822179d3afa', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 30000, '2025-09-12T17:09:51.283592+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('7374d0e9-a4a8-4085-bbb0-2a044dd3085a', '6f995a3b-e9cf-447d-bbf4-300a8bfb4bcb', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 150, 30000, '2025-09-12T17:45:09.714315+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('f79e2cf6-eb37-4e78-afe0-b5f6682a4e13', 'd467d7a5-55f2-477c-911f-d3c8ad2b4ce1', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 30000, '2025-09-12T17:54:57.999998+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('61b4730c-7dde-4886-98b5-ac34a50853e0', 'de46839a-1e2d-4f91-86bf-6c708f7f22f2', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 30000, '2025-09-12T18:15:51.835368+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('e7880ee7-1d34-46a2-916d-3862e43c24c7', 'a7a56df9-a6ad-4340-837c-ee209c404cac', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 30000, '2025-09-12T18:20:44.286605+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0bba06b1-cefe-48fc-9524-a3b568a800a3', '8df3f0a3-2bde-449c-bcff-488a324b41e4', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 20, 30000, '2025-09-14T10:40:08.574032+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('2bbeb618-6cfa-4990-8bac-1d2a1b71627f', 'f53d2fbf-1321-4800-8a02-f351a01e361c', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 5, 30000, '2025-09-14T10:40:26.252733+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('ae733ea6-97a9-4aa4-bfb7-d6e9ba979a08', '2d2ef56c-bc90-48f4-9569-169cab70fd29', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 30000, '2025-09-16T11:35:36.043879+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0f3bb9bb-31dc-46d3-931d-2d33fa9f144b', '0703c679-7aba-4724-ba62-3635390a9708', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 10, 30000, '2025-09-16T11:48:24.739542+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('0650b995-2317-4700-931e-7d9b94197621', '24582883-15c8-4b79-ac88-efb9d40eb73a', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 1, 30000, '2025-09-16T11:48:28.446748+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c83e5a1a-dba3-40b1-9089-56506a08099c', 'fa6bca35-5ce6-4399-b1c5-55605e55657f', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 50, 30000, '2025-09-16T12:17:52.665083+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('ec582081-c1ce-4511-a3b2-5f46a1bed019', '745c6a30-c8b7-44f3-91fd-79f778b84cf4', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 126, 30000, '2025-09-16T16:21:22.136265+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('2a565862-c9a7-4af2-b559-996f4aa25493', '745c6a30-c8b7-44f3-91fd-79f778b84cf4', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 40, 25000, '2025-09-16T16:21:22.136265+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('c2bc2d91-4c4e-4a34-9010-1917695e6fba', '745c6a30-c8b7-44f3-91fd-79f778b84cf4', '6be1490c-dab1-4252-be0e-81828986855b', 50, 20000, '2025-09-16T16:21:22.136265+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('5fcb7e1c-1d21-45af-8f93-8f498e00edbd', 'e89c56e8-638f-4485-b7f8-503e4d3fd7e5', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 1, 30000, '2025-09-20T15:16:08.232939+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('64e314ab-70fb-4d8a-a159-fee3010a49c5', '2b2226f8-f7f2-4d5d-b8fb-7a58e7e235d9', '1cfc50a0-5e47-4c87-9ad0-cef50228f226', 1, 25000, '2026-12-09T12:21:30.682421+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('610edd2a-90aa-4d7d-be89-1dfbae843754', '2b2226f8-f7f2-4d5d-b8fb-7a58e7e235d9', 'b4450386-10bf-471e-a59e-6e4fcb2cf29d', 1, 30000, '2026-12-09T12:21:30.682421+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('78e597f0-98b0-4d7c-9375-728288c129fa', '2b2226f8-f7f2-4d5d-b8fb-7a58e7e235d9', 'd9d7f6bf-630e-4ba8-a082-40c2015716b1', 1, 25000, '2026-12-09T12:21:30.682421+00:00') on conflict (id) do nothing;
INSERT INTO sale_items (id, sale_id, menu_item_id, quantity, price_at_time, created_at) VALUES ('2beb285b-d2a7-424f-94be-75a7ad9b5f41', '2b2226f8-f7f2-4d5d-b8fb-7a58e7e235d9', '6be1490c-dab1-4252-be0e-81828986855b', 1, 20000, '2026-12-09T12:21:30.682421+00:00') on conflict (id) do nothing;

-- ingredient_transactions: 19 baris
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('c7d9dd3e-d892-427b-9051-f2a5aed85732', 'f52450fa-782b-49e6-a108-a5e63cc817bd', 1, 'in', '', NULL, NULL, '2025-07-24T12:29:03.859+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('0867b25d-b568-4c84-abda-f98d1202b6b1', 'f52450fa-782b-49e6-a108-a5e63cc817bd', 1, 'out', NULL, '', NULL, '2025-07-24T12:31:00.103+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('fe620b32-689d-44d4-a37c-4b1e3c638ae1', '8fc7576d-50dd-4387-90c6-1af2ef062608', 4.604, 'in', 'Miyuna Selene', NULL, 460000, '2025-08-09T14:03:49.831+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('7cdf0fae-4de3-46e2-b346-d3636674d3c9', '8fc7576d-50dd-4387-90c6-1af2ef062608', 1, 'out', NULL, 'ngosongin stock', NULL, '2025-08-18T16:48:58.06+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('a72b96be-fc01-4ca0-8ebe-be460e1976c4', '8fc7576d-50dd-4387-90c6-1af2ef062608', 3.604, 'out', NULL, '', NULL, '2025-08-18T16:49:09.451+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('33bf4aad-a83a-41f1-adfa-905d7cf569a3', '24d13962-85b0-4fd7-9042-89379b54c055', 1349, 'in', 'Ayaa Cellyna Victoria', NULL, NULL, '2025-08-24T08:01:14.628+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('6147aa59-879b-4ef1-bcb2-b8ab7533e326', '2b63243f-c4ff-4a2b-888c-32cdb02e142a', 400, 'in', '', NULL, NULL, '2025-09-16T11:37:42.801+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('f7deb30d-b1df-429e-b5c5-8503999e3e63', '24d13962-85b0-4fd7-9042-89379b54c055', 28, 'out', NULL, '', NULL, '2025-09-16T11:38:14.302+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('7d834721-5084-4212-afe9-dccb89b9dcda', '5fdd8b90-dfb2-4d40-9b76-99b4c43958c2', 440, 'in', '', NULL, NULL, '2025-09-16T11:38:27.688+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('32f0016f-27f9-4e59-bc45-33fc1eba846f', 'ce2e40f7-f81e-4214-84f1-4e3ab5af74c7', 1919, 'in', '', NULL, NULL, '2025-09-16T11:38:45.544+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('a934d2d2-5ada-4efa-9140-ef100050f5bf', '8fc7576d-50dd-4387-90c6-1af2ef062608', 240, 'in', '', NULL, NULL, '2025-09-16T11:38:58.916+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('78bf8ab5-5157-48a0-ad5b-d1974c5cd0cd', 'c9141f45-0034-40f9-b44c-5ac32ca97196', 101, 'in', '', NULL, NULL, '2025-09-16T11:39:11.092+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('c2017ffe-624e-4b28-b6c1-8ffa6f08f3c1', 'f52450fa-782b-49e6-a108-a5e63cc817bd', 7, 'in', '', NULL, NULL, '2025-09-16T11:39:22.481+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('bb39943d-ba5a-4589-885c-becf2491e6ec', '07ea4570-50d6-49ca-a789-791a1aa69e8f', 3316, 'in', '', NULL, NULL, '2025-09-16T11:39:36.396+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('c56f3161-bfef-4be6-947d-9dbdc2caf7e9', '7009a081-3c80-48b5-a2e1-d82dd1279446', 1719, 'in', '', NULL, NULL, '2025-09-16T11:39:54.447+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('33232835-bb72-4adb-b99f-5331da84052e', '727a30b0-e6b1-4094-ae5c-e298c1fd381d', 1722, 'in', '', NULL, NULL, '2025-09-16T11:40:07.534+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('8d342cad-23af-4e8b-b5fe-c124e32e88cf', 'ce2e40f7-f81e-4214-84f1-4e3ab5af74c7', 1119, 'in', 'Ayaa Cellyna Victoria', NULL, 1200000, '2025-09-16T12:02:42.14+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('c5110e8c-1173-4c51-9916-bf5c127538a8', '727a30b0-e6b1-4094-ae5c-e298c1fd381d', 1, 'in', '', NULL, NULL, '2025-11-03T00:22:52.112+00:00') on conflict (id) do nothing;
INSERT INTO ingredient_transactions (id, "ingredient_Id", quantity, type, source, usage, price, timestamp) VALUES ('573b9b48-7dc9-471d-b772-710e7ea558b6', '727a30b0-e6b1-4094-ae5c-e298c1fd381d', 1, 'out', NULL, '', NULL, '2025-11-03T00:22:55.808+00:00') on conflict (id) do nothing;

-- recipes: 6 baris (default recipe book)
INSERT INTO recipes (name, effect, ingredients)
SELECT * FROM (VALUES
  ('Harley Package', NULL::text, '[{"name":"Watermelon","quantity":5},{"name":"Onion","quantity":5},{"name":"Tomato","quantity":5},{"name":"Chicken Package","quantity":5},{"name":"Mineral Water","quantity":5}]'::jsonb),
  ('Lava Package', NULL::text, '[{"name":"Wheat","quantity":5},{"name":"Tomato","quantity":5},{"name":"Carrot","quantity":5},{"name":"Watermelon","quantity":5},{"name":"Mineral Water","quantity":5}]'::jsonb),
  ('Piston Package', NULL::text, '[{"name":"Tea Leaf","quantity":5},{"name":"Mineral Water","quantity":5},{"name":"Onion","quantity":5},{"name":"Carrot","quantity":5},{"name":"Potato","quantity":5},{"name":"Brocoli","quantity":5}]'::jsonb),
  ('Hennessy', 'Reduces stress by 30%', '[{"name":"Watermelon","quantity":5},{"name":"Mineral Water","quantity":5}]'::jsonb),
  ('Tequila', 'Reduces stress by 15%', '[{"name":"Watermelon","quantity":5},{"name":"Mineral Water","quantity":5}]'::jsonb),
  ('Tonic', 'Headache relief', '[{"name":"Watermelon","quantity":5},{"name":"Mineral Water","quantity":5},{"name":"Tea","quantity":5}]'::jsonb)
) AS seed(name, effect, ingredients)
WHERE NOT EXISTS (SELECT 1 FROM recipes);

commit;
