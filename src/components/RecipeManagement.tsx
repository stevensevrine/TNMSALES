import React, { useState } from 'react';
import { Book, Plus, Search, Edit2, Trash2, X } from 'lucide-react';
import type { Recipe } from '../types';

interface RecipeManagementProps {
  recipes: Recipe[];
  onAddRecipe?: (recipe: Omit<Recipe, 'id'>) => Promise<Recipe>;
  onUpdateRecipe?: (recipeId: string, updates: Partial<Omit<Recipe, 'id'>>) => Promise<Recipe>;
  onDeleteRecipe?: (recipeId: string) => Promise<void>;
}

interface RecipeFormState {
  name: string;
  effect: string;
  ingredients: { name: string; quantity: string }[];
}

const EMPTY_FORM: RecipeFormState = {
  name: '',
  effect: '',
  ingredients: [{ name: '', quantity: '1' }],
};

export const RecipeManagement: React.FC<RecipeManagementProps> = ({
  recipes,
  onAddRecipe,
  onUpdateRecipe,
  onDeleteRecipe,
}) => {
  const editable = Boolean(onAddRecipe && onUpdateRecipe && onDeleteRecipe);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [deletingRecipe, setDeletingRecipe] = useState<Recipe | null>(null);
  const [formState, setFormState] = useState<RecipeFormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredRecipes = recipes.filter(recipe =>
    recipe.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setEditingRecipe(null);
    setFormState(EMPTY_FORM);
    setShowFormModal(true);
  };

  const openEditModal = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setFormState({
      name: recipe.name,
      effect: recipe.effect ?? '',
      ingredients: recipe.ingredients.map(ingredient => ({
        name: ingredient.name,
        quantity: ingredient.quantity.toString(),
      })),
    });
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setShowFormModal(false);
    setEditingRecipe(null);
    setFormState(EMPTY_FORM);
  };

  const updateIngredientRow = (index: number, patch: Partial<{ name: string; quantity: string }>) => {
    setFormState(prev => ({
      ...prev,
      ingredients: prev.ingredients.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formState.name.trim();
    if (!name) {
      alert('Nama resep wajib diisi.');
      return;
    }

    const ingredients = formState.ingredients
      .map(row => ({ name: row.name.trim(), quantity: parseFloat(row.quantity) }))
      .filter(row => row.name);

    if (!ingredients.length) {
      alert('Tambahkan minimal satu bahan.');
      return;
    }
    if (ingredients.some(row => isNaN(row.quantity) || row.quantity <= 0)) {
      alert('Jumlah bahan harus lebih dari 0.');
      return;
    }

    const payload: Omit<Recipe, 'id'> = {
      name,
      effect: formState.effect.trim(),
      ingredients,
    };

    try {
      setIsSubmitting(true);
      if (editingRecipe) {
        await onUpdateRecipe!(editingRecipe.id, payload);
      } else {
        await onAddRecipe!(payload);
      }
      setShowFormModal(false);
      setEditingRecipe(null);
      setFormState(EMPTY_FORM);
    } catch (error) {
      console.error('Error saving recipe:', error);
      alert(error instanceof Error ? error.message : 'Gagal menyimpan resep. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingRecipe || isSubmitting) return;
    try {
      setIsSubmitting(true);
      await onDeleteRecipe!(deletingRecipe.id);
      setDeletingRecipe(null);
    } catch (error) {
      console.error('Error deleting recipe:', error);
      alert(error instanceof Error ? error.message : 'Gagal menghapus resep. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-xl font-bold text-gold-900 flex items-center gap-2">
          <Book className="w-6 h-6 text-gold-600" />
          Recipe Book
        </h2>
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
          <div className="relative flex-grow sm:w-64">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900 placeholder-gray-400"
            />
          </div>
          {editable && (
            <button
              onClick={openAddModal}
              className="bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 whitespace-nowrap shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tambah Resep
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map((recipe) => (
          <div
            key={recipe.id}
            className="bg-white border border-gold-200 hover:border-gold-300 transition-colors rounded-xl p-4 shadow-sm flex flex-col justify-between"
          >
            <div>
              <h3 className="font-semibold text-lg text-gold-900 mb-2">{recipe.name}</h3>
              {recipe.effect && (
                <p className="text-sm text-gold-700 font-medium mb-3">{recipe.effect}</p>
              )}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Ingredients needed:</p>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {recipe.ingredients.map((ingredient, index) => (
                    <li key={index}>
                      {ingredient.quantity} {ingredient.name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {editable && (
              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => openEditModal(recipe)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-gold-100 hover:bg-gold-200 border border-gold-200 text-gold-800 font-medium px-3 py-2 rounded-lg transition-colors text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => setDeletingRecipe(recipe)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-medium px-3 py-2 rounded-lg transition-colors text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus
                </button>
              </div>
            )}
          </div>
        ))}

        {filteredRecipes.length === 0 && (
          <div className="col-span-full text-center py-10 text-gray-500">
            {recipes.length === 0
              ? editable
                ? 'Belum ada resep. Jalankan migration tabel "recipes" di Supabase.'
                : 'Belum ada resep yang tersedia.'
              : 'Tidak ada resep yang sesuai dengan pencarian.'}
          </div>
        )}
      </div>

      {editable && showFormModal && (
        <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-gold-900">
                {editingRecipe ? 'Edit Resep' : 'Tambah Resep Baru'}
              </h3>
              <button
                onClick={closeFormModal}
                className="p-1 text-gray-400 hover:text-gold-700 rounded-lg"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Resep
                </label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Contoh: Harley Package"
                  className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Efek (opsional)
                </label>
                <input
                  type="text"
                  value={formState.effect}
                  onChange={(e) => setFormState({ ...formState, effect: e.target.value })}
                  placeholder="Contoh: Reduces stress by 30%"
                  className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bahan
                </label>
                <div className="space-y-2">
                  {formState.ingredients.map((row, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateIngredientRow(index, { name: e.target.value })}
                        placeholder="Nama bahan"
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                      />
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={row.quantity}
                        onChange={(e) => updateIngredientRow(index, { quantity: e.target.value })}
                        placeholder="Qty"
                        className="w-20 px-2 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormState(prev => ({
                            ...prev,
                            ingredients: prev.ingredients.filter((_, i) => i !== index),
                          }))
                        }
                        className="p-2 text-gray-400 hover:text-rose-600 rounded-lg"
                        disabled={formState.ingredients.length === 1}
                        title="Hapus bahan"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormState(prev => ({
                      ...prev,
                      ingredients: [...prev.ingredients, { name: '', quantity: '1' }],
                    }))
                  }
                  className="mt-2 flex items-center gap-1 text-sm font-medium text-gold-700 hover:text-gold-900"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Bahan
                </button>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 border border-gold-200 rounded-lg text-gray-700 hover:bg-gold-50 transition-colors"
                  disabled={isSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold rounded-lg disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 transition-colors shadow-sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Menyimpan...'
                    : editingRecipe
                      ? 'Simpan Perubahan'
                      : 'Tambah Resep'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editable && deletingRecipe && (
        <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gold-900 mb-3">Konfirmasi Hapus Resep</h3>
            <p className="text-gray-600 text-sm mb-5">
              Apakah Anda yakin ingin menghapus resep <span className="font-semibold text-gold-900">{deletingRecipe.name}</span>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingRecipe(null)}
                className="px-4 py-2 border border-gold-200 rounded-lg hover:bg-gold-50 transition-colors"
                disabled={isSubmitting}
              >
                Batal
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 font-semibold rounded-lg hover:bg-rose-100 disabled:opacity-50 transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Menghapus...' : 'Hapus Resep'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
