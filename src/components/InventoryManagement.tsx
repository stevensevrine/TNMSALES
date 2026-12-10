import React, { useState } from 'react';
import { Ingredient, IngredientTransaction } from '../types';
import { Package, TrendingDown, TrendingUp, Search, AlertCircle, Plus, Edit2, Trash2, X } from 'lucide-react';

interface InventoryManagementProps {
  ingredients: Ingredient[];
  onUpdateIngredient: (ingredient: Ingredient) => Promise<Ingredient>;
  onAddIngredient: (ingredient: Omit<Ingredient, 'id'>) => Promise<Ingredient>;
  onDeleteIngredient: (ingredientId: string) => Promise<void>;
  onAddTransaction: (transaction: Omit<IngredientTransaction, 'id'>) => Promise<void>;
}

interface IngredientFormState {
  name: string;
  unit: Ingredient['unit'];
  stock: string;
  minimumStock: string;
  category: Ingredient['category'];
}

const EMPTY_INGREDIENT_FORM: IngredientFormState = {
  name: '',
  unit: 'pcs',
  stock: '0',
  minimumStock: '0',
  category: 'other',
};

const UNITS: Ingredient['unit'][] = ['pcs', 'package'];
const CATEGORIES: Ingredient['category'][] = ['vegetable', 'fruit', 'protein', 'beverage', 'other'];

