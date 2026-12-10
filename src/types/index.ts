import React from 'react';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  costPrice: number;
  commission: number;
  description: string;
  category: 'food' | 'stress-relief' | 'beverage' | 'snack' | 'other' | string;
  contents: string[];
  stock: number;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  name: string;
  effect?: string;
  ingredients: RecipeIngredient[];
}

export interface StockHistory {
  id: string;
  menuItemId: string;
  quantity: number;
  type: 'add' | 'remove' | 'sale';
  timestamp: string;
  note?: string;
}

export interface Employee {
  id: string;
  name: string;
  position: Position;
  hireDate: string;
  status: 'active' | 'on-leave' | 'terminated' | 'resigned';
  salesCount: number;
  totalCommission: number;
}

export interface EmployeeRequest {
  id: string;
  employeeId: string;
  type: 'resignation' | 'leave';
  status: 'pending' | 'approved' | 'rejected';
  startDate: string;
  endDate?: string;
  reason: string;
  createdAt: string;
  employee?: Employee;
}

export type Position = 'Training' | 'Crew' | 'Supervisor' | 'Manager' | 'Owner';

export interface Sale {
  id: string;
  items: { menuItem: MenuItem; quantity: number }[];
  total: number;
  employeeId: string;
  timestamp: string;
  commission: {
    employee: number;
    restaurant: number;
  };
  commissionPaid?: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: 'pcs' | 'package';
  stock: number;
  minimumStock: number;
  category: 'vegetable' | 'fruit' | 'protein' | 'beverage' | 'other';
}

export interface IngredientTransaction {
  id: string;
  ingredientId: string;
  quantity: number;
  type: 'in' | 'out';
  source?: string;
  usage?: string;
  timestamp: string;
  price?: number;
}