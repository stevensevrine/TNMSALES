import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notifyInventoryTransaction } from '../lib/discord';
import type { Ingredient, IngredientTransaction } from '../types';

export function useIngredients() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setIngredients(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching ingredients:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateIngredient = async (ingredient: Ingredient) => {
    try {
      const { data, error } = await supabase
        .from('ingredients')
        .update({
          stock: ingredient.stock,
          minimum_stock: ingredient.minimumStock
        })
        .eq('id', ingredient.id)
        .select()
        .single();

      if (error) throw error;

      setIngredients(prev => 
        prev.map(ing => ing.id === ingredient.id ? { ...ing, stock: ingredient.stock } : ing)
      );
      
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error updating ingredient:', err);
      throw err;
    }
  };

  const addTransaction = async (transaction: Omit<IngredientTransaction, 'id'>) => {
    try {
      // First update the ingredient stock
      const { error: updateError } = await supabase
        .from('ingredients')
        .update({ 
          stock: transaction.type === 'in' 
            ? ingredients.find(i => i.id === transaction.ingredientId)!.stock + transaction.quantity
            : ingredients.find(i => i.id === transaction.ingredientId)!.stock - transaction.quantity
        })
        .eq('id', transaction.ingredientId);

      if (updateError) throw updateError;

      // Then record the transaction
      const { data: transactionData, error: transactionError } = await supabase
        .from('ingredient_transactions')
        .insert([{
          "ingredient_Id": transaction.ingredientId,
          quantity: transaction.quantity,
          type: transaction.type,
          source: transaction.source,
          usage: transaction.usage,
          price: transaction.price,
          timestamp: new Date().toISOString()
        }])
        .select()
        .single();

      if (transactionError) throw transactionError;

      // Update local state
      const updatedIngredient = ingredients.find(i => i.id === transaction.ingredientId)!;
      const newStock = transaction.type === 'in' 
        ? updatedIngredient.stock + transaction.quantity
        : updatedIngredient.stock - transaction.quantity;

      setIngredients(prev => 
        prev.map(ing => ing.id === transaction.ingredientId 
          ? { ...ing, stock: newStock }
          : ing
        )
      );

      // Send Discord notification
      try {
        await notifyInventoryTransaction(
          { ...transaction, id: transactionData.id },
          updatedIngredient.name,
          newStock
        );
      } catch (notificationError) {
        console.error('Failed to send notification:', notificationError);
        // Continue even if notification fails
      }

      return transactionData;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error adding transaction:', err);
      throw err;
    }
  };

  return { 
    ingredients, 
    updateIngredient, 
    addTransaction, 
    error, 
    loading,
    refetch: fetchIngredients 
  };
}