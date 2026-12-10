import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Recipe, RecipeIngredient } from '../types';

interface RecipeRow {
  id: string;
  name: string;
  effect: string | null;
  ingredients: RecipeIngredient[] | null;
}

const mapRecipeFromDb = (row: RecipeRow): Recipe => ({
  id: row.id,
  name: row.name,
  effect: row.effect ?? '',
  ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
});

const missingTableMessage =
  'Tabel "recipes" belum ada di Supabase. Jalankan migration SQL terlebih dahulu.';

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .order('name');

      if (error) throw error;
      setRecipes((data || []).map(mapRecipeFromDb));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching recipes:', err);
    } finally {
      setLoading(false);
    }
  };

  const addRecipe = async (recipe: Omit<Recipe, 'id'>) => {
    try {
      setError(null);
      const { data, error } = await supabase
        .from('recipes')
        .insert([{
          name: recipe.name,
          effect: recipe.effect,
          ingredients: recipe.ingredients,
        }])
        .select()
        .single();

      if (error) throw error;
      const created = mapRecipeFromDb(data);
      setRecipes(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      return created;
    } catch (err) {
      const message = err instanceof Error && err.message.includes('recipes')
        ? missingTableMessage
        : err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      throw new Error(message);
    }
  };

  const updateRecipe = async (recipeId: string, updates: Partial<Omit<Recipe, 'id'>>) => {
    try {
      setError(null);
      const dbUpdates: Record<string, unknown> = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.effect !== undefined) dbUpdates.effect = updates.effect;
      if (updates.ingredients !== undefined) dbUpdates.ingredients = updates.ingredients;

      const { data, error } = await supabase
        .from('recipes')
        .update(dbUpdates)
        .eq('id', recipeId)
        .select()
        .single();

      if (error) throw error;
      const updated = mapRecipeFromDb(data);
      setRecipes(prev =>
        prev
          .map(recipe => (recipe.id === recipeId ? updated : recipe))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      return updated;
    } catch (err) {
      const message = err instanceof Error && err.message.includes('recipes')
        ? missingTableMessage
        : err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      throw new Error(message);
    }
  };

  const deleteRecipe = async (recipeId: string) => {
    try {
      setError(null);
      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', recipeId);

      if (error) throw error;
      setRecipes(prev => prev.filter(recipe => recipe.id !== recipeId));
    } catch (err) {
      const message = err instanceof Error && err.message.includes('recipes')
        ? missingTableMessage
        : err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      throw new Error(message);
    }
  };

  return {
    recipes,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    error,
    loading,
    refetch: fetchRecipes,
  };
}
