/*
  # Fix ingredient transactions table column names

  1. Changes
    - Rename ingredient_id to ingredientId to match the frontend naming convention
    - Update foreign key constraint
*/

-- Rename the column and update the foreign key
ALTER TABLE ingredient_transactions 
  RENAME COLUMN ingredient_id TO "ingredientId";

-- Drop the old foreign key constraint if it exists
ALTER TABLE ingredient_transactions
  DROP CONSTRAINT IF EXISTS ingredient_transactions_ingredient_id_fkey;

-- Add the new foreign key constraint
ALTER TABLE ingredient_transactions
  ADD CONSTRAINT ingredient_transactions_ingredientid_fkey
  FOREIGN KEY ("ingredientId")
  REFERENCES ingredients(id)
  ON DELETE CASCADE;