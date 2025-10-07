import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database types will be generated here
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'superadmin' | 'admin' | 'user'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role?: 'superadmin' | 'admin' | 'user'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'superadmin' | 'admin' | 'user'
          is_active?: boolean
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          name: string
          email: string | null
          phone: string
          company: string
          address: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email?: string | null
          phone?: string
          company?: string
          address?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          company?: string
          address?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          name: string
          description: string
          client_id: string
          status: 'active' | 'completed' | 'on_hold' | 'cancelled'
          start_date: string
          end_date: string | null
          budget: number
          currency: 'USD' | 'KES' | 'KWD' | 'AED'
          progress: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          client_id: string
          status?: 'active' | 'completed' | 'on_hold' | 'cancelled'
          start_date: string
          end_date?: string | null
          budget?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          progress?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          client_id?: string
          status?: 'active' | 'completed' | 'on_hold' | 'cancelled'
          start_date?: string
          end_date?: string | null
          budget?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          progress?: number
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          project_id: string
          title: string
          description: string | null
          status: 'todo' | 'done'
          priority: 'low' | 'medium' | 'high'
          assignee_id: string | null
          due_date: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          description?: string | null
          status?: 'todo' | 'done'
          priority?: 'low' | 'medium' | 'high'
          assignee_id?: string | null
          due_date?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          description?: string | null
          status?: 'todo' | 'done'
          priority?: 'low' | 'medium' | 'high'
          assignee_id?: string | null
          due_date?: string | null
          completed_at?: string | null
          updated_at?: string
        }
      }
      quotes: {
        Row: {
          id: string
          quote_id: string
          client_id: string
          project_id: string | null
          status: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired'
          line_items: any
          subtotal: number
          tax_rate: number
          tax_amount: number
          discount_rate: number
          discount_amount: number
          total: number
          currency: 'USD' | 'KES' | 'KWD' | 'AED'
          valid_until: string
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          quote_id?: string
          client_id: string
          project_id?: string | null
          status?: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired'
          line_items: any
          subtotal?: number
          tax_rate?: number
          tax_amount?: number
          discount_rate?: number
          discount_amount?: number
          total?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          valid_until: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          quote_id?: string
          client_id?: string
          project_id?: string | null
          status?: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired'
          line_items?: any
          subtotal?: number
          tax_rate?: number
          tax_amount?: number
          discount_rate?: number
          discount_amount?: number
          total?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          valid_until?: string
          notes?: string
          updated_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          invoice_id: string
          client_id: string
          project_id: string | null
          quote_id: string | null
          status: 'unpaid' | 'partial' | 'paid' | 'overdue'
          line_items: any
          subtotal: number
          tax_rate: number
          tax_amount: number
          discount_rate: number
          discount_amount: number
          total: number
          currency: 'USD' | 'KES' | 'KWD' | 'AED'
          paid_amount: number
          due_date: string
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          invoice_id?: string
          client_id: string
          project_id?: string | null
          quote_id?: string | null
          status?: 'unpaid' | 'partial' | 'paid' | 'overdue'
          line_items: any
          subtotal?: number
          tax_rate?: number
          tax_amount?: number
          discount_rate?: number
          discount_amount?: number
          total?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          paid_amount?: number
          due_date: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string
          client_id?: string
          project_id?: string | null
          quote_id?: string | null
          status?: 'unpaid' | 'partial' | 'paid' | 'overdue'
          line_items?: any
          subtotal?: number
          tax_rate?: number
          tax_amount?: number
          discount_rate?: number
          discount_amount?: number
          total?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          paid_amount?: number
          due_date?: string
          notes?: string
          updated_at?: string
        }
      }
      receipts: {
        Row: {
          id: string
          receipt_id: string
          invoice_id: string
          client_id: string
          amount: number
          currency: 'USD' | 'KES' | 'KWD' | 'AED'
          payment_method: 'cash' | 'card' | 'bank_transfer' | 'check' | 'other'
          payment_date: string
          reference_number: string | null
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          receipt_id?: string
          invoice_id: string
          client_id: string
          amount: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          payment_method?: 'cash' | 'card' | 'bank_transfer' | 'check' | 'other'
          payment_date: string
          reference_number?: string | null
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          receipt_id?: string
          invoice_id?: string
          client_id?: string
          amount?: number
          currency?: 'USD' | 'KES' | 'KWD' | 'AED'
          payment_method?: 'cash' | 'card' | 'bank_transfer' | 'check' | 'other'
          payment_date?: string
          reference_number?: string | null
          notes?: string
          updated_at?: string
        }
      }
      settings: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          website: string
          address: string
          city: string
          state: string
          zip_code: string
          country: string
          logo: string
          default_tax_rate: number
          default_payment_terms: number
          auto_send_reminders: boolean
          reminder_days_before: number
          late_fee_percentage: number
          currency: string
          invoice_prefix: string
          quote_prefix: string
          receipt_prefix: string
          smtp_host: string
          smtp_port: number
          smtp_user: string
          smtp_password: string
          from_email: string
          from_name: string
          enable_email_notifications: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name?: string
          email?: string
          phone?: string
          website?: string
          address?: string
          city?: string
          state?: string
          zip_code?: string
          country?: string
          logo?: string
          default_tax_rate?: number
          default_payment_terms?: number
          auto_send_reminders?: boolean
          reminder_days_before?: number
          late_fee_percentage?: number
          currency?: string
          invoice_prefix?: string
          quote_prefix?: string
          receipt_prefix?: string
          smtp_host?: string
          smtp_port?: number
          smtp_user?: string
          smtp_password?: string
          from_email?: string
          from_name?: string
          enable_email_notifications?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          website?: string
          address?: string
          city?: string
          state?: string
          zip_code?: string
          country?: string
          logo?: string
          default_tax_rate?: number
          default_payment_terms?: number
          auto_send_reminders?: boolean
          reminder_days_before?: number
          late_fee_percentage?: number
          currency?: string
          invoice_prefix?: string
          quote_prefix?: string
          receipt_prefix?: string
          smtp_host?: string
          smtp_port?: number
          smtp_user?: string
          smtp_password?: string
          from_email?: string
          from_name?: string
          enable_email_notifications?: boolean
          updated_at?: string
        }
      }
      customer_feedback: {
        Row: {
          id: string
          first_name: string | null
          last_name: string | null
          email: string | null
          overall_experience: number
          liked_most: string | null
          services_used: string[]
          service_ratings: any
          improvement_area: string | null
          status: 'new' | 'reviewed' | 'addressed' | 'archived'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          first_name?: string | null
          last_name?: string | null
          email?: string | null
          overall_experience: number
          liked_most?: string | null
          services_used?: string[]
          service_ratings?: any
          improvement_area?: string | null
          status?: 'new' | 'reviewed' | 'addressed' | 'archived'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          first_name?: string | null
          last_name?: string | null
          email?: string | null
          overall_experience?: number
          liked_most?: string | null
          services_used?: string[]
          service_ratings?: any
          improvement_area?: string | null
          status?: 'new' | 'reviewed' | 'addressed' | 'archived'
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'superadmin' | 'admin' | 'user'
      project_status: 'active' | 'completed' | 'on_hold' | 'cancelled'
      task_status: 'todo' | 'done'
      task_priority: 'low' | 'medium' | 'high'
      quote_status: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired'
      invoice_status: 'unpaid' | 'partial' | 'paid' | 'overdue'
      payment_method: 'cash' | 'card' | 'bank_transfer' | 'check' | 'other'
      feedback_status: 'new' | 'reviewed' | 'addressed' | 'archived'
    }
  }
}
