/*
  # Add initial menu items and inventory data with proper UUIDs

  1. New Data
    - Insert default menu items with UUID identifiers
    - Insert default ingredients with UUID identifiers
    - All data matches the current system

  2. Changes
    - Uses gen_random_uuid() for IDs instead of string literals
    - Maintains all other data as is
*/

-- Insert initial menu items
INSERT INTO menu_items (id, name, price, cost_price, description, category, contents, stock)
VALUES
  (gen_random_uuid(), 'Harley Package', 20000, 12500, 'Premium burger combo pack with refreshing mocktail', 'food', ARRAY['5 Beyond Burger', '5 Mocktail'], 20),
  (gen_random_uuid(), 'Piston Package', 23000, 15000, 'Spicy burrito feast with kombucha', 'food', ARRAY['5 Spicy Burrito', '5 Kombucha'], 20),
  (gen_random_uuid(), 'Rider Drink', 10000, 8500, 'Premium spirits combination - Reduces stress by 30%', 'stress-relief', ARRAY['3 Hennessy', '1 Tonic'], 20),
  (gen_random_uuid(), 'Tour Drink', 8000, 8500, 'Classic tequila mix - Reduces stress by 15%', 'stress-relief', ARRAY['3 Tequila', '1 Tonic'], 20),
  (gen_random_uuid(), 'Tonic', 3000, 2000, 'Single serving of tonic water - Headache relief', 'stress-relief', ARRAY['1 Tonic'], 20);

-- Insert initial ingredients
INSERT INTO ingredients (id, name, unit, stock, minimum_stock, category)
VALUES
  (gen_random_uuid(), 'Onion', 'pcs', 100, 50, 'vegetable'),
  (gen_random_uuid(), 'Watermelon', 'pcs', 100, 50, 'fruit'),
  (gen_random_uuid(), 'Tomato', 'pcs', 100, 50, 'vegetable'),
  (gen_random_uuid(), 'Carrot', 'pcs', 100, 50, 'vegetable'),
  (gen_random_uuid(), 'Potato', 'pcs', 100, 50, 'vegetable'),
  (gen_random_uuid(), 'Tea', 'pcs', 100, 50, 'beverage'),
  (gen_random_uuid(), 'Chicken Package', 'pcs', 100, 50, 'protein'),
  (gen_random_uuid(), 'Mineral Water', 'pcs', 200, 100, 'beverage'),
  (gen_random_uuid(), 'Salmon', 'pcs', 100, 50, 'protein');