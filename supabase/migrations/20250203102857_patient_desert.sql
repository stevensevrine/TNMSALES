/*
  # Fix column types and constraints

  1. Changes
    - Update column types to use proper UUID handling
    - Add proper UUID generation for IDs
    - Fix column names to match TypeScript types

  2. Security
    - Maintains existing RLS policies
*/

-- Update employees table
ALTER TABLE employees
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN "hireDate" TYPE timestamptz,
  ALTER COLUMN "salesCount" SET DEFAULT 0,
  ALTER COLUMN "totalCommission" SET DEFAULT 0;

-- Update ingredient_transactions table
ALTER TABLE ingredient_transactions
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN "ingredientId" TYPE uuid USING "ingredientId"::uuid,
  ALTER COLUMN timestamp TYPE timestamptz;