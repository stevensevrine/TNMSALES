-- Employees Table
CREATE TABLE employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  position text NOT NULL,
  hire_date timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active',
  sales_count integer DEFAULT 0,
  total_commission numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all employees"
  ON employees FOR SELECT
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON employees FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow update for authenticated users"
  ON employees FOR UPDATE
  USING (true);

-- Menu Items Table
CREATE TABLE menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric NOT NULL,
  cost_price numeric NOT NULL,
  description text,
  category text NOT NULL,
  contents text[] NOT NULL DEFAULT '{}',
  stock integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all menu items"
  ON menu_items FOR SELECT
  USING (true);

CREATE POLICY "Allow insert/update for authenticated users"
  ON menu_items FOR ALL
  USING (true);

-- Sales Table
CREATE TABLE sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees NOT NULL,
  total numeric NOT NULL,
  commission_employee numeric NOT NULL,
  commission_restaurant numeric NOT NULL,
  commission_paid boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all sales"
  ON sales FOR SELECT
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON sales FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow update for authenticated users"
  ON sales FOR UPDATE
  USING (true);

-- Sale Items Table
CREATE TABLE sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid REFERENCES sales NOT NULL,
  menu_item_id uuid REFERENCES menu_items NOT NULL,
  quantity integer NOT NULL,
  price_at_time numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all sale items"
  ON sale_items FOR SELECT
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON sale_items FOR INSERT
  WITH CHECK (true);

-- Employee Requests Table
CREATE TABLE employee_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees NOT NULL,
  type text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  start_date date NOT NULL,
  end_date date,
  reason text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employee_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all requests"
  ON employee_requests FOR SELECT
  USING (true);

CREATE POLICY "Allow insert/update for authenticated users"
  ON employee_requests FOR ALL
  USING (true);

-- Ingredients Table
CREATE TABLE ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  unit text NOT NULL,
  stock numeric NOT NULL DEFAULT 0,
  minimum_stock numeric NOT NULL,
  category text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all ingredients"
  ON ingredients FOR SELECT
  USING (true);

CREATE POLICY "Allow insert/update for authenticated users"
  ON ingredients FOR ALL
  USING (true);

-- Ingredient Transactions Table
CREATE TABLE ingredient_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredient_id uuid REFERENCES ingredients NOT NULL,
  quantity numeric NOT NULL,
  type text NOT NULL,
  source text,
  usage text,
  price numeric,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ingredient_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all ingredient transactions"
  ON ingredient_transactions FOR SELECT
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON ingredient_transactions FOR INSERT
  WITH CHECK (true);