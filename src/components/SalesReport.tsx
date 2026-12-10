import React, { useState } from 'react';
import { Employee, Sale } from '../types';
import { DollarSign, Calendar, Edit2, Trash2, Search, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

interface SalesReportProps {
  employees: Employee[];
  sales: Sale[];
  onUpdateSale: (sale: Sale) => void;
  onDeleteSale?: (saleId: string) => Promise<void>;
}

export const SalesReport: React.FC<SalesReportProps> = ({ 
  employees, 
  sales, 
  onUpdateSale,
  onDeleteSale 
}) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState<Sale | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filterSalesByMonth = (sales: Sale[]) => {
    return sales.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      const saleMonth = `${saleDate.getFullYear()}-${String(saleDate.getMonth() + 1).padStart(2, '0')}`;
      return saleMonth === selectedMonth;
    });
  };

  const filterSalesBySearch = (sales: Sale[]) => {
    if (!searchTerm) return sales;
    return sales.filter(sale => {
      const employee = employees.find(emp => emp.id === sale.employeeId);
      return employee?.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  };

  const formatDateTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDeleteSale = async (saleId: string) => {
    if (!onDeleteSale) return;
    
    try {
      setIsProcessing(true);
      await onDeleteSale(saleId);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting sale:', error);
      alert('Failed to delete sale. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateSale = async (updatedSale: Sale) => {
    try {
      setIsProcessing(true);
      await onUpdateSale(updatedSale);
      setShowEditModal(null);
    } catch (error) {
      console.error('Error updating sale:', error);
      alert('Failed to update sale. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const exportToExcel = () => {
    const filteredSales = filterSalesBySearch(filterSalesByMonth(sales));
    
    // Prepare data for Excel
    const excelData = filteredSales.map(sale => {
      const employee = employees.find(emp => emp.id === sale.employeeId);
      const items = sale.items.map(item => `${item.quantity}x ${item.menuItem.name}`).join('; ');
      
      return {
        'Employee': employee?.name || '',
        'Position': employee?.position || '',
        'Date & Time': new Date(sale.timestamp), // Pass as Date object for Excel formatting
        'Items': items,
        'Total': sale.total, // Pass as number for Excel formatting
        'Commission': sale.commission.employee, // Pass as number for Excel formatting
      };
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData, { dateNF: 'yyyy-mm-dd hh:mm' });

    // Set column widths
    const colWidths = [
      { wch: 20 }, // Employee
      { wch: 15 }, // Position
      { wch: 20 }, // Date & Time
      { wch: 40 }, // Items
      { wch: 15 }, // Total
      { wch: 15 }, // Commission
    ];
    ws['!cols'] = colWidths;

    // Format currency columns (E and F columns, 1-based index)
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let R = range.s.r + 1; R <= range.e.r; ++R) {
      const totalCell = XLSX.utils.encode_cell({ r: R, c: 4 }); // Column E
      const commissionCell = XLSX.utils.encode_cell({ r: R, c: 5 }); // Column F
      
      if (ws[totalCell]) ws[totalCell].z = '"Rp"#,##0';
      if (ws[commissionCell]) ws[commissionCell].z = '"Rp"#,##0';
    }

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');

    // Generate Excel file
    XLSX.writeFile(wb, `sales_report_${selectedMonth}.xlsx`);
  };

  const filteredSales = filterSalesBySearch(filterSalesByMonth(sales)).sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  
  const totalPages = Math.ceil(filteredSales.length / itemsPerPage);
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
          <button
            onClick={exportToExcel}
            className="px-4 py-2 bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold rounded-lg hover:bg-gold-400 flex items-center gap-2 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
        </div>

        {/* Sales Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gold-100">
            <thead className="bg-gold-100/70">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Position</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Items</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Commission</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gold-800 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gold-100">
              {paginatedSales.map(sale => {
                const employee = employees.find(emp => emp.id === sale.employeeId);
                return (
                  <tr key={sale.id} className="hover:bg-gold-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gold-900">{employee?.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{employee?.position}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(sale.timestamp)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gold-900">
                        {sale.items.map((item, idx) => (
                          <div key={idx}>{item.quantity}x {item.menuItem.name}</div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gold-900">
                        Rp {sale.total.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gold-900">
                        Rp {sale.commission.employee.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowEditModal(sale)}
                          className="p-1 hover:bg-gold-100 rounded-full text-gold-600 hover:text-gold-800 transition-colors"
                          title="Edit sale"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(sale.id)}
                          className="p-1 hover:bg-rose-100 rounded-full text-rose-600 hover:text-rose-800 transition-colors"
                          title="Delete sale"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredSales.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No sales found for the selected criteria.
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4 px-6 py-3 border-t border-gold-200">
            <div className="text-sm text-gray-500">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredSales.length)} of {filteredSales.length} entries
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
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center z-50">
          <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gold-900 mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this sale? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 border border-gold-200 rounded-lg hover:bg-gold-50 transition-colors"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteSale(showDeleteConfirm)}
                className="px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 font-medium rounded-lg hover:bg-rose-100 disabled:opacity-50 transition-colors"
                disabled={isProcessing}
              >
                {isProcessing ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Sale Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center z-50">
          <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gold-900 mb-4">Edit Sale</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={new Date(showEditModal.timestamp).toISOString().slice(0, 16)}
                  onChange={(e) => setShowEditModal({
                    ...showEditModal,
                    timestamp: new Date(e.target.value).toISOString()
                  })}
                  className="w-full rounded-lg border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total
                </label>
                <input
                  type="number"
                  value={showEditModal.total}
                  onChange={(e) => setShowEditModal({
                    ...showEditModal,
                    total: parseFloat(e.target.value)
                  })}
                  className="w-full rounded-lg border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Commission
                </label>
                <input
                  type="number"
                  value={showEditModal.commission.employee}
                  onChange={(e) => setShowEditModal({
                    ...showEditModal,
                    commission: {
                      ...showEditModal.commission,
                      employee: parseFloat(e.target.value)
                    }
                  })}
                  className="w-full rounded-lg border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowEditModal(null)}
                  className="px-4 py-2 border border-gold-200 rounded-lg hover:bg-gold-50 transition-colors"
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateSale(showEditModal)}
                  className="px-4 py-2 bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold rounded-lg hover:bg-gold-400 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 transition-colors shadow-sm"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};