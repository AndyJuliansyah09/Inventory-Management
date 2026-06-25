export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = "owner" | "staff"
export type TransactionType = "incoming" | "outgoing"

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          role: UserRole
          avatar_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          email: string
          role?: UserRole
          avatar_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          role?: UserRole
          avatar_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          color: string
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          color?: string
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          color?: string
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      suppliers: {
        Row: {
          id: string
          name: string
          contact_name: string | null
          email: string | null
          phone: string | null
          address: string | null
          city: string | null
          notes: string | null
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          contact_name?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          notes?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          contact_name?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          notes?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          sku: string
          name: string
          description: string | null
          category_id: string | null
          supplier_id: string | null
          unit: string
          purchase_price: number
          selling_price: number
          current_stock: number
          minimum_stock: number
          maximum_stock: number | null
          image_url: string | null
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sku: string
          name: string
          description?: string | null
          category_id?: string | null
          supplier_id?: string | null
          unit?: string
          purchase_price?: number
          selling_price?: number
          current_stock?: number
          minimum_stock?: number
          maximum_stock?: number | null
          image_url?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sku?: string
          name?: string
          description?: string | null
          category_id?: string | null
          supplier_id?: string | null
          unit?: string
          purchase_price?: number
          selling_price?: number
          current_stock?: number
          minimum_stock?: number
          maximum_stock?: number | null
          image_url?: string | null
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      stock_transactions: {
        Row: {
          id: string
          type: TransactionType
          product_id: string
          quantity: number
          price_per_unit: number | null
          total_price: number | null
          stock_before: number
          stock_after: number
          reference_no: string | null
          notes: string | null
          supplier_id: string | null
          performed_by: string
          transaction_date: string
          created_at: string
        }
        Insert: {
          id?: string
          type: TransactionType
          product_id: string
          quantity: number
          price_per_unit?: number | null
          total_price?: number | null
          stock_before: number
          stock_after: number
          reference_no?: string | null
          notes?: string | null
          supplier_id?: string | null
          performed_by: string
          transaction_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          type?: TransactionType
          product_id?: string
          quantity?: number
          price_per_unit?: number | null
          total_price?: number | null
          stock_before?: number
          stock_after?: number
          reference_no?: string | null
          notes?: string | null
          supplier_id?: string | null
          performed_by?: string
          transaction_date?: string
          created_at?: string
        }
      }
      activity_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          entity_name: string | null
          old_values: Json | null
          new_values: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          entity_name?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          entity_type?: string
          entity_id?: string | null
          entity_name?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      products_with_status: {
        Row: {
          id: string
          sku: string
          name: string
          description: string | null
          category_id: string | null
          supplier_id: string | null
          unit: string
          purchase_price: number
          selling_price: number
          current_stock: number
          minimum_stock: number
          maximum_stock: number | null
          image_url: string | null
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
          category_name: string | null
          category_color: string | null
          supplier_name: string | null
          stock_status: "in_stock" | "low_stock" | "out_of_stock"
        }
      }
    }
    Functions: Record<string, never>
    Enums: {
      user_role: "owner" | "staff"
      transaction_type: "incoming" | "outgoing"
    }
    CompositeTypes: Record<string, never>
  }
}

// Helper types
export type Profile = Database["public"]["Tables"]["profiles"]["Row"]
export type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"]
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"]

export type Category = Database["public"]["Tables"]["categories"]["Row"]
export type CategoryInsert = Database["public"]["Tables"]["categories"]["Insert"]
export type CategoryUpdate = Database["public"]["Tables"]["categories"]["Update"]

export type Supplier = Database["public"]["Tables"]["suppliers"]["Row"]
export type SupplierInsert = Database["public"]["Tables"]["suppliers"]["Insert"]
export type SupplierUpdate = Database["public"]["Tables"]["suppliers"]["Update"]

export type Product = Database["public"]["Tables"]["products"]["Row"]
export type ProductInsert = Database["public"]["Tables"]["products"]["Insert"]
export type ProductUpdate = Database["public"]["Tables"]["products"]["Update"]

export type StockTransaction = Database["public"]["Tables"]["stock_transactions"]["Row"]
export type StockTransactionInsert = Database["public"]["Tables"]["stock_transactions"]["Insert"]
export type StockTransactionUpdate = Database["public"]["Tables"]["stock_transactions"]["Update"]

export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"]
export type ActivityLogInsert = Database["public"]["Tables"]["activity_logs"]["Insert"]

export type ProductWithStatus = Database["public"]["Views"]["products_with_status"]["Row"]

// Extended types with joins
export interface ProductWithRelations extends ProductWithStatus {}

export interface TransactionWithRelations extends StockTransaction {
  product: Pick<Product, "id" | "name" | "sku"> | null
  supplier: Pick<Supplier, "id" | "name"> | null
  performer: Pick<Profile, "id" | "full_name"> | null
}
