import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Employee } from '../types';

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setEmployees(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const addEmployee = async (employee: Omit<Employee, 'id' | 'salesCount' | 'totalCommission'>) => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .insert([{
          name: employee.name,
          position: employee.position,
          hireDate: employee.hireDate,
          status: employee.status || 'active',
          salesCount: 0,
          totalCommission: 0
        }])
        .select()
        .single();

      if (error) throw error;
      setEmployees([...employees, data]);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const updateEmployee = async (id: string, updates: Partial<Employee>) => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .update({
          name: updates.name,
          position: updates.position,
          hireDate: updates.hireDate,
          status: updates.status,
          salesCount: updates.salesCount,
          totalCommission: updates.totalCommission
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setEmployees(employees.map(emp => emp.id === id ? { ...emp, ...updates } : emp));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  return { employees, addEmployee, updateEmployee, error };
}