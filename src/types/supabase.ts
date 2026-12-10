export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string
          name: string
          position: string
          hireDate: string
          status: string
          salesCount: number
          totalCommission: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          position: string
          hireDate: string
          status?: string
          salesCount?: number
          totalCommission?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          position?: string
          hireDate?: string
          status?: string
          salesCount?: number
          totalCommission?: number
          created_at?: string
        }
      }
      menu_items: {
        Row: {
          id: string
          name: string
          price: number
          cost_price: number
          commission: number
          description: string | null
          category: string
          contents: string[]
          stock: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          price: number
          cost_price: number
          commission?: number
          description?: string | null
          category: string
          contents?: string[]
          stock?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          price?: number
          cost_price?: number
          commission?: number
          description?: string | null
          category?: string
          contents?: string[]
          stock?: number
          created_at?: string
        }
      }
      sales: {
        Row: {
          id: string
          employee_id: string
          total: number
          commission_employee: number
          commission_restaurant: number
          commission_paid: boolean
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          total: number
          commission_employee: number
          commission_restaurant: number
          commission_paid?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          total?: number
          commission_employee?: number
          commission_restaurant?: number
          commission_paid?: boolean
          created_at?: string
        }
      }
      sale_items: {
        Row: {
          id: string
          sale_id: string
          menu_item_id: string
          quantity: number
          price_at_time: number
          created_at: string
        }
        Insert: {
          id?: string
          sale_id: string
          menu_item_id: string
          quantity: number
          price_at_time: number
          created_at?: string
        }
        Update: {
          id?: string
          sale_id?: string
          menu_item_id?: string
          quantity?: number
          price_at_time?: number
          created_at?: string
        }
      }
      employee_requests: {
        Row: {
          id: string
          employee_id: string
          type: string
          status: string
          start_date: string
          end_date: string | null
          reason: string
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          type: string
          status?: string
          start_date: string
          end_date?: string | null
          reason: string
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          type?: string
          status?: string
          start_date?: string
          end_date?: string | null
          reason?: string
          created_at?: string
        }
      }
      ingredients: {
        Row: {
          id: string
          name: string
          unit: string
          stock: number
          minimum_stock: number
          category: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          unit: string
          stock?: number
          minimum_stock: number
          category: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          unit?: string
          stock?: number
          minimum_stock?: number
          category?: string
          created_at?: string
        }
      }
      ingredient_transactions: {
        Row: {
          id: string
          ingredientId: string
          quantity: number
          type: string
          source: string | null
          usage: string | null
          price: number | null
          timestamp: string
        }
        Insert: {
          id?: string
          ingredientId: string
          quantity: number
          type: string
          source?: string | null
          usage?: string | null
          price?: number | null
          timestamp?: string
        }
        Update: {
          id?: string
          ingredientId?: string
          quantity?: number
          type?: string
          source?: string | null
          usage?: string | null
          price?: number | null
          timestamp?: string
        }
      }
    }
  }
}