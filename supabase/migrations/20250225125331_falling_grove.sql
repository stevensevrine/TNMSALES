/*
  # Add function to restore menu item stock

  1. New Functions
    - `restore_menu_item_stock`: Safely restores stock when a sale is deleted
      - Parameters:
        - item_id: uuid of the menu item
        - restore_quantity: amount to restore
      
  2. Security
    - Function is accessible to authenticated users only
*/

CREATE OR REPLACE FUNCTION restore_menu_item_stock(
  item_id uuid,
  restore_quantity integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE menu_items
  SET stock = stock + restore_quantity
  WHERE id = item_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION restore_menu_item_stock TO authenticated;