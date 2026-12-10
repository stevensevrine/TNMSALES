import { useState, useEffect } from 'react';
import { supabase, handleSupabaseError } from '../lib/supabase';
import { notifySale } from '../lib/discord';
import type { Sale } from '../types';

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: salesData, error: salesError } = await supabase
        .from('sales')
        .select(`
          *,
          employee:employees(*),
          items:sale_items(
            *,
            menuItem:menu_items(*)
          )
        `)
        .order('created_at', { ascending: false });
      
      if (salesError) throw salesError;

      const transformedSales: Sale[] = (salesData || []).map(sale => ({
        id: sale.id,
        employeeId: sale.employee_id,
        total: sale.total,
        timestamp: sale.created_at,
        commission: {
          employee: sale.commission_employee,
          restaurant: sale.commission_restaurant
        },
        commissionPaid: sale.commission_paid,
        items: sale.items.map((item: any) => ({
          menuItem: item.menuItem,
          quantity: item.quantity
        }))
      }));

      setSales(transformedSales);
    } catch (err) {
      const formattedError = handleSupabaseError(err);
      setError(formattedError.message);
      console.error('Error fetching sales:', formattedError);
    } finally {
      setLoading(false);
    }
  };

  const validateSale = (sale: Omit<Sale, 'id'>) => {
    // Validate employee ID
    if (!sale.employeeId) {
      throw new Error('Employee ID is required');
    }

    // Validate items
    if (!sale.items.length) {
      throw new Error('Sale must contain at least one item');
    }

    // Validate quantities and calculate expected total
    let calculatedTotal = 0;
    for (const item of sale.items) {
      if (item.quantity <= 0) {
        throw new Error('Item quantities must be greater than 0');
      }
      if (item.quantity > item.menuItem.stock) {
        throw new Error(`Insufficient stock for ${item.menuItem.name}`);
      }
      calculatedTotal += item.menuItem.price * item.quantity;
    }

    // Validate total amount matches calculated total
    if (Math.abs(calculatedTotal - sale.total) > 0.01) { // Allow for small floating point differences
      throw new Error('Sale total does not match item prices');
    }

    // Validate commission calculations
    const expectedCommission = sale.items.reduce(
      (total, item) => total + ((item.menuItem.commission ?? 500) * item.quantity),
      0
    );
    if (Math.abs(expectedCommission - sale.commission.employee) > 0.01) {
      throw new Error('Employee commission calculation is incorrect');
    }

    return true;
  };

  const addSale = async (sale: Omit<Sale, 'id'>) => {
    try {
      setError(null);

      // Validate sale data
      validateSale(sale);

      // Get employee name for notification
      const { data: employeeData, error: employeeError } = await supabase
        .from('employees')
        .select('name')
        .eq('id', sale.employeeId)
        .single();

      if (employeeError) throw employeeError;

      // Start a Supabase transaction
      const { data: saleData, error: saleError } = await supabase
        .from('sales')
        .insert([{
          employee_id: sale.employeeId,
          total: sale.total,
          commission_employee: sale.commission.employee,
          commission_restaurant: sale.commission.restaurant,
          commission_paid: false
        }])
        .select()
        .single();

      if (saleError) throw saleError;

      // Insert sale items and update stock
      const saleItems = sale.items.map(item => ({
        sale_id: saleData.id,
        menu_item_id: item.menuItem.id,
        quantity: item.quantity,
        price_at_time: item.menuItem.price
      }));

      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItems);

      if (itemsError) throw itemsError;

      // Update menu item stock levels
      for (const item of sale.items) {
        const { error: stockError } = await supabase
          .from('menu_items')
          .update({ stock: item.menuItem.stock - item.quantity })
          .eq('id', item.menuItem.id);

        if (stockError) throw stockError;
      }

      // Send Discord notification
      if (employeeData) {
        await notifySale(
          { ...sale, id: saleData.id },
          employeeData.name
        );
      }

      // Fetch the complete sale data with relations
      await fetchSales();
      
      return saleData;
    } catch (err) {
      const formattedError = handleSupabaseError(err);
      setError(formattedError.message);
      console.error('Error adding sale:', formattedError);
      throw formattedError;
    }
  };

  const updateSale = async (sale: Sale) => {
    try {
      setError(null);

      // First, get the current sale data to compare changes
      const { data: currentSale, error: fetchError } = await supabase
        .from('sales')
        .select('*')
        .eq('id', sale.id)
        .single();

      if (fetchError) throw fetchError;

      // Update the sale record
      const { data, error } = await supabase
        .from('sales')
        .update({
          total: sale.total,
          commission_employee: sale.commission.employee,
          commission_restaurant: sale.commission.restaurant,
          commission_paid: sale.commissionPaid,
          created_at: sale.timestamp
        })
        .eq('id', sale.id)
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setSales(prev => prev.map(s => s.id === sale.id ? {
        ...s,
        total: sale.total,
        commission: {
          employee: sale.commission.employee,
          restaurant: sale.commission.restaurant
        },
        commissionPaid: sale.commissionPaid,
        timestamp: sale.timestamp
      } : s));

      return data;
    } catch (err) {
      const formattedError = handleSupabaseError(err);
      setError(formattedError.message);
      console.error('Error updating sale:', formattedError);
      throw formattedError;
    }
  };

  const deleteSale = async (saleId: string) => {
    try {
      setError(null);
      setLoading(true);

      // First get the complete sale data with items
      const { data: saleData, error: saleError } = await supabase
        .from('sales')
        .select(`
          *,
          items:sale_items(
            menu_item_id,
            quantity
          )
        `)
        .eq('id', saleId)
        .single();

      if (saleError) throw saleError;

      // Restore stock for each item
      for (const item of saleData.items) {
        const { error: restoreError } = await supabase
          .rpc('restore_menu_item_stock', {
            item_id: item.menu_item_id,
            restore_quantity: item.quantity
          });

        if (restoreError) {
          console.error('Error restoring stock:', restoreError);
          throw new Error('Failed to restore menu item stock');
        }
      }

      // Delete the sale (this will cascade to sale_items)
      const { error: deleteError } = await supabase
        .from('sales')
        .delete()
        .eq('id', saleId);

      if (deleteError) {
        console.error('Error deleting sale:', deleteError);
        throw new Error('Failed to delete sale');
      }

      // Update local state
      setSales(prev => prev.filter(sale => sale.id !== saleId));

      return true;
    } catch (err) {
      const formattedError = handleSupabaseError(err);
      setError(formattedError.message);
      console.error('Error deleting sale:', formattedError);
      throw formattedError;
    } finally {
      setLoading(false);
    }
  };

  return { 
    sales, 
    addSale, 
    updateSale, 
    deleteSale, 
    error, 
    loading,
    refetch: fetchSales 
  };
}