export const InventoryManagement: React.FC<InventoryManagementProps> = ({
  ingredients,
  onUpdateIngredient,
  onAddIngredient,
  onDeleteIngredient,
  onAddTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showTransactionModal, setShowTransactionModal] = useState<{
    ingredientId: string;
    type: 'in' | 'out';
  } | null>(null);
  const [transactionForm, setTransactionForm] = useState({
    quantity: '',
    source: '',
    usage: '',
    price: '',
  });
  const [showIngredientModal, setShowIngredientModal] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [deletingIngredient, setDeletingIngredient] = useState<Ingredient | null>(null);
  const [ingredientForm, setIngredientForm] = useState<IngredientFormState>(EMPTY_INGREDIENT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredIngredients = ingredients.filter(ing =>
    ing.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTransaction = async (ingredient: Ingredient) => {
    if (!showTransactionModal) return;

    const quantity = parseFloat(transactionForm.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    if (showTransactionModal.type === 'out' && quantity > ingredient.stock) {
      alert('Not enough stock available');
      return;
    }

    try {
      setIsSubmitting(true);

      const transaction = {
        ingredientId: ingredient.id,
        quantity,
        type: showTransactionModal.type,
        source: showTransactionModal.type === 'in' ? transactionForm.source : undefined,
        usage: showTransactionModal.type === 'out' ? transactionForm.usage : undefined,
        price: showTransactionModal.type === 'in' ? parseFloat(transactionForm.price) || undefined : undefined,
        timestamp: new Date().toISOString(),
      };

      // Update the ingredient stock first
      const newStock = showTransactionModal.type === 'in' 
        ? ingredient.stock + quantity 
        : ingredient.stock - quantity;

      // Update the ingredient locally first
      const updatedIngredient = {
        ...ingredient,
        stock: newStock
      };
      
      // Call the update functions
      await onUpdateIngredient(updatedIngredient);
      await onAddTransaction(transaction);

      // Reset form and close modal
      setShowTransactionModal(null);
      setTransactionForm({ quantity: '', source: '', usage: '', price: '' });
    } catch (error) {
      console.error('Error processing transaction:', error);
      alert('Failed to process transaction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openAddModal = () => {
    setEditingIngredient(null);
    setIngredientForm(EMPTY_INGREDIENT_FORM);
    setShowIngredientModal(true);
  };

  const openEditModal = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
    setIngredientForm({
      name: ingredient.name,
      unit: ingredient.unit,
      stock: ingredient.stock.toString(),
      minimumStock: (ingredient.minimumStock ?? 0).toString(),
      category: ingredient.category,
    });
    setShowIngredientModal(true);
  };

  const closeIngredientModal = () => {
    if (isSubmitting) return;
    setShowIngredientModal(false);
    setEditingIngredient(null);
    setIngredientForm(EMPTY_INGREDIENT_FORM);
  };

  const handleIngredientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = ingredientForm.name.trim();
    const stock = parseFloat(ingredientForm.stock || '0');
    const minimumStock = parseFloat(ingredientForm.minimumStock || '0');

    if (!name) {
      alert('Ingredient name is required.');
      return;
    }
    if (isNaN(stock) || stock < 0) {
      alert('Please enter a valid stock.');
      return;
    }
    if (isNaN(minimumStock) || minimumStock < 0) {
      alert('Please enter a valid minimum stock.');
      return;
    }

    const payload = {
      name,
      unit: ingredientForm.unit,
      stock,
      minimumStock,
      category: ingredientForm.category,
    };

    try {
      setIsSubmitting(true);
      if (editingIngredient) {
        await onUpdateIngredient({ ...payload, id: editingIngredient.id });
      } else {
        await onAddIngredient(payload);
      }
      setShowIngredientModal(false);
      setEditingIngredient(null);
      setIngredientForm(EMPTY_INGREDIENT_FORM);
    } catch (error) {
      console.error('Error saving ingredient:', error);
      alert(error instanceof Error ? error.message : 'Failed to save ingredient. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingIngredient || isSubmitting) return;
    try {
      setIsSubmitting(true);
      await onDeleteIngredient(deletingIngredient.id);
      setDeletingIngredient(null);
    } catch (error) {
      console.error('Error deleting ingredient:', error);
      alert(error instanceof Error ? error.message : 'Failed to delete ingredient. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h2 className="text-xl font-bold text-gold-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-gold-600" />
            Inventory Management
          </h2>
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
            <div className="relative flex-grow sm:w-64">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
              <input
                type="text"
                placeholder="Search ingredients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900 placeholder-gray-400"
              />
            </div>
            <button
              onClick={openAddModal}
              className="bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 whitespace-nowrap shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tambah Bahan
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIngredients.map((ingredient) => (
            <div key={ingredient.id} className="bg-white border border-gold-200 hover:border-gold-300 transition-colors rounded-xl p-4 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg text-gold-900">{ingredient.name}</h3>
                  <p className="text-sm text-gray-500 capitalize">{ingredient.category}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                  ingredient.stock > ingredient.minimumStock
                    ? 'bg-gold-100 text-gold-700 border-gold-200'
                    : ingredient.stock > 0
                    ? 'bg-gold-50 text-gold-600 border-gold-300'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {ingredient.stock} {ingredient.unit}
                </span>
              </div>

              {ingredient.stock <= ingredient.minimumStock && (
                <div className="flex items-center gap-2 text-gold-700 text-sm mb-4">
                  <AlertCircle className="w-4 h-4 text-gold-600" />
                  Low stock alert
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShowTransactionModal({ ingredientId: ingredient.id, type: 'in' })}
                  className="flex items-center justify-center gap-1 bg-gold-100 text-gold-800 border border-gold-200 px-3 py-2 rounded-lg hover:bg-gold-200 transition-colors font-medium"
                >
                  <TrendingUp className="w-4 h-4 text-gold-600" />
                  Stock In
                </button>
                <button
                  onClick={() => setShowTransactionModal({ ingredientId: ingredient.id, type: 'out' })}
                  className="flex items-center justify-center gap-1 bg-white text-gold-700 border border-gold-200 px-3 py-2 rounded-lg hover:bg-gold-50 transition-colors font-medium"
                >
                  <TrendingDown className="w-4 h-4 text-gold-600" />
                  Stock Out
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={() => openEditModal(ingredient)}
                  className="flex items-center justify-center gap-1 bg-gold-100 hover:bg-gold-200 border border-gold-200 text-gold-800 font-medium px-3 py-2 rounded-lg transition-colors text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => setDeletingIngredient(ingredient)}
                  className="flex items-center justify-center gap-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-medium px-3 py-2 rounded-lg transition-colors text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Transaction Modal */}
        {showTransactionModal && (
          <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-gold-900 mb-4">
                {showTransactionModal.type === 'in' ? 'Stock In' : 'Stock Out'} Transaction
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <div className="mt-1 flex rounded-md shadow-sm">
                    <input
                      type="number"
                      value={transactionForm.quantity}
                      onChange={(e) => setTransactionForm({ ...transactionForm, quantity: e.target.value })}
                      className="flex-1 rounded-md border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                      min="0"
                      step="0.1"
                      required
                    />
                    <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gold-200 bg-gold-100 text-gold-700 sm:text-sm">
                      {ingredients.find(i => i.id === showTransactionModal.ingredientId)?.unit}
                    </span>
                  </div>
                </div>

                {showTransactionModal.type === 'in' ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Source</label>
                      <input
                        type="text"
                        value={transactionForm.source}
                        onChange={(e) => setTransactionForm({ ...transactionForm, source: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                        placeholder="Supplier name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Price (Rp)</label>
                      <input
                        type="number"
                        value={transactionForm.price}
                        onChange={(e) => setTransactionForm({ ...transactionForm, price: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                        min="0"
                        required
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Usage</label>
                    <input
                      type="text"
                      value={transactionForm.usage}
                      onChange={(e) => setTransactionForm({ ...transactionForm, usage: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                      placeholder="Usage purpose"
                      required
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setShowTransactionModal(null);
                      setTransactionForm({ quantity: '', source: '', usage: '', price: '' });
                    }}
                    className="px-4 py-2 border border-gold-200 rounded-md text-gray-700 hover:bg-gold-50 transition-colors"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleTransaction(
                      ingredients.find(i => i.id === showTransactionModal.ingredientId)!
                    )}
                    className="px-4 py-2 bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold rounded-md hover:bg-gold-400 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 transition-colors shadow-sm"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Processing...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add / Edit Ingredient Modal */}
        {showIngredientModal && (
          <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-lg font-bold text-gold-900">
                  {editingIngredient ? 'Edit Bahan' : 'Tambah Bahan Baru'}
                </h3>
                <button
                  onClick={closeIngredientModal}
                  className="p-1 text-gray-400 hover:text-gold-700 rounded-lg"
                  disabled={isSubmitting}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleIngredientSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Bahan
                  </label>
                  <input
                    type="text"
                    value={ingredientForm.name}
                    onChange={(e) => setIngredientForm({ ...ingredientForm, name: e.target.value })}
                    placeholder="Contoh: Watermelon"
                    className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Satuan
                    </label>
                    <select
                      value={ingredientForm.unit}
                      onChange={(e) => setIngredientForm({ ...ingredientForm, unit: e.target.value as Ingredient['unit'] })}
                      className="w-full px-3 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                    >
                      {UNITS.map(unit => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Kategori
                    </label>
                    <select
                      value={ingredientForm.category}
                      onChange={(e) => setIngredientForm({ ...ingredientForm, category: e.target.value as Ingredient['category'] })}
                      className="w-full px-3 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900 capitalize"
                    >
                      {CATEGORIES.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stok
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={ingredientForm.stock}
                      onChange={(e) => setIngredientForm({ ...ingredientForm, stock: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stok Minimum
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={ingredientForm.minimumStock}
                      onChange={(e) => setIngredientForm({ ...ingredientForm, minimumStock: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeIngredientModal}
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
                      : editingIngredient
                        ? 'Simpan Perubahan'
                        : 'Tambah Bahan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Ingredient Confirmation */}
        {deletingIngredient && (
          <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 max-w-md w-full">
              <h3 className="text-lg font-bold text-gold-900 mb-3">Konfirmasi Hapus Bahan</h3>
              <p className="text-gray-600 text-sm mb-2">
                Apakah Anda yakin ingin menghapus bahan <span className="font-semibold text-gold-900">{deletingIngredient.name}</span>?
              </p>
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3 mb-5">
                Catatan: Menghapus bahan ini juga akan menghapus riwayat transaksinya secara permanen.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeletingIngredient(null)}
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
                  {isSubmitting ? 'Menghapus...' : 'Hapus Bahan'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};