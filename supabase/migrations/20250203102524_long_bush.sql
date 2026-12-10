/*
  # Fix ingredient transactions foreign key constraint

  1. Changes
    - Fix the foreign key constraint name for ingredient_transactions table
    - Use the correct column name in the constraint

  2. Security
    - Maintains existing RLS policies
*/

-- Fix ingredient transactions foreign key constraint
ALTER TABLE ingredient_transactions
  DROP CONSTRAINT IF EXISTS ingredient_transactions_ingredient_id_fkey,
  ADD CONSTRAINT ingredient_transactions_ingredient_id_fkey
    FOREIGN KEY ("ingredientId")
    REFERENCES ingredients(id)
    ON DELETE CASCADE;