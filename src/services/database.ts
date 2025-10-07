import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'
import type { MessageStatus, CallStatus, Task, KYCRequest, KYCSubmission, KYCRequestCreate, KYCSubmissionCreate, KYCStatus, DomainExtension, HostingPreference, ProjectAssignee as ProjectAssigneeType, AssigneeInvoice as AssigneeInvoiceType, InvoiceProject as InvoiceProjectType, AssigneeInvoiceStatus } from '@/types'
import type { Client as ClientType, Project as ProjectType, Quote as QuoteType, Invoice as InvoiceType, Receipt as ReceiptType, User as UserType, CustomerFeedback as CustomerFeedbackType, ContactMessage, ScheduledCall } from '@/types'

// Type definitions for our entities
export type Client = Database['public']['Tables']['clients']['Row']
export type Project = Database['public']['Tables']['projects']['Row']
export type Quote = Database['public']['Tables']['quotes']['Row']
export type Invoice = Database['public']['Tables']['invoices']['Row']
export type Receipt = Database['public']['Tables']['receipts']['Row']
export type User = Database['public']['Tables']['users']['Row']
export type CustomerFeedback = Database['public']['Tables']['customer_feedback']['Row']
export type Settings = Database['public']['Tables']['settings']['Row']
// New types for Freelancer system
export type ProjectAssignee = Database['public']['Tables']['project_assignees']['Row']
export type AssigneeInvoice = Database['public']['Tables']['assignee_invoices']['Row']
export type InvoiceProject = Database['public']['Tables']['invoice_projects']['Row']
// Using any for tables that don't exist in database yet
export type Message = any
export type Call = any

export type ClientInsert = Database['public']['Tables']['clients']['Insert']
export type ProjectInsert = Database['public']['Tables']['projects']['Insert']
export type QuoteInsert = Database['public']['Tables']['quotes']['Insert']
export type InvoiceInsert = Database['public']['Tables']['invoices']['Insert']
export type ReceiptInsert = Database['public']['Tables']['receipts']['Insert']
export type UserInsert = Database['public']['Tables']['users']['Insert']
export type CustomerFeedbackInsert = Database['public']['Tables']['customer_feedback']['Insert']
export type SettingsInsert = Database['public']['Tables']['settings']['Insert']
// New insert types for Freelancer system
export type ProjectAssigneeInsert = Database['public']['Tables']['project_assignees']['Insert']
export type AssigneeInvoiceInsert = Database['public']['Tables']['assignee_invoices']['Insert']
export type InvoiceProjectInsert = Database['public']['Tables']['invoice_projects']['Insert']
export type MessageInsert = any
export type CallInsert = any

export type ClientUpdate = Database['public']['Tables']['clients']['Update']
export type ProjectUpdate = Database['public']['Tables']['projects']['Update']
export type QuoteUpdate = Database['public']['Tables']['quotes']['Update']
export type InvoiceUpdate = Database['public']['Tables']['invoices']['Update']
export type ReceiptUpdate = Database['public']['Tables']['receipts']['Update']
export type UserUpdate = Database['public']['Tables']['users']['Update']
export type CustomerFeedbackUpdate = Database['public']['Tables']['customer_feedback']['Update']
export type SettingsUpdate = Database['public']['Tables']['settings']['Update']
// New update types for Freelancer system
export type ProjectAssigneeUpdate = Database['public']['Tables']['project_assignees']['Update']
export type AssigneeInvoiceUpdate = Database['public']['Tables']['assignee_invoices']['Update']
export type InvoiceProjectUpdate = Database['public']['Tables']['invoice_projects']['Update']
export type MessageUpdate = any
export type CallUpdate = any

// Client operations
export const clientService = {
  async getAll(): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(client: ClientInsert): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .insert(client)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: ClientUpdate): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Project operations
