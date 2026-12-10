import React, { useState, useEffect } from 'react';
import { Employee, Sale } from '../types';
import { Calendar, DollarSign, Search, Loader2, Package } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface MonthlyPaymentsProps {
  employees: Employee[];
  sales: Sale[];
  onUpdateSale: (sale: Sale) => void;
}

const positionOrder = ['Owner', 'Manager', 'Supervisor', 'Crew', 'Training'];

export const MonthlyPayments: React.FC<MonthlyPaymentsProps> = ({
  employees,
  sales: initialSales,
  onUpdateSale,
}) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [monthlySales, setMonthlySales] = useState<Sale[]>(initialSales);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<'unpaid' | 'paid'>('unpaid');
  const itemsPerPage = 10;

  useEffect(() => {
    fetchMonthlySales();
  }, [selectedMonth]);

  const fetchMonthlySales = async () => {
    try {
      setLoading(true);
      const startDate = new Date(`${selectedMonth}-01`);
      const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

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
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (salesError) throw salesError;

      const transformedSales: Sale[] = salesData.map(sale => ({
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

      setMonthlySales(transformedSales);
    } catch (error) {
      console.error('Error fetching monthly sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthlyStats = (employeeId: string) => {
    const employeeSales = monthlySales.filter(sale => sale.employeeId === employeeId);

    const totalPackages = employeeSales.reduce((total, sale) => 
      total + sale.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0), 
    0);

    const totalCommission = employeeSales.reduce((total, sale) => 
      total + sale.commission.employee, 
    0);

    const isPaid = employeeSales.every(sale => sale.commissionPaid);

    return { totalPackages, totalCommission, isPaid };
  };

  const handlePaymentStatusUpdate = async (employeeId: string, paid: boolean) => {
    try {
      setLoading(true);
      const employeeSales = monthlySales.filter(sale => 
        sale.employeeId === employeeId &&
        sale.commissionPaid !== paid
      );

      for (const sale of employeeSales) {
        const { error } = await supabase
          .from('sales')
          .update({ commission_paid: paid })
          .eq('id', sale.id);

        if (error) throw error;

        await onUpdateSale({ ...sale, commissionPaid: paid });
      }

      await fetchMonthlySales();
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update payment status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sortAndFilterEmployees = () => {
    return employees
      .filter(emp => {
        const stats = calculateMonthlyStats(emp.id);
        const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === 'paid' ? stats.isPaid : !stats.isPaid;
        return matchesSearch && matchesTab && stats.totalCommission > 0;
      })
      .sort((a, b) => {
        // First sort by position according to positionOrder
        const posA = positionOrder.indexOf(a.position);
        const posB = positionOrder.indexOf(b.position);
        if (posA !== posB) return posA - posB;

        // Then sort by total commission for the month
        const statsA = calculateMonthlyStats(a.id);
        const statsB = calculateMonthlyStats(b.id);
        if (statsB.totalCommission !== statsA.totalCommission) {
          return statsB.totalCommission - statsA.totalCommission;
        }

        // Finally sort by total packages sold
        if (statsB.totalPackages !== statsA.totalPackages) {
          return statsB.totalPackages - statsA.totalPackages;
        }

        // If all else is equal, sort by name
        return a.name.localeCompare(b.name);
      });
  };

  const sortedEmployees = sortAndFilterEmployees();
  const paginatedEmployees = sortedEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(sortedEmployees.length / itemsPerPage);

  // Calculate total stats for the month
  const totalMonthlyStats = monthlySales.reduce((acc, sale) => {
    const packageCount = sale.items.reduce((total, item) => total + item.quantity, 0);
    return {
      totalSales: acc.totalSales + sale.total,
      totalPackages: acc.totalPackages + packageCount,
      totalCommission: acc.totalCommission + sale.commission.employee
    };
  }, { totalSales: 0, totalPackages: 0, totalCommission: 0 });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
        {/* Filters and Export */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-grow sm:max-w-xs">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
              <input
                type="text"
                placeholder="Search employee name..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
              />
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gold-600" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
              />
            </div>
          </div>
        </div>

        {/* Monthly Summary */}
        <div className="mb-8 p-6 bg-gold-50 rounded-xl border border-gold-200">
          <h3 className="text-lg font-semibold text-gold-900 mb-4">
            Monthly Summary - {new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gold-200 shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <DollarSign className="w-5 h-5 text-gold-600" />
                <span className="text-sm">Total Sales</span>
              </div>
              <p className="text-2xl font-bold text-gold-900">Rp {totalMonthlyStats.totalSales.toLocaleString()}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gold-200 shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Package className="w-5 h-5 text-gold-600" />
                <span className="text-sm">Total Packages</span>
              </div>
              <p className="text-2xl font-bold text-gold-900">{totalMonthlyStats.totalPackages}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gold-200 shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <DollarSign className="w-5 h-5 text-gold-600" />
                <span className="text-sm">Total Commission</span>
              </div>
              <p className="text-2xl font-bold text-gold-600">Rp {totalMonthlyStats.totalCommission.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gold-200">
          <button
            onClick={() => {
              setActiveTab('unpaid');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors ${
              activeTab === 'unpaid'
                ? 'text-gold-800 border-b-2 border-gold-400'
                : 'text-gray-500 hover:text-gold-700'
            }`}
          >
            Unpaid Commission
          </button>
          <button
            onClick={() => {
              setActiveTab('paid');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors ${
              activeTab === 'paid'
                ? 'text-gold-800 border-b-2 border-gold-400'
                : 'text-gray-500 hover:text-gold-700'
            }`}
          >
            Paid Commission
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-gold-600" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gold-100">
                <thead className="bg-gold-100/70">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">
                      Position
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">
                      Total Packages Sold
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">
                      Monthly Commission
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gold-100">
                  {paginatedEmployees.map((employee) => {
                    const { totalPackages, totalCommission, isPaid } = calculateMonthlyStats(employee.id);

                    return (
                      <tr key={employee.id} className="hover:bg-gold-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gold-900">
                          {employee.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2.5 py-0.5 text-xs font-medium bg-gold-100 border border-gold-200 text-gold-700 rounded-full">
                            {employee.position}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gold-900">
                          {totalPackages}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gold-900">
                          Rp {totalCommission.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {totalCommission > 0 && (
                            <button
                              onClick={() => handlePaymentStatusUpdate(employee.id, !isPaid)}
                              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                                isPaid 
                                  ? 'bg-gold-100 border border-gold-200 text-gold-700 hover:bg-gold-200'
                                  : 'bg-gold-300 border border-gold-400/60 text-gold-900 hover:bg-gold-400 shadow-sm'
                              }`}
                              disabled={loading}
                            >
                              {isPaid ? 'Paid Commission' : 'Pay Commission'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {sortedEmployees.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No {activeTab} commission data found.
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-4 px-6 py-3 border-t border-gold-200">
                <div className="text-sm text-gray-500">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedEmployees.length)} of {sortedEmployees.length} entries
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gold-200 rounded text-sm hover:bg-gold-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gold-200 rounded text-sm hover:bg-gold-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};