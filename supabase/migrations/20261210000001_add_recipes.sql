/*
  # Add recipes table

  1. Changes
    - Create `recipes` table (name, effect, ingredients JSONB)
    - Enable RLS with open access (app does not use Supabase Auth)
    - Seed the default recipe book when the table is still empty
*/

CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  effect text,
  ingredients jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "recipes_all" ON recipes;
CREATE POLICY "recipes_all" ON recipes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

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
