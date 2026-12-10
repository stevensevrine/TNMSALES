import React, { useState, useEffect } from 'react';
import { Employee, EmployeeRequest } from '../types';
import { Calendar, FileText, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface RequestFormProps {
  onSubmit: (request: EmployeeRequest) => void;
  onClose: () => void;
}

export const RequestForm: React.FC<RequestFormProps> = ({ onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    employeeId: '',
    type: 'leave' as EmployeeRequest['type'],
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('status', 'active')
        .order('name');
      
      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      alert('Please select an employee');
      return;
    }

    const request: Omit<EmployeeRequest, 'id'> = {
      employeeId: formData.employeeId,
      type: formData.type,
      status: 'pending',
      startDate: formData.startDate,
      endDate: formData.type === 'leave' ? formData.endDate : undefined,
      reason: formData.reason,
      createdAt: new Date().toISOString(),
    };
    onSubmit(request);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gold-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-gold-600" />
            Submit Request
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gold-700">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600 w-5 h-5" />
              <select
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="block w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                required
              >
                <option value="">Select Employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} - {employee.position}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Request Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as EmployeeRequest['type'] })}
              className="mt-1 block w-full rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
            >
              <option value="leave">Leave Request</option>
              <option value="resignation">Resignation</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600 w-5 h-5" />
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="block w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                required
              />
            </div>
          </div>

          {formData.type === 'leave' && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                End Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600 w-5 h-5" />
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="block w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Reason
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="mt-1 block w-full rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-gold-300"
              rows={3}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gold-200 rounded-lg text-gray-700 hover:bg-gold-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-sm"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};