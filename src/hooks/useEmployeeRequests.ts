import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notifyRequest, notifyRequestUpdate } from '../lib/discord';
import type { EmployeeRequest } from '../types';

export function useEmployeeRequests() {
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('employee_requests')
        .select(`
          *,
          employee:employees(*)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      const transformedRequests = data?.map(request => ({
        id: request.id,
        employeeId: request.employee_id,
        type: request.type as EmployeeRequest['type'],
        status: request.status,
        startDate: request.start_date,
        endDate: request.end_date,
        reason: request.reason,
        createdAt: request.created_at,
        employee: request.employee
      })) || [];

      setRequests(transformedRequests);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const addRequest = async (request: Omit<EmployeeRequest, 'id'>) => {
    try {
      // Get employee name for notification
      const { data: employeeData } = await supabase
        .from('employees')
        .select('name')
        .eq('id', request.employeeId)
        .single();

      const { data, error } = await supabase
        .from('employee_requests')
        .insert([{
          employee_id: request.employeeId,
          type: request.type,
          status: 'pending',
          start_date: request.startDate,
          end_date: request.endDate,
          reason: request.reason
        }])
        .select(`
          *,
          employee:employees(*)
        `)
        .single();

      if (error) throw error;

      const newRequest: EmployeeRequest = {
        id: data.id,
        employeeId: data.employee_id,
        type: data.type,
        status: data.status,
        startDate: data.start_date,
        endDate: data.end_date,
        reason: data.reason,
        createdAt: data.created_at,
        employee: data.employee
      };

      // Send Discord notification
      if (employeeData) {
        await notifyRequest(newRequest, employeeData.name);
      }

      setRequests(prev => [newRequest, ...prev]);
      return newRequest;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const updateRequest = async (requestId: string, status: 'approved' | 'rejected' | 'pending') => {
    try {
      const { data, error } = await supabase
        .from('employee_requests')
        .update({ status })
        .eq('id', requestId)
        .select(`
          *,
          employee:employees(*)
        `)
        .single();

      if (error) throw error;

      const updatedRequest: EmployeeRequest = {
        id: data.id,
        employeeId: data.employee_id,
        type: data.type,
        status: data.status,
        startDate: data.start_date,
        endDate: data.end_date,
        reason: data.reason,
        createdAt: data.created_at,
        employee: data.employee
      };

      // Send Discord notification for request update
      if (data.employee) {
        await notifyRequestUpdate(updatedRequest, data.employee.name);
      }

      setRequests(prev => 
        prev.map(req => req.id === requestId ? updatedRequest : req)
      );

      return updatedRequest;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  return { 
    requests, 
    addRequest, 
    updateRequest, 
    error, 
    loading,
    refetch: fetchRequests 
  };
}