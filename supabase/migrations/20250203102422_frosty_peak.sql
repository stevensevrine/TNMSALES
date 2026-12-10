/*
  # Fix column name mismatches

  1. Changes
    - Rename hire_date to hireDate in employees table
    - Rename sales_count to salesCount in employees table 
    - Rename total_commission to totalCommission in employees table
    - Rename ingredient_id to ingredientId in ingredient_transactions table
    - Rename created_at to timestamp in ingredient_transactions table
    - Add ON DELETE CASCADE to foreign keys for proper cleanup

  2. Security
    - Maintain existing RLS policies
*/

-- Fix employees table column names
ALTER TABLE employees 
  RENAME COLUMN hire_date TO "hireDate";

ALTER TABLE employees 
  RENAME COLUMN sales_count TO "salesCount";

ALTER TABLE employees 
  RENAME COLUMN total_commission TO "totalCommission";

-- Fix ingredient_transactions table
ALTER TABLE ingredient_transactions 
  RENAME COLUMN ingredient_id TO "ingredientId";

ALTER TABLE ingredient_transactions 
  RENAME COLUMN created_at TO "timestamp";

-- Add CASCADE deletion for better referential integrity
ALTER TABLE sales
  DROP CONSTRAINT sales_employee_id_fkey,
  ADD CONSTRAINT sales_employee_id_fkey
    FOREIGN KEY (employee_id)
    REFERENCES employees(id)
    ON DELETE CASCADE;

ALTER TABLE sale_items
  DROP CONSTRAINT sale_items_sale_id_fkey,
  ADD CONSTRAINT sale_items_sale_id_fkey
    FOREIGN KEY (sale_id)
    REFERENCES sales(id)
    ON DELETE CASCADE;

ALTER TABLE sale_items
  DROP CONSTRAINT sale_items_menu_item_id_fkey,
  ADD CONSTRAINT sale_items_menu_item_id_fkey
    FOREIGN KEY (menu_item_id)
    REFERENCES menu_items(id)
    ON DELETE CASCADE;

ALTER TABLE employee_requests
  DROP CONSTRAINT employee_requests_employee_id_fkey,
  ADD CONSTRAINT employee_requests_employee_id_fkey
    FOREIGN KEY (employee_id)
    REFERENCES employees(id)
    ON DELETE CASCADE;

ALTER TABLE ingredient_transactions
  DROP CONSTRAINT ingredient_transactions_ingredientid_fkey,
  ADD CONSTRAINT ingredient_transactions_ingredientid_fkey
    FOREIGN KEY ("ingredientId")
    REFERENCES ingredients(id)
    ON DELETE CASCADE;