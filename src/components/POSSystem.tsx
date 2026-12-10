import React, { useState, useEffect } from 'react';
import { MenuItem, Employee, Sale, Ingredient, IngredientTransaction, Recipe } from '../types';
import { Users, ShoppingCart, DollarSign, AlertCircle, CheckCircle2, Package, Book, Loader2 } from 'lucide-react';
import { InventoryManagement } from './InventoryManagement';
import { RecipeManagement } from './RecipeManagement';

interface POSSystemProps {
  employees: Employee[];
  menuItems: MenuItem[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  onSaleComplete: (sale: Sale) => void;
  onUpdateIngredient: (ingredient: Ingredient) => Promise<Ingredient>;
  onAddIngredient: (ingredient: Omit<Ingredient, 'id'>) => Promise<Ingredient>;
  onDeleteIngredient: (ingredientId: string) => Promise<void>;
  onAddTransaction: (transaction: Omit<IngredientTransaction, 'id'>) => Promise<void>;
}

export const POSSystem: React.FC<POSSystemProps> = ({
  employees,
  menuItems,
  ingredients,
  recipes,
  onSaleComplete,
  onUpdateIngredient,
  onAddIngredient,
  onDeleteIngredient,
  onAddTransaction,
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [cart, setCart] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [activeTab, setActiveTab] = useState<'pos' | 'inventory' | 'recipes'>('pos');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Only show active employees in the dropdown
  const activeEmployees = employees.filter(emp => emp.status === 'active');

  const addToCart = (menuItem: MenuItem) => {
    if (!selectedEmployee) {
      alert('Please select a server first');
      return;
    }
    
    // Add stock validation
    if (menuItem.stock <= 0) {
      alert('This item is out of stock');
      return;
    }

    const existingItem = cart.find(item => item.menuItem.id === menuItem.id);
    const currentQuantity = existingItem ? existingItem.quantity : 0;
    
    // Check if adding one more would exceed available stock
    if (currentQuantity + 1 > menuItem.stock) {
      alert('Not enough stock available');
      return;
    }

    if (existingItem) {
      setCart(cart.map(item =>
        item.menuItem.id === menuItem.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { menuItem, quantity: 1 }]);
    }
  };

  const removeFromCart = (menuItemId: string) => {
    setCart(cart.filter(item => item.menuItem.id !== menuItemId));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0);
  };

  const calculateCommission = () => {
    const totalCommission = cart.reduce(
      (total, item) => total + ((item.menuItem.commission ?? 500) * item.quantity),
      0
    );
    
    return { 
      employee: totalCommission,
      restaurant: 0
    };
  };

  const completeSale = async () => {
    if (!selectedEmployee) {
      alert('Please select a server first');
      return;
    }
    if (cart.length === 0 || isSubmitting) return;

    const total = calculateTotal();
    const commission = calculateCommission();

    const sale: Sale = {
      id: Date.now().toString(),
      items: [...cart],
      total,
      employeeId: selectedEmployee.id,
      timestamp: new Date().toISOString(),
      commission,
    };

    try {
      setIsSubmitting(true);
      await onSaleComplete(sale);
      setCart([]);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } catch (error) {
      alert('Failed to complete sale. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmployeeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Find exact match from active employees
    const matchedEmployee = activeEmployees.find(emp => 
      emp.name.toLowerCase() === value.toLowerCase() ||
      `${emp.name} - ${emp.position}`.toLowerCase() === value.toLowerCase()
    );

    setSelectedEmployee(matchedEmployee || null);
  };

  const filteredEmployees = activeEmployees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gold-50 font-jakarta">
      {/* Success Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-gold-300 text-gold-900 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-gold-600" />
          <span className="font-medium">Penjualan Berhasil Tercatat!</span>
        </div>
      )}

      <nav className="bg-white border-b border-gold-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between py-3 sm:py-0 sm:h-16">
            {/* Logo and Title */}
            <div className="flex-shrink-0 flex items-center justify-center sm:justify-start mb-3 sm:mb-0">
              <img 
                src="https://r2.fivemanage.com/L3J8u53Rm5fZCzc5pvmsv/ChatGPT_Image_Dec_9_2026_04_47_58_PM(1).png" 
                alt="Riders Pub" 
                className="h-8 w-auto"
              />
              <h1 className="text-xl font-bold text-gold-900 ml-3">T&M SALES DATA</h1>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-center sm:justify-end gap-2 sm:gap-4 overflow-x-auto pb-2 sm:pb-0">
              <button
                onClick={() => setActiveTab('pos')}
                className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm sm:text-base font-medium transition-colors ${
                  activeTab === 'pos'
                    ? 'bg-gold-300 text-gold-900 shadow-sm'
                    : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>POS</span>
              </button>
              <button
                onClick={() => setActiveTab('inventory')}
                className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm sm:text-base font-medium transition-colors ${
                  activeTab === 'inventory'
                    ? 'bg-gold-300 text-gold-900 shadow-sm'
                    : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Inventory</span>
              </button>
              <button
                onClick={() => setActiveTab('recipes')}
                className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm sm:text-base font-medium transition-colors ${
                  activeTab === 'recipes'
                    ? 'bg-gold-300 text-gold-900 shadow-sm'
                    : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                }`}
              >
                <Book className="w-4 h-4" />
                <span>Recipes</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeTab === 'pos' && (
          <div className="grid grid-cols-12 gap-4 lg:gap-6">
            {/* Server Selection */}
            <div className="col-span-12 bg-white rounded-xl border border-gold-200 shadow-sm p-4 lg:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 text-gold-800">
                  <Users className="w-6 h-6 text-gold-600" />
                  <span className="font-semibold">Pilih Pelayan:</span>
                </div>
                <div className="relative flex-grow max-w-md w-full">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={handleEmployeeSearch}
                    placeholder="Cari Nama Pelayan Disini..."
                    className="w-full px-4 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none transition-colors placeholder-gray-400 text-gold-900"
                  />
                  {searchTerm && filteredEmployees.length > 0 && !selectedEmployee && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gold-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredEmployees.map(emp => (
                        <button
                          key={emp.id}
                          onClick={() => {
                            setSelectedEmployee(emp);
                            setSearchTerm(`${emp.name} - ${emp.position}`);
                          }}
                          className="w-full px-4 py-2 text-left hover:bg-gold-100 focus:bg-gold-100 transition-colors"
                        >
                          <div className="font-medium text-gold-900">{emp.name}</div>
                          <div className="text-sm text-gold-600">{emp.position}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedEmployee && (
                  <div className="flex items-center gap-2 bg-gold-100 border border-gold-200 px-3 py-1.5 rounded-lg">
                    <span className="text-sm font-medium text-gold-800">
                      Selected: {selectedEmployee.name}
                    </span>
                    <button
                      onClick={() => {
                        setSelectedEmployee(null);
                        setSearchTerm('');
                      }}
                      className="text-gold-600 hover:text-gold-900 ml-2"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Menu Section */}
            <div className="col-span-12 lg:col-span-8">
              <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-4 lg:p-6">
                <h2 className="text-xl font-bold mb-6 text-gold-900">Menu</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                  {menuItems.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 lg:p-6 border border-gold-200 rounded-xl transition-all cursor-pointer bg-white relative ${
                        item.stock > 0 
                          ? 'hover:shadow-md hover:scale-[1.01] hover:border-gold-400 hover:bg-gold-50' 
                          : 'opacity-60 cursor-not-allowed'
                      }`}
                      onClick={() => item.stock > 0 && addToCart(item)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg text-gold-900">{item.name}</h3>
                        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${
                          item.stock > 10 ? 'bg-gold-100 text-gold-700 border-gold-200' :
                          item.stock > 5 ? 'bg-gold-50 text-gold-600 border-gold-300' :
                          item.stock > 0 ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          'bg-gray-100 text-gray-500 border-gray-200'
                        }`}>
                          Tersisa: {item.stock}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-2 text-sm lg:text-base">{item.description}</p>
                      <p className="text-xs lg:text-sm text-gold-700 mt-1">Isi Paket: {item.contents.join(', ')}</p>
                      <p className="font-bold text-gold-600 mt-4">Rp {item.price.toLocaleString()}</p>
                      
                      {item.stock === 0 && (
                        <div className="absolute inset-0 bg-white/80 rounded-xl flex items-center justify-center">
                          <span className="bg-gold-100 border border-gold-300 text-gold-800 px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm font-medium">
                            <AlertCircle className="w-4 h-4 text-gold-600" />
                            Stok Habis
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cart Section */}
            <div className="col-span-12 lg:col-span-4">
              <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-4 lg:p-6 lg:sticky lg:top-6">
                <div className="flex items-center gap-2 mb-6">
                  <ShoppingCart className="w-6 h-6 text-gold-600" />
                  <h2 className="text-xl font-bold text-gold-900">Pesanan Terkini</h2>
                </div>
                
                <div className="mb-6">
                  <div className="flex items-center gap-2 text-gold-700">
                    <Users className="w-4 h-4 text-gold-600" />
                    <p className="font-medium">Pelayan: {selectedEmployee?.name || 'Not selected'}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6 max-h-[calc(100vh-24rem)] overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.menuItem.id} className="flex justify-between items-center p-3 bg-gold-100/70 border border-gold-200 rounded-lg">
                      <div>
                        <p className="font-medium text-gold-900">{item.menuItem.name}</p>
                        <p className="text-sm text-gold-700">x{item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-gold-900">Rp {(item.menuItem.price * item.quantity).toLocaleString()}</p>
                        <button
                          onClick={() => removeFromCart(item.menuItem.id)}
                          className="text-gold-600 hover:text-rose-600 transition-colors p-1 font-bold"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}

                  {cart.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-50 text-gold-400" />
                      <p>Tidak Ada Item</p>
                    </div>
                  )}
                </div>

                <div className="border-t border-gold-200 pt-6">
                  <div className="flex justify-between items-center mb-6">
                    <p className="font-bold text-lg text-gold-900">Total:</p>
                    <p className="font-bold text-2xl text-gold-600">Rp {calculateTotal().toLocaleString()}</p>
                  </div>

                  <button
                    onClick={completeSale}
                    disabled={cart.length === 0 || !selectedEmployee || isSubmitting}
                    className="w-full bg-gold-300 text-gold-900 border border-gold-400/60 font-semibold py-3 rounded-lg hover:bg-gold-400 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <DollarSign className="w-5 h-5" />
                        Catat Penjualan
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <InventoryManagement
            ingredients={ingredients}
            onUpdateIngredient={onUpdateIngredient}
            onAddIngredient={onAddIngredient}
            onDeleteIngredient={onDeleteIngredient}
            onAddTransaction={onAddTransaction}
          />
        )}

        {activeTab === 'recipes' && (
          <RecipeManagement recipes={recipes} />
        )}
      </div>
    </div>
  );
};