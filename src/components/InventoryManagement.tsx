import React, { useState } from 'react';
import { Ingredient, IngredientTransaction } from '../types';
import { Package, TrendingDown, TrendingUp, Search, AlertCircle } from 'lucide-react';

interface InventoryManagementProps {
  ingredients: Ingredient[];
  onUpdateIngredient: (ingredient: Ingredient) => void;
  onAddTransaction: (transaction: Omit<IngredientTransaction, 'id'>) => Promise<void>;
}

export const InventoryManagement: React.FC<InventoryManagementProps> = ({
  ingredients,
  onUpdateIngredient,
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

  return (
    <div className="p-4">
      <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gold-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-gold-600" />
            Inventory Management
          </h2>
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
            <input
              type="text"
              placeholder="Search ingredients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
            />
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
      </div>
    </div>
  );
};