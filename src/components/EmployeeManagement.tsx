import React, { useState } from 'react';
import { Employee, Position } from '../types';
import { UserPlus, Users, Search, Edit2 } from 'lucide-react';

interface EmployeeManagementProps {
  employees: Employee[];
  onAddEmployee: (employee: Omit<Employee, 'id' | 'salesCount' | 'totalCommission'>) => void;
  onUpdateEmployee: (id: string, updates: Partial<Employee>) => void;
}

const positionOrder: Position[] = ['Owner', 'Manager', 'Supervisor', 'Crew', 'Training'];

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({
  employees,
  onAddEmployee,
  onUpdateEmployee,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'inactive'>('active');
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    position: 'Training' as Position,
    hireDate: new Date().toISOString().split('T')[0],
  });
  const [editEmployee, setEditEmployee] = useState<Partial<Employee>>({});

  const positions: Position[] = ['Training', 'Crew', 'Supervisor', 'Manager', 'Owner'];

  const calculateWorkDuration = (hireDate: string) => {
    const hire = new Date(hireDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - hire.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const days = diffDays % 30;

    return {
      years,
      months,
      days,
      text: `${years > 0 ? `${years}y ` : ''}${months > 0 ? `${months}m ` : ''}${days}d`,
    };
  };

  const sortEmployees = (employees: Employee[]) => {
    return [...employees].sort((a, b) => {
      // First sort by position according to positionOrder
      const posA = positionOrder.indexOf(a.position);
      const posB = positionOrder.indexOf(b.position);
      if (posA !== posB) return posA - posB;
      
      // Then sort by name
      return a.name.localeCompare(b.name);
    });
  };

  const filterEmployees = (employees: Employee[]) => {
    const filtered = employees.filter(emp => {
      const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase());
      const isActive = emp.status === 'active';
      return matchesSearch && (
        (activeTab === 'active' && isActive) ||
        (activeTab === 'inactive' && !isActive)
      );
    });
    return sortEmployees(filtered);
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.name || !newEmployee.position || !newEmployee.hireDate) {
      alert('Please fill in all required fields');
      return;
    }

    onAddEmployee({
      name: newEmployee.name,
      position: newEmployee.position,
      hireDate: new Date(newEmployee.hireDate).toISOString(),
      status: 'active',
    });
    setShowAddForm(false);
    setNewEmployee({ name: '', position: 'Training', hireDate: new Date().toISOString().split('T')[0] });
  };

  const handleEditEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditForm || !editEmployee.name || !editEmployee.position) {
      alert('Please fill in all required fields');
      return;
    }

    onUpdateEmployee(showEditForm, {
      name: editEmployee.name,
      position: editEmployee.position,
      hireDate: editEmployee.hireDate,
      status: editEmployee.status,
    });
    setShowEditForm(null);
    setEditEmployee({});
  };

  const startEdit = (employee: Employee) => {
    setEditEmployee({
      name: employee.name,
      position: employee.position,
      hireDate: new Date(employee.hireDate).toISOString().split('T')[0],
      status: employee.status,
    });
    setShowEditForm(employee.id);
  };

  const filteredEmployees = filterEmployees(employees);

  return (
    <div className="p-4">
      <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h2 className="text-xl font-bold text-gold-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-gold-600" />
            Employee Management
          </h2>
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4">
            <div className="relative flex-grow sm:max-w-xs">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
              />
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg hover:bg-gold-400 flex items-center justify-center gap-2 whitespace-nowrap shadow-sm transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add Employee
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gold-200">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 font-medium text-sm transition-colors ${
              activeTab === 'active'
                ? 'text-gold-800 border-b-2 border-gold-400'
                : 'text-gray-500 hover:text-gold-700'
            }`}
          >
            Active Employees
          </button>
          <button
            onClick={() => setActiveTab('inactive')}
            className={`px-4 py-2 font-medium text-sm transition-colors ${
              activeTab === 'inactive'
                ? 'text-gold-800 border-b-2 border-gold-400'
                : 'text-gray-500 hover:text-gold-700'
            }`}
          >
            Inactive Employees
          </button>
        </div>

        {/* Employee List */}
        <div className="divide-y divide-gold-100">
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="py-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div>
                      <h3 className="font-semibold text-lg text-gold-900">{employee.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-500">{employee.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          employee.status === 'active' ? 'bg-gold-100 text-gold-700 border-gold-200' :
                          employee.status === 'on-leave' ? 'bg-gold-50 text-gold-600 border-gold-300' :
                          'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {employee.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <span className="text-sm text-gray-500">Position</span>
                      <p className="font-medium text-gold-900">{employee.position}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Work Duration</span>
                      <p className="font-medium text-gold-900">{calculateWorkDuration(employee.hireDate).text}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => startEdit(employee)}
                  className="p-2 hover:bg-gold-100 rounded-full transition-colors"
                  title="Edit employee"
                >
                  <Edit2 className="w-4 h-4 text-gold-600" />
                </button>
              </div>
            </div>
          ))}

          {filteredEmployees.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No employees found matching your search.
            </div>
          )}
        </div>

        {/* Add Employee Form */}
        {showAddForm && (
          <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-gold-900 mb-4">Add New Employee</h3>
              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Position</label>
                  <select
                    value={newEmployee.position}
                    onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value as Position })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                  >
                    {positions.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Join Date</label>
                  <input
                    type="date"
                    value={newEmployee.hireDate}
                    onChange={(e) => setNewEmployee({ ...newEmployee, hireDate: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 border border-gold-200 rounded-lg text-gray-700 hover:bg-gold-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg hover:bg-gold-400 transition-colors shadow-sm"
                  >
                    Add Employee
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Employee Form */}
        {showEditForm && (
          <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-gold-900 mb-4">Edit Employee</h3>
              <form onSubmit={handleEditEmployee} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={editEmployee.name || ''}
                    onChange={(e) => setEditEmployee({ ...editEmployee, name: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Position</label>
                  <select
                    value={editEmployee.position || ''}
                    onChange={(e) => setEditEmployee({ ...editEmployee, position: e.target.value as Position })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                  >
                    {positions.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Join Date</label>
                  <input
                    type="date"
                    value={editEmployee.hireDate || ''}
                    onChange={(e) => setEditEmployee({ ...editEmployee, hireDate: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={editEmployee.status || 'active'}
                    onChange={(e) => setEditEmployee({ ...editEmployee, status: e.target.value as Employee['status'] })}
                    className="mt-1 block w-full rounded-md border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
                  >
                    <option value="active">Active</option>
                    <option value="on-leave">On Leave</option>
                    <option value="terminated">Terminated</option>
                    <option value="resigned">Resigned</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEditForm(null)}
                    className="px-4 py-2 border border-gold-200 rounded-lg text-gray-700 hover:bg-gold-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg hover:bg-gold-400 transition-colors shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};