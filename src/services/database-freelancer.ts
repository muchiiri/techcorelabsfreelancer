import { supabase } from '@/lib/supabase'
// Import projectService after it's been fully defined with all methods
import type { 
  ProjectAssignee, ProjectAssigneeInsert, ProjectAssigneeUpdate,
  AssigneeInvoice, AssigneeInvoiceInsert, AssigneeInvoiceUpdate,
  InvoiceProject, InvoiceProjectInsert, InvoiceProjectUpdate
} from './database'

// Project Assignee operations
export const projectAssigneeService = {
  async getAllUsers(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, roles')
        .order('name');
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.warn('Database connection unavailable for users. Using fallback data.', error);
      return [];
    }
  },
  async getAll(): Promise<ProjectAssignee[]> {
    try {
      const { data, error } = await supabase
        .from('project_assignees')
        .select(`
          *,
          users (
            id,
            name,
            email
          ),
          projects (
            id,
            project_code,
            name,
            description,
            client_id,
            status,
            start_date,
            end_date,
            budget,
            total_assignee_fees,
            profit,
            client_payment_status,
            currency
          )
        `)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Transform the data to match our frontend types
      const transformedData = data?.map(item => {
        return {
          ...item,
          id: item.id,
          projectId: item.project_id,
          userId: item.user_id,
          assigneeFee: item.assignee_fee || 0,
          isPaid: item.is_paid || false,
          paymentDate: item.payment_date,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
          user: item.users ? {
            id: item.users.id,
            name: item.users.name || 'Unknown User',
            email: item.users.email || ''
          } : undefined,
          project: item.projects ? {
            id: item.projects.id,
            projectCode: item.projects.project_code || '#A0000',
            name: item.projects.name || 'Unknown Project',
            description: item.projects.description || '',
            clientId: item.projects.client_id,
            status: item.projects.status || 'not-started',
            startDate: item.projects.start_date || '',
            endDate: item.projects.end_date || '',
            budget: item.projects.budget || 0,
            totalCost: item.projects.total_assignee_fees || 0,
            totalPaid: item.projects.client_payment_status === 'paid' ? (item.projects.budget || 0) : 0,
            currency: item.projects.currency || 'USD'
          } : undefined
        };
      }) || [];
      
      return transformedData;
    } catch (error) {
      console.warn('Database connection unavailable for assignees. Using fallback data.');
      return []
    }
  },

  async getByProjectId(projectId: string): Promise<ProjectAssignee[]> {
    if (!projectId) {
      console.error('getByProjectId called with undefined projectId');
      return [];
    }
    
    try {
      const { data, error } = await supabase
        .from('project_assignees')
        .select(`
          *,
          users (
            id,
            name,
            email
          )
        `)
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Transform the data to match our frontend types
      const transformedData = data?.map(item => {
        return {
          ...item,
          id: item.id,
          projectId: item.project_id,
          userId: item.user_id,
          assigneeFee: item.assignee_fee,
          isPaid: item.is_paid,
          paymentDate: item.payment_date,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
          user: item.users ? {
            id: item.users.id,
            name: item.users.name,
            email: item.users.email
          } : undefined
        };
      }) || [];
      
      return transformedData;
    } catch (error) {
      console.error('Error in getByProjectId:', error);
    }
  },

  async getByUserId(userId: string): Promise<ProjectAssignee[]> {
    if (!userId) {
      console.error('getByUserId called with undefined userId');
      return [];
    }
    
    try {
      const { data, error } = await supabase
        .from('project_assignees')
        .select(`
          *,
          projects (
            id,
            project_code,
            name,
            description,
            client_id,
            status,
            budget,
            currency,
            progress,
            start_date,
            end_date,
            created_at,
            updated_at
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Get all project IDs to fetch tasks
      const projectIds = data?.map(item => item.project_id).filter(Boolean) || [];
      
      // Fetch tasks for all projects
      let tasksMap: Record<string, any[]> = {};
      if (projectIds.length > 0) {
        const { data: tasksData } = await supabase
          .from('tasks')
          .select('*')
          .in('project_id', projectIds);
        
        // Group tasks by project_id
        tasksData?.forEach(task => {
          if (!tasksMap[task.project_id]) {
            tasksMap[task.project_id] = [];
          }
          tasksMap[task.project_id].push({
            id: task.id,
            projectId: task.project_id,
            title: task.title,
            description: task.description,
            status: task.status === 'completed' ? 'done' : 'todo',
            priority: task.priority,
            dueDate: task.due_date,
            createdAt: task.created_at,
            updatedAt: task.updated_at
          });
        });
      }
      
      // Transform the data to match our frontend types
      const transformedData = data?.map(item => {
        return {
          ...item,
          id: item.id,
          projectId: item.project_id,
          userId: item.user_id,
          assigneeFee: item.assignee_fee || 0,
          isPaid: item.is_paid || false,
          paymentDate: item.payment_date,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
          project: item.projects ? {
            id: item.projects.id,
            projectCode: item.projects.project_code || '#A0000',
            name: item.projects.name || 'Unnamed Project',
            description: item.projects.description || '',
            clientId: item.projects.client_id,
            status: item.projects.status || 'not-started',
            budget: item.projects.budget || 0,
            currency: item.projects.currency || 'USD',
            progress: item.projects.progress || 0,
            startDate: item.projects.start_date,
            endDate: item.projects.end_date,
            tasks: tasksMap[item.projects.id] || [],
            projectType: 'website', // Default value
            numberOfPages: 0, // Default value
            assignees: [], // Default value
            totalAssigneeFees: 0, // Default value
            profit: 0, // Default value
            clientPaymentStatus: 'pending', // Default value
            assigneePaymentStatus: 'pending', // Default value
            createdAt: item.projects.created_at,
            updatedAt: item.projects.updated_at
          } : undefined
        };
      }) || [];
      
      return transformedData;
    } catch (error) {
      console.error('Error in getByUserId:', error);
      throw error;
    }
  },

  async getById(id: string): Promise<ProjectAssignee | null> {
    const { data, error } = await supabase
      .from('project_assignees')
      .select(`
        *,
        users (
          id,
          name,
          email
        ),
        projects (
          id,
          name,
          client_id,
          status
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(assignee: ProjectAssigneeInsert): Promise<ProjectAssignee> {
    const { data, error } = await supabase
      .from('project_assignees')
      .insert(assignee)
      .select()
      .single()
    
    if (error) throw error

    // Update project financials after adding assignee
    await this.updateProjectFinancials(assignee.project_id)
    
    return data
  },

  async update(id: string, updates: ProjectAssigneeUpdate): Promise<ProjectAssignee> {
    const { data: existing } = await supabase
      .from('project_assignees')
      .select('project_id')
      .eq('id', id)
      .single()
    
    const { data, error } = await supabase
      .from('project_assignees')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error

    // Update project financials after updating assignee
    if (existing) {
      await this.updateProjectFinancials(existing.project_id)
    }
    
    return data
  },

  async delete(id: string): Promise<void> {
    const { data: existing } = await supabase
      .from('project_assignees')
      .select('project_id')
      .eq('id', id)
      .single()
    
    const { error } = await supabase
      .from('project_assignees')
      .delete()
      .eq('id', id)
    
    if (error) throw error

    // Update project financials after removing assignee
    if (existing) {
      await this.updateProjectFinancials(existing.project_id)
    }
  },

  async markAsPaid(id: string, paymentDate: string): Promise<ProjectAssignee> {
    const { data, error } = await supabase
      .from('project_assignees')
      .update({
        is_paid: true,
        payment_date: paymentDate
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },
  
  // Helper method to update project financials
  async updateProjectFinancials(projectId: string): Promise<void> {
    // Get all assignees for this project
    const { data: assignees, error: assigneesError } = await supabase
      .from('project_assignees')
      .select('assignee_fee')
      .eq('project_id', projectId)
    
    if (assigneesError) throw assigneesError
    
    // Calculate total assignee fees
    const totalAssigneeFees = assignees?.reduce((sum, assignee) => sum + (assignee.assignee_fee || 0), 0) || 0
    
    // Get project budget
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('budget')
      .eq('id', projectId)
      .single()
    
    if (projectError) throw projectError
    
    // Calculate profit
    const budget = project?.budget || 0
    const profit = budget - totalAssigneeFees
    
    // Update project with financial data
    const { error } = await supabase
      .from('projects')
      .update({
        total_assignee_fees: totalAssigneeFees,
        profit: profit
      })
      .eq('id', projectId)
    
    if (error) throw error
  },
  
  // Get assignees that haven't been paid yet
  async getUnpaidAssignees(): Promise<ProjectAssignee[]> {
    const { data, error } = await supabase
      .from('project_assignees')
      .select(`
        *,
        users (
          id,
          name,
          email
        ),
        projects (
          id,
          name,
          client_id,
          status
        )
      `)
      .eq('is_paid', false)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }
}

// Assignee Invoice operations
export const assigneeInvoiceService = {
  async getAll(): Promise<AssigneeInvoice[]> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .select(`
        *,
        users!assignee_id (
          id,
          name,
          email
        ),
        projects (
          id,
          name,
          client_id,
          status
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getByAssigneeId(assigneeId: string): Promise<AssigneeInvoice[]> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .select(`
        *,
        projects (
          id,
          name,
          client_id,
          status
        )
      `)
      .eq('assignee_id', assigneeId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getByProjectId(projectId: string): Promise<AssigneeInvoice[]> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .select(`
        *,
        users!assignee_id (
          id,
          name,
          email
        )
      `)
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<AssigneeInvoice | null> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .select(`
        *,
        users!assignee_id (
          id,
          name,
          email
        ),
        projects (
          id,
          name,
          client_id,
          status
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async create(invoice: AssigneeInvoiceInsert): Promise<AssigneeInvoice> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .insert(invoice)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: AssigneeInvoiceUpdate): Promise<AssigneeInvoice> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('assignee_invoices')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async markAsPaid(id: string, paymentDate: string): Promise<AssigneeInvoice> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .update({
        status: 'paid',
        payment_date: paymentDate
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error

    // Also mark the related project assignee as paid
    if (data) {
      const { error: assigneeError } = await supabase
        .from('project_assignees')
        .update({
          is_paid: true,
          payment_date: paymentDate
        })
        .eq('project_id', data.project_id)
        .eq('user_id', data.assignee_id)
      
      if (assigneeError) throw assigneeError
    }
    
    return data
  },
  
  // Update invoice status
  async updateStatus(id: string, status: 'draft' | 'sent' | 'paid' | 'cancelled'): Promise<AssigneeInvoice> {
    const { data, error } = await supabase
      .from('assignee_invoices')
      .update({ status })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    
    // If marking as paid, also update the project assignee
    if (status === 'paid' && data) {
      const paymentDate = new Date().toISOString().split('T')[0]
      const { error: assigneeError } = await supabase
        .from('project_assignees')
        .update({
          is_paid: true,
          payment_date: paymentDate
        })
        .eq('project_id', data.project_id)
        .eq('user_id', data.assignee_id)
      
      if (assigneeError) throw assigneeError
    }
    
    return data
  }
}

// Invoice Project operations (for multi-project invoices)
export const invoiceProjectService = {
  async getByInvoiceId(invoiceId: string): Promise<InvoiceProject[]> {
    const { data, error } = await supabase
      .from('invoice_projects')
      .select(`
        *,
        projects (
          id,
          name,
          client_id,
          status,
          budget,
          currency
        )
      `)
      .eq('invoice_id', invoiceId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getByProjectId(projectId: string): Promise<InvoiceProject[]> {
    const { data, error } = await supabase
      .from('invoice_projects')
      .select(`
        *,
        invoices (
          id,
          invoice_id,
          client_id,
          status,
          total,
          currency
        )
      `)
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async create(invoiceProject: InvoiceProjectInsert): Promise<InvoiceProject> {
    const { data, error } = await supabase
      .from('invoice_projects')
      .insert(invoiceProject)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async delete(invoiceId: string, projectId: string): Promise<void> {
    const { error } = await supabase
      .from('invoice_projects')
      .delete()
      .eq('invoice_id', invoiceId)
      .eq('project_id', projectId)
    
    if (error) throw error
  }
}
