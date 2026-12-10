/*
  # Fix ingredient transactions table column names

  1. Changes
    - Rename ingredient_id to ingredientId to match TypeScript types
    - Add proper timestamps and defaults
    - Fix foreign key constraint
*/

-- Drop existing foreign key constraint
ALTER TABLE ingredient_transactions
  DROP CONSTRAINT IF EXISTS ingredient_transactions_ingredient_id_fkey;

-- Rename columns to match TypeScript types
ALTER TABLE ingredient_transactions
  RENAME COLUMN ingredient_id TO "ingredientId";

-- Add proper foreign key constraint
ALTER TABLE ingredient_transactions
  ADD CONSTRAINT ingredient_transactions_ingredientid_fkey
  FOREIGN KEY ("ingredientId")
  REFERENCES ingredients(id)
  ON DELETE CASCADE;

-- Ensure proper timestamp handling
ALTER TABLE ingredient_transactions
  ALTER COLUMN timestamp SET DEFAULT now(),
  ALTER COLUMN timestamp SET NOT NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ingredient_transactions_ingredientid 
  ON ingredient_transactions("ingredientId");

CREATE INDEX IF NOT EXISTS idx_ingredient_transactions_timestamp 
  ON ingredient_transactions(timestamp);