export const projectService = {
  async getAll(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        clients (
          id,
          name,
          company
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getByClientId(clientId: string): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Project | null> {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        clients (
          id,
          name,
          company
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(project: ProjectInsert): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: ProjectUpdate): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    
    // If status is updated to 'completed', trigger financial calculations
    if (updates.status === 'completed') {
      await this.updateFinancials(id)
    }
    
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },
  
  // New methods for Freelancer system
  async updateFinancials(id: string): Promise<Project> {
    // Get all assignees for this project
    const { data: assignees, error: assigneesError } = await supabase
      .from('project_assignees')
      .select('assignee_fee')
      .eq('project_id', id)
    
    if (assigneesError) throw assigneesError
    
    // Calculate total assignee fees
    const totalAssigneeFees = assignees?.reduce((sum, assignee) => sum + (assignee.assignee_fee || 0), 0) || 0
    
    // Get project budget
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('budget')
      .eq('id', id)
      .single()
    
    if (projectError) throw projectError
    
    // Calculate profit
    const budget = project?.budget || 0
    const profit = budget - totalAssigneeFees
    
    // Update project with financial data
    const { data, error } = await supabase
      .from('projects')
      .update({
        total_assignee_fees: totalAssigneeFees,
        profit: profit
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },
  
  async getAssignees(id: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('project_assignees')
      .select(`
        *,
        users (
          id,
          name,
          email,
          roles
        )
      `)
      .eq('project_id', id)
    
    if (error) throw error
    return data || []
  },
  
  async getTaskers(): Promise<any[]> {
    // Get all users with 'tasker' role
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .contains('roles', ['tasker'])
    
    if (error) throw error
    return data || []
  }
}

// Quote operations
export const quoteService = {
  async getAll(): Promise<Quote[]> {
    const { data, error } = await supabase
      .from('quotes')
      .select(`
        *,
        clients (
          id,
          name,
          company
        ),
        projects (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Quote | null> {
    const { data, error } = await supabase
      .from('quotes')
      .select(`
        *,
        clients (
          id,
          name,
          company
        ),
        projects (
          id,
          name
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(quote: QuoteInsert): Promise<Quote> {
    const { data, error } = await supabase
      .from('quotes')
      .insert(quote)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: QuoteUpdate): Promise<Quote> {
    const { data, error } = await supabase
      .from('quotes')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('quotes')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Invoice operations
export const invoiceService = {
  async getAll(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        clients (
          id,
          name,
          company
        ),
        projects (
          id,
          name
        ),
        quotes (
          id,
          quote_id
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        clients (
          id,
          name,
          company
        ),
        projects (
          id,
          name
        ),
        quotes (
          id,
          quote_id
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(invoice: InvoiceInsert): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .insert(invoice)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: InvoiceUpdate): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Receipt operations
export const receiptService = {
  async getAll(): Promise<Receipt[]> {
    const { data, error } = await supabase
      .from('receipts')
      .select(`
        *,
        invoices (
          id,
          invoice_id,
          clients (
            id,
            name,
            company
          )
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getByInvoiceId(invoiceId: string): Promise<Receipt[]> {
    const { data, error } = await supabase
      .from('receipts')
      .select('*')
      .eq('invoice_id', invoiceId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Receipt | null> {
    const { data, error } = await supabase
      .from('receipts')
      .select(`
        *,
        invoices (
          id,
          invoice_id,
          clients (
            id,
            name,
            company
          )
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(receipt: ReceiptInsert): Promise<Receipt> {
    const { data, error } = await supabase
      .from('receipts')
      .insert(receipt)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: ReceiptUpdate): Promise<Receipt> {
    const { data, error } = await supabase
      .from('receipts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('receipts')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// User operations
export const userService = {
  async getAll(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error // PGRST116 is "not found"
    return data
  },

  async create(user: UserInsert): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: UserUpdate): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Settings operations
export const settingsService = {
  async get(): Promise<Settings | null> {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .single()
    
    if (error && error.code !== 'PGRST116') throw error // PGRST116 is "not found"
    return data
  },

  async update(updates: SettingsUpdate): Promise<Settings> {
    // First try to get existing settings
    const existing = await this.get()
    
    if (existing) {
      // Update existing settings
      const { data, error } = await supabase
        .from('settings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single()
      
      if (error) throw error
      return data
    } else {
      // Create new settings if none exist
      const { data, error } = await supabase
        .from('settings')
        .insert(updates)
        .select()
        .single()
      
      if (error) throw error
      return data
    }
  },

  async updateCompanySettings(companySettings: {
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
  }): Promise<Settings> {
    return this.update(companySettings)
  },

  async updateInvoiceSettings(invoiceSettings: {
    default_tax_rate?: number
    default_payment_terms?: number
    auto_send_reminders?: boolean
    reminder_days_before?: number
    late_fee_percentage?: number
    currency?: string
    invoice_prefix?: string
    quote_prefix?: string
    receipt_prefix?: string
  }): Promise<Settings> {
    return this.update(invoiceSettings)
  },

  async updateEmailSettings(emailSettings: {
    smtp_host?: string
    smtp_port?: number
    smtp_user?: string
    smtp_password?: string
    from_email?: string
    from_name?: string
    enable_email_notifications?: boolean
  }): Promise<Settings> {
    return this.update(emailSettings)
  },

  async uploadLogo(file: File, fileName: string): Promise<{ data: any, error: any }> {
    // First ensure the storage bucket exists
    try {
      await this.ensureStorageBucket();
    } catch (error) {
      console.error('Failed to ensure storage bucket exists:', error);
      // Continue anyway, the bucket might already exist
    }

    // Upload the file to the logos bucket
    const { data, error } = await supabase.storage
      .from('logos')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      });

    return { data, error };
  },

  getLogoUrl(path: string): string {
    const { data } = supabase.storage.from('logos').getPublicUrl(path);
    return data.publicUrl;
  },

  async deleteLogo(path: string): Promise<{ error: any }> {
    const { error } = await supabase.storage
      .from('logos')
      .remove([path]);

    return { error };
  },

  async ensureStorageBucket(): Promise<void> {
    // This function checks if the logos bucket exists and creates it if it doesn't
    // Note: This requires admin privileges, so it may fail in client-side code
    // It's better to create the bucket via migrations
    try {
      const { data: buckets, error } = await supabase.storage.listBuckets();
      
      if (error) throw error;
      
      const logosBucketExists = buckets?.some(bucket => bucket.name === 'logos');
      
      if (!logosBucketExists) {
        const { error: createError } = await supabase.storage.createBucket('logos', {
          public: true,
          fileSizeLimit: 5 * 1024 * 1024, // 5MB
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']
        });
        
        if (createError) throw createError;
      }
    } catch (error) {
      console.error('Error ensuring logos bucket exists:', error);
      throw error;
    }
  }
}

// Message operations
export const messageService = {
  async getAll(): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages' as any)
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Message | null> {
    const { data, error } = await supabase
      .from('messages' as any)
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data
  },

  async create(message: MessageInsert): Promise<Message> {
    const { data, error } = await supabase
      .from('messages' as any)
      .insert(message)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: MessageUpdate): Promise<Message> {
    const { data, error } = await supabase
      .from('messages' as any)
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('messages' as any)
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async updateStatus(id: string, status: MessageStatus): Promise<Message> {
    const { data, error } = await supabase
      .from('messages' as any)
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getByStatus(status: MessageStatus): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages' as any)
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }
}

// Call operations
export const callService = {
  async getAll(): Promise<Call[]> {
    const { data, error } = await supabase
      .from('calls' as any)
      .select('*')
      .order('preferred_date', { ascending: true })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Call | null> {
    const { data, error } = await supabase
      .from('calls' as any)
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data
  },

  async create(call: CallInsert): Promise<Call> {
    const { data, error } = await supabase
      .from('calls' as any)
      .insert(call)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: CallUpdate): Promise<Call> {
    const { data, error } = await supabase
      .from('calls' as any)
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('calls' as any)
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async updateStatus(id: string, status: CallStatus): Promise<Call> {
    const { data, error } = await supabase
      .from('calls' as any)
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getByStatus(status: CallStatus): Promise<Call[]> {
    const { data, error } = await supabase
      .from('calls' as any)
      .select('*')
      .eq('status', status)
      .order('preferred_date', { ascending: true })
    
    if (error) throw error
    return data || []
  },

  async getUpcoming(): Promise<Call[]> {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('calls' as any)
      .select('*')
      .eq('status', 'scheduled')
      .gte('preferred_date', today)
      .order('preferred_date', { ascending: true })
    
    if (error) throw error
    return data || []
  }
}

// Customer Feedback operations
export const feedbackService = {
  async getAll(): Promise<CustomerFeedback[]> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<CustomerFeedback | null> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data
  },

  async create(feedback: CustomerFeedbackInsert): Promise<CustomerFeedback> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .insert(feedback)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: CustomerFeedbackUpdate): Promise<CustomerFeedback> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('customer_feedback')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async updateStatus(id: string, status: 'new' | 'reviewed' | 'addressed' | 'archived'): Promise<CustomerFeedback> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getByStatus(status: 'new' | 'reviewed' | 'addressed' | 'archived'): Promise<CustomerFeedback[]> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getStats(): Promise<{
    total: number;
    new: number;
    reviewed: number;
    addressed: number;
    archived: number;
    averageRating: number;
  }> {
    const { data, error } = await supabase
      .from('customer_feedback')
      .select('status, overall_experience')
    
    if (error) throw error
    
    const stats = {
      total: data?.length || 0,
      new: 0,
      reviewed: 0,
      addressed: 0,
      archived: 0,
      averageRating: 0
    }
    
    if (data && data.length > 0) {
      data.forEach(item => {
        stats[item.status as keyof typeof stats]++
      })
      
      const totalRating = data.reduce((sum, item) => sum + item.overall_experience, 0)
      stats.averageRating = Math.round((totalRating / data.length) * 10) / 10
    }
    
    return stats
  }
}

// Task service
export const taskService = {
  async getByProjectId(projectId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return (data || []).map(mapTaskFromDb)
  },

  async getById(id: string): Promise<Task | null> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null // Not found
      throw error
    }
    return mapTaskFromDb(data)
  },

  async create(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: task.projectId,
        title: task.title,
        description: task.description || null,
        status: task.status as 'todo' | 'done',
        priority: task.priority as 'low' | 'medium' | 'high',
        assignee_id: task.assigneeId || null,
        due_date: task.dueDate || null
      })
      .select()
      .single()
    
    if (error) throw error
    return mapTaskFromDb(data)
  },

  async update(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Task> {
    const updateData: any = {}
    
    if (updates.title !== undefined) updateData.title = updates.title
    if (updates.description !== undefined) updateData.description = updates.description || null
    if (updates.status !== undefined) updateData.status = updates.status as 'todo' | 'done'
    if (updates.priority !== undefined) updateData.priority = updates.priority as 'low' | 'medium' | 'high'
    if (updates.assigneeId !== undefined) updateData.assignee_id = updates.assigneeId || null
    if (updates.dueDate !== undefined) updateData.due_date = updates.dueDate || null
    
    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return mapTaskFromDb(data)
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async toggleStatus(id: string): Promise<Task> {
    // First get the current task to determine new status
    const currentTask = await this.getById(id)
    if (!currentTask) throw new Error('Task not found')
    
    const newStatus = currentTask.status === 'todo' ? 'done' : 'todo'
    return this.update(id, { status: newStatus })
  },

  async getTaskStats(projectId: string): Promise<{
    total: number;
    completed: number;
    pending: number;
    progress: number;
  }> {
    const { data, error } = await supabase
      .from('tasks')
      .select('status')
      .eq('project_id', projectId)
    
    if (error) throw error
    
    const total = data?.length || 0
    const completed = data?.filter(task => task.status === 'done').length || 0
    const pending = total - completed
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0
    
    return { total, completed, pending, progress }
  }
}

// Task mapping functions
const mapTaskFromDb = (dbTask: any): Task => {
  return {
    id: dbTask.id,
    projectId: dbTask.project_id,
    title: dbTask.title,
    description: dbTask.description || '',
    status: dbTask.status as 'todo' | 'done',
    priority: dbTask.priority as 'low' | 'medium' | 'high',
    assigneeId: dbTask.assignee_id || undefined,
    dueDate: dbTask.due_date || undefined,
    createdAt: dbTask.created_at,
    updatedAt: dbTask.updated_at
  }
}

// Database utility functions
export const dbUtils = {
  async testConnection(): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1)
      
      return !error
    } catch {
      return false
    }
  },

  async runMigrations(): Promise<void> {
    // This would typically be handled by Supabase CLI or migration tools
    // For now, we'll just test the connection
    const isConnected = await this.testConnection()
    if (!isConnected) {
      throw new Error('Unable to connect to database. Please check your Supabase configuration.')
    }
  }
}

// KYC System Services

// Generate a secure random token for KYC requests
const generateKYCToken = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export const kycRequestService = {
  async getAll(): Promise<KYCRequest[]> {
    const { data, error } = await supabase
      .from('kyc_requests')
      .select(`
        *,
        client:clients(*),
        generated_by_user:users!generated_by(*),
        submission:kyc_submissions(*)
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return (data || []).map(mapKYCRequestFromDb)
  },

  async getById(id: string): Promise<KYCRequest | null> {
    const { data, error } = await supabase
      .from('kyc_requests')
      .select(`
        *,
        client:clients(*),
        generated_by_user:users!generated_by(*),
        submission:kyc_submissions(*)
      `)
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return mapKYCRequestFromDb(data)
  },

  async getByToken(token: string): Promise<KYCRequest | null> {
    const { data, error } = await supabase
      .from('kyc_requests')
      .select(`
        *,
        client:clients(*),
        generated_by_user:users!generated_by(*),
        submission:kyc_submissions(*)
      `)
      .eq('token', token)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return mapKYCRequestFromDb(data)
  },

  async getByClientId(clientId: string): Promise<KYCRequest[]> {
    const { data, error } = await supabase
      .from('kyc_requests')
      .select(`
        *,
        client:clients(*),
        generated_by_user:users!generated_by(*),
        submission:kyc_submissions(*)
      `)
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return (data || []).map(mapKYCRequestFromDb)
  },

  async create(requestData: KYCRequestCreate, generatedBy: string): Promise<KYCRequest> {
    const token = generateKYCToken()
    const expiresAt = requestData.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
    
    const { data, error } = await supabase
      .from('kyc_requests')
      .insert({
        client_id: requestData.clientId,
        generated_by: generatedBy,
        token,
        expires_at: expiresAt,
        status: 'pending'
      })
      .select(`
        *,
        client:clients(*),
        generated_by_user:users!generated_by(*)
      `)
      .single()
    
    if (error) throw error
    return mapKYCRequestFromDb(data)
  },

  async updateStatus(id: string, status: KYCStatus): Promise<KYCRequest> {
    const { data, error } = await supabase
      .from('kyc_requests')
      .update({ status })
      .eq('id', id)
      .select(`
        *,
        client:clients(*),
        generated_by_user:users!generated_by(*),
        submission:kyc_submissions(*)
      `)
      .single()
    
    if (error) throw error
    return mapKYCRequestFromDb(data)
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('kyc_requests')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async getStats(): Promise<{
    total: number;
    pending: number;
    submitted: number;
    reviewed: number;
    approved: number;
    rejected: number;
  }> {
    const { data, error } = await supabase
      .from('kyc_requests')
      .select('status')
    
    if (error) throw error
    
    const total = data?.length || 0
    const pending = data?.filter(req => req.status === 'pending').length || 0
    const submitted = data?.filter(req => req.status === 'submitted').length || 0
    const reviewed = data?.filter(req => req.status === 'reviewed').length || 0
    const approved = data?.filter(req => req.status === 'approved').length || 0
    const rejected = data?.filter(req => req.status === 'rejected').length || 0
    
    return { total, pending, submitted, reviewed, approved, rejected }
  }
}

export const kycSubmissionService = {
  async getAll(): Promise<KYCSubmission[]> {
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select(`
        *,
        client:clients(*),
        kyc_request:kyc_requests(*)
      `)
      .order('submitted_at', { ascending: false })
    
    if (error) throw error
    return (data || []).map(mapKYCSubmissionFromDb)
  },

  async getById(id: string): Promise<KYCSubmission | null> {
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select(`
        *,
        client:clients(*),
        kyc_request:kyc_requests(*)
      `)
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return mapKYCSubmissionFromDb(data)
  },

  async getByKYCRequestId(kycRequestId: string): Promise<KYCSubmission | null> {
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select(`
        *,
        client:clients(*),
        kyc_request:kyc_requests(*)
      `)
      .eq('kyc_request_id', kycRequestId)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return mapKYCSubmissionFromDb(data)
  },

  async getByClientId(clientId: string): Promise<KYCSubmission[]> {
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select(`
        *,
        client:clients(*),
        kyc_request:kyc_requests(*)
      `)
      .eq('client_id', clientId)
      .order('submitted_at', { ascending: false })
    
    if (error) throw error
    return (data || []).map(mapKYCSubmissionFromDb)
  },

  async create(submissionData: KYCSubmissionCreate): Promise<KYCSubmission> {
    // Get client IP and user agent from request headers (if available)
    const ipAddress = '127.0.0.1' // This would be populated from request in a real server environment
    const userAgent = navigator?.userAgent || 'Unknown'
    
    // First, get the KYC request to obtain the client_id
    const { data: kycRequest, error: kycError } = await supabase
      .from('kyc_requests')
      .select('client_id')
      .eq('id', submissionData.kycRequestId)
      .single()
    
    if (kycError) throw kycError
    if (!kycRequest) throw new Error('KYC request not found')
    
    const { data, error } = await supabase
      .from('kyc_submissions')
      .insert({
        kyc_request_id: submissionData.kycRequestId,
        client_id: kycRequest.client_id,
        business_name: submissionData.businessName,
        primary_contact_person: submissionData.primaryContactPerson,
        designation_role: submissionData.designationRole || null,
        email_address: submissionData.emailAddress || null,
        phone_number: submissionData.phoneNumber || null,
        physical_address: submissionData.physicalAddress || null,
        postal_address: submissionData.postalAddress || null,
        social_media_handles: submissionData.socialMediaHandles || null,
        background_description: submissionData.backgroundDescription || null,
        services_offered: submissionData.servicesOffered || null,
        achievements_statistics: submissionData.achievementsStatistics || null,
        logo_url: submissionData.logoUrl || null,
        photos_urls: submissionData.photosUrls || null,
        branded_materials: submissionData.brandedMaterials || null,
        has_content_stories: submissionData.hasContentStories || false,
        content_links: submissionData.contentLinks || null,
        mission_statement: submissionData.missionStatement || null,
        vision_statement: submissionData.visionStatement || null,
        core_values: submissionData.coreValues || null,
        preferred_domain_name: submissionData.preferredDomainName || null,
        preferred_domain_extension: submissionData.preferredDomainExtension || 'com',
        domain_extension_other: submissionData.domainExtensionOther || null,
        hosting_preference: submissionData.hostingPreference || 'techcore_hosted',
        hosting_credentials: submissionData.hostingCredentials || null,
        poc_full_name: submissionData.pocFullName || null,
        poc_phone_email: submissionData.pocPhoneEmail || null,
        poc_position_role: submissionData.pocPositionRole || null,
        has_management_team: submissionData.hasManagementTeam || false,
        management_team_details: submissionData.managementTeamDetails || null,
        wants_maintenance_package: submissionData.wantsMaintenancePackage || false,
        primary_color: submissionData.primaryColor || null,
        secondary_color: submissionData.secondaryColor || null,
        accent_color: submissionData.accentColor || null,
        background_color: submissionData.backgroundColor || null,
        visual_theme: submissionData.visualTheme || null,
        objectives: submissionData.objectives || null,
        additional_notes: submissionData.additionalNotes || null,
        special_features: submissionData.specialFeatures || null,
        ip_address: ipAddress,
        user_agent: userAgent
      })
      .select(`
        *,
        client:clients(*),
        kyc_request:kyc_requests(*)
      `)
      .single()
    
    if (error) throw error
    return mapKYCSubmissionFromDb(data)
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('kyc_submissions')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// KYC mapping functions
const mapKYCRequestFromDb = (dbRequest: any): KYCRequest => {
  return {
    id: dbRequest.id,
    clientId: dbRequest.client_id,
    generatedBy: dbRequest.generated_by,
    token: dbRequest.token,
    expiresAt: dbRequest.expires_at,
    status: dbRequest.status as KYCStatus,
    createdAt: dbRequest.created_at,
    updatedAt: dbRequest.updated_at,
    client: dbRequest.client || undefined,
    generatedByUser: dbRequest.generated_by_user ? {
      id: dbRequest.generated_by_user.id,
      email: dbRequest.generated_by_user.email,
      name: dbRequest.generated_by_user.name,
      roles: Array.isArray(dbRequest.generated_by_user.roles) ? dbRequest.generated_by_user.roles : [dbRequest.generated_by_user.role],
      isActive: dbRequest.generated_by_user.is_active,
      createdAt: dbRequest.generated_by_user.created_at
    } : undefined,
    submission: dbRequest.submission ? mapKYCSubmissionFromDb(dbRequest.submission) : undefined
  }
}

const mapKYCSubmissionFromDb = (dbSubmission: any): KYCSubmission => {
  return {
    id: dbSubmission.id,
    kycRequestId: dbSubmission.kyc_request_id,
    clientId: dbSubmission.client_id,
    businessName: dbSubmission.business_name,
    primaryContactPerson: dbSubmission.primary_contact_person,
    designationRole: dbSubmission.designation_role || undefined,
    emailAddress: dbSubmission.email_address || undefined,
    phoneNumber: dbSubmission.phone_number || undefined,
    physicalAddress: dbSubmission.physical_address || undefined,
    postalAddress: dbSubmission.postal_address || undefined,
    socialMediaHandles: dbSubmission.social_media_handles || undefined,
    backgroundDescription: dbSubmission.background_description || undefined,
    servicesOffered: dbSubmission.services_offered || undefined,
    achievementsStatistics: dbSubmission.achievements_statistics || undefined,
    logoUrl: dbSubmission.logo_url || undefined,
    photosUrls: dbSubmission.photos_urls || undefined,
    brandedMaterials: dbSubmission.branded_materials || undefined,
    hasContentStories: dbSubmission.has_content_stories || false,
    contentLinks: dbSubmission.content_links || undefined,
    missionStatement: dbSubmission.mission_statement || undefined,
    visionStatement: dbSubmission.vision_statement || undefined,
    coreValues: dbSubmission.core_values || undefined,
    preferredDomainName: dbSubmission.preferred_domain_name || undefined,
    preferredDomainExtension: dbSubmission.preferred_domain_extension as DomainExtension,
    domainExtensionOther: dbSubmission.domain_extension_other || undefined,
    hostingPreference: dbSubmission.hosting_preference as HostingPreference,
    hostingCredentials: dbSubmission.hosting_credentials || undefined,
    pocFullName: dbSubmission.poc_full_name || undefined,
    pocPhoneEmail: dbSubmission.poc_phone_email || undefined,
    pocPositionRole: dbSubmission.poc_position_role || undefined,
    hasManagementTeam: dbSubmission.has_management_team || false,
    managementTeamDetails: dbSubmission.management_team_details || undefined,
    wantsMaintenancePackage: dbSubmission.wants_maintenance_package || false,
    primaryColor: dbSubmission.primary_color || undefined,
    secondaryColor: dbSubmission.secondary_color || undefined,
    accentColor: dbSubmission.accent_color || undefined,
    backgroundColor: dbSubmission.background_color || undefined,
    visualTheme: dbSubmission.visual_theme || undefined,
    objectives: dbSubmission.objectives || undefined,
    additionalNotes: dbSubmission.additional_notes || undefined,
    specialFeatures: dbSubmission.special_features || undefined,
    submittedAt: dbSubmission.submitted_at || undefined,
    ipAddress: dbSubmission.ip_address || undefined,
    userAgent: dbSubmission.user_agent || undefined,
    createdAt: dbSubmission.created_at,
    updatedAt: dbSubmission.updated_at,
    client: dbSubmission.client || undefined,
    kycRequest: dbSubmission.kyc_request || undefined
  }
}
