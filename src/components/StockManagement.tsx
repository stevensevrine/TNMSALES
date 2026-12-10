import React, { useState } from 'react';
import { MenuItem } from '../types';
import { Package, Plus, Search, Edit2 } from 'lucide-react';
import { notifyMenuStockUpdate } from '../lib/discord';

interface StockManagementProps {
  menuItems: MenuItem[];
  onUpdateStock: (itemId: string, newStock: number) => void;
}

export const StockManagement: React.FC<StockManagementProps> = ({
  menuItems,
  onUpdateStock,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddStock, setShowAddStock] = useState<string | null>(null);
  const [stockAmount, setStockAmount] = useState('');
  const [stockNote, setStockNote] = useState('');

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddStock = async (item: MenuItem) => {
    const amount = parseInt(stockAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const oldStock = item.stock;
    const newStock = oldStock + amount;

    try {
      // Update stock in database
      await onUpdateStock(item.id, newStock);

      // Send Discord notification
      await notifyMenuStockUpdate(item, oldStock, newStock, stockNote);

      // Reset form
      setShowAddStock(null);
      setStockAmount('');
      setStockNote('');
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Failed to update stock. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gold-900 flex items-center gap-2">
          <Package className="w-6 h-6 text-gold-600" />
          Stock Management
        </h2>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900 placeholder-gray-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm p-6 border border-gold-200 hover:border-gold-300 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg text-gold-900">{item.name}</h3>
                <p className="text-sm text-gold-700 font-medium">{item.category}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${
                item.stock > 10 ? 'bg-gold-100 text-gold-700 border-gold-200' :
                item.stock > 5 ? 'bg-gold-50 text-gold-600 border-gold-300' :
                'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                Stock: {item.stock}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-600">{item.description}</p>
              <p className="text-sm text-gold-700">Contents: {item.contents.join(', ')}</p>
            </div>

            {showAddStock === item.id ? (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Add Stock Amount
                  </label>
                  <input
                    type="number"
                    value={stockAmount}
                    onChange={(e) => setStockAmount(e.target.value)}
                    className="w-full rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={stockNote}
                    onChange={(e) => setStockNote(e.target.value)}
                    className="w-full rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none"
                    placeholder="e.g., Restocking from supplier"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddStock(item)}
                    className="flex-1 bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                  >
                    Add Stock
                  </button>
                  <button
                    onClick={() => {
                      setShowAddStock(null);
                      setStockAmount('');
                      setStockNote('');
                    }}
                    className="flex-1 border border-gold-200 hover:border-gold-300 hover:bg-gold-50 text-gray-700 px-4 py-2 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddStock(item.id)}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add Stock
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};