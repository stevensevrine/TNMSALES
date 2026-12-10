/*
  # Add per-menu commission column to menu_items

  1. Changes
    - Add `commission` (numeric, not null, default 500) to `menu_items` table
*/

ALTER TABLE menu_items
ADD COLUMN IF NOT EXISTS commission numeric NOT NULL DEFAULT 500;
