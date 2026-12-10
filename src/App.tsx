import React, { useState } from 'react';
import { POSSystem } from './components/POSSystem';
import { EmployeeManagement } from './components/EmployeeManagement';
import { LoginPage } from './components/LoginPage';
import { RequestForm } from './components/RequestForm';
import { EmployeeRequests } from './components/EmployeeRequests';
import { SalesReport } from './components/SalesReport';
import { MonthlyPayments } from './components/MonthlyPayments';
import { StockManagement } from './components/StockManagement';
import { MenuManagement } from './components/MenuManagement';
import { RecipeManagement } from './components/RecipeManagement';
import { LayoutDashboard, Users, LogOut, FileText, DollarSign, Wallet, Package, UtensilsCrossed, Book } from 'lucide-react';
import { useEmployees, useMenuItems, useSales, useEmployeeRequests, useIngredients, useRecipes } from './hooks/index';
import type { Sale } from './types';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<'employees' | 'requests' | 'sales' | 'payments' | 'menu' | 'recipes' | 'stock'>('employees');

  const { 
    employees, 
    addEmployee, 
    updateEmployee 
  } = useEmployees();

  const { 
    menuItems, 
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateStock 
  } = useMenuItems();

  const { 
    sales, 
    addSale, 
    updateSale,
    deleteSale 
  } = useSales();

  const { 
    requests, 
    addRequest, 
    updateRequest 
  } = useEmployeeRequests();

  const { 
    ingredients, 
    updateIngredient, 
    addIngredient,
    deleteIngredient,
    addTransaction 
  } = useIngredients();

  const {
    recipes,
    addRecipe,
    updateRecipe,
    deleteRecipe
  } = useRecipes();

  const handleAdminLogin = () => {
    setIsAdmin(true);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setActiveAdminTab('employees');
  };

  const handleSaleComplete = async (sale: Omit<Sale, 'id'>) => {
    try {
      await addSale(sale);
      
      // Update menu item stock levels
      for (const item of sale.items) {
        const menuItem = menuItems.find(i => i.id === item.menuItem.id);
        if (menuItem) {
          await updateStock(menuItem.id, menuItem.stock - item.quantity);
        }
      }

      // Update employee sales count and commission
      const employee = employees.find(emp => emp.id === sale.employeeId);
      if (employee) {
        await updateEmployee(employee.id, {
          salesCount: employee.salesCount + 1,
          totalCommission: employee.totalCommission + sale.commission.employee,
        });
      }
    } catch (error) {
      console.error('Error completing sale:', error);
      alert('Failed to complete sale. Please try again.');
    }
  };

  const handleRequestSubmit = async (request: Omit<EmployeeRequest, 'id'>) => {
    try {
      await addRequest(request);
      setShowRequestForm(false);
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request. Please try again.');
    }
  };

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-gold-50 font-jakarta">
        <nav className="bg-white border-b border-gold-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-bold text-gold-900">Admin Dashboard</h1>
                <div className="ml-10 flex gap-2">
                  <button
                    onClick={() => setActiveAdminTab('employees')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'employees'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    Employees
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('requests')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'requests'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Requests
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('sales')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'sales'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    Sales
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('payments')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'payments'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <Wallet className="w-4 h-4" />
                    Payments
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('menu')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'menu'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <UtensilsCrossed className="w-4 h-4" />
                    Menu
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('recipes')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'recipes'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <Book className="w-4 h-4" />
                    Recipes
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('stock')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                      activeAdminTab === 'stock'
                        ? 'bg-gold-300 text-gold-900 shadow-sm'
                        : 'text-gray-600 hover:bg-gold-100 hover:text-gold-800'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Stock
                  </button>
                </div>
              </div>
              <div className="flex items-center">
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-4 py-2 border border-gold-300 rounded-lg text-sm font-semibold text-gold-900 bg-gold-200 hover:bg-gold-300 transition-colors shadow-sm"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Back to POS
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {activeAdminTab === 'employees' && (
            <EmployeeManagement
              employees={employees}
              onAddEmployee={addEmployee}
              onUpdateEmployee={updateEmployee}
            />
          )}

          {activeAdminTab === 'requests' && (
            <EmployeeRequests
              requests={requests}
              onUpdateRequest={updateRequest}
              currentEmployee={employees[0]}
            />
          )}

          {activeAdminTab === 'sales' && (
            <SalesReport
              employees={employees}
              sales={sales}
              onUpdateSale={updateSale}
              onDeleteSale={deleteSale}
            />
          )}

          {activeAdminTab === 'payments' && (
            <MonthlyPayments
              employees={employees}
              sales={sales}
              onUpdateSale={updateSale}
            />
          )}

          {activeAdminTab === 'menu' && (
            <MenuManagement
              menuItems={menuItems}
              onAddMenuItem={addMenuItem}
              onUpdateMenuItem={updateMenuItem}
              onDeleteMenuItem={deleteMenuItem}
            />
          )}

          {activeAdminTab === 'recipes' && (
            <RecipeManagement
              recipes={recipes}
              onAddRecipe={addRecipe}
              onUpdateRecipe={updateRecipe}
              onDeleteRecipe={deleteRecipe}
            />
          )}

          {activeAdminTab === 'stock' && (
            <StockManagement
              menuItems={menuItems}
              onUpdateStock={updateStock}
            />
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="font-jakarta bg-gold-50">
      <div className="flex min-h-screen">
        <div className="flex-1">
          <POSSystem 
            employees={employees} 
            onSaleComplete={handleSaleComplete}
            menuItems={menuItems}
            ingredients={ingredients}
            recipes={recipes}
            onUpdateIngredient={updateIngredient}
            onAddIngredient={addIngredient}
            onDeleteIngredient={deleteIngredient}
            onAddTransaction={addTransaction}
          />
        </div>
        <div className="w-16 bg-white border-l border-gold-200 flex flex-col items-center py-4 gap-4 shadow-sm">
          <button
            onClick={() => setShowLoginModal(true)}
            className="p-3 hover:bg-gold-100 rounded-xl transition-colors text-gold-600 hover:text-gold-800"
            title="Admin Login"
          >
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button
            onClick={() => setShowRequestForm(true)}
            className="p-3 hover:bg-gold-100 rounded-xl transition-colors text-gold-600 hover:text-gold-800"
            title="New Request"
          >
            <FileText className="w-6 h-6" />
          </button>
        </div>
      </div>

      {showLoginModal && (
        <LoginPage onAdminLogin={handleAdminLogin} onClose={() => setShowLoginModal(false)} />
      )}

      {showRequestForm && (
        <RequestForm
          onSubmit={handleRequestSubmit}
          onClose={() => setShowRequestForm(false)}
        />
      )}
    </div>
  );
}

export default App;