import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { MenuItem } from '../types';

interface MenuItemRow {
  id: string;
  name: string;
  price: number;
  cost_price: number | null;
  commission?: number | null;
  description: string | null;
  category: string;
  contents: string[] | null;
  stock: number;
}

const mapMenuItemFromDb = (row: MenuItemRow): MenuItem => ({
  id: row.id,
  name: row.name,
  price: Number(row.price) || 0,
  costPrice: Number(row.cost_price) || 0,
  commission: row.commission !== undefined && row.commission !== null ? Number(row.commission) : 500,
  description: row.description ?? '',
  category: row.category,
  contents: Array.isArray(row.contents) ? row.contents : [],
  stock: Number(row.stock) || 0,
});

export function useMenuItems() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('name');

      if (error) throw error;
      setMenuItems((data || []).map(mapMenuItemFromDb));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    try {
      setError(null);
      const { data, error } = await supabase
        .from('menu_items')
        .insert([{
          name: item.name,
          price: item.price,
          cost_price: item.costPrice,
          commission: item.commission ?? 500,
          description: item.description,
          category: item.category,
          contents: item.contents,
          stock: item.stock,
        }])
        .select()
        .single();

      if (error) {
        if (error.message?.toLowerCase().includes('commission')) {
          throw new Error('Kolom "commission" belum ada di tabel menu_items Supabase. Jalankan migration SQL terlebih dahulu.');
        }
        throw error;
      }
      const created = mapMenuItemFromDb(data);
      setMenuItems(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      return created;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const updateMenuItem = async (itemId: string, updates: Partial<Omit<MenuItem, 'id'>>) => {
    try {
      setError(null);
      const dbUpdates: Record<string, unknown> = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.price !== undefined) dbUpdates.price = updates.price;
      if (updates.costPrice !== undefined) dbUpdates.cost_price = updates.costPrice;
      if (updates.commission !== undefined) dbUpdates.commission = updates.commission;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.category !== undefined) dbUpdates.category = updates.category;
      if (updates.contents !== undefined) dbUpdates.contents = updates.contents;
      if (updates.stock !== undefined) dbUpdates.stock = updates.stock;

      const { data, error } = await supabase
        .from('menu_items')
        .update(dbUpdates)
        .eq('id', itemId)
        .select()
        .single();

      if (error) {
        if (error.message?.toLowerCase().includes('commission')) {
          throw new Error('Kolom "commission" belum ada di tabel menu_items Supabase. Jalankan migration SQL terlebih dahulu.');
        }
        throw error;
      }
      const updated = mapMenuItemFromDb(data);
      setMenuItems(prev =>
        prev
          .map(item => (item.id === itemId ? updated : item))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const deleteMenuItem = async (itemId: string) => {
    try {
      setError(null);
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      setMenuItems(prev => prev.filter(item => item.id !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const updateStock = async (itemId: string, newStock: number) => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .update({ stock: newStock })
        .eq('id', itemId)
        .select()
        .single();

      if (error) throw error;
      const updated = mapMenuItemFromDb(data);
      setMenuItems(prev => prev.map(item => (item.id === itemId ? updated : item)));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  return {
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateStock,
    error,
  };
}
