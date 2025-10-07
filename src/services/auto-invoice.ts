import { projectService, projectAssigneeService } from './database-freelancer';
import { assigneeInvoiceService } from './database-freelancer';
import type { Project, ProjectAssignee } from '@/types';

/**
 * Auto-invoice service for handling automatic invoice creation
 * when projects are completed
 */
export const autoInvoiceService = {
  /**
   * Check if a project should trigger auto-invoice creation
   * This is called when a project status is updated to 'completed'
   */
  async checkProjectForAutoInvoice(projectId: string): Promise<void> {
    try {
      // Get project details
      const project = await projectService.getById(projectId);
      
      // Only proceed if project is completed
      if (project?.status !== 'completed') {
        return;
      }
      
      // Get all assignees for this project
      const assignees = await projectAssigneeService.getByProjectId(projectId);
      
      // Group assignees by user_id to create one invoice per user
      const assigneesByUser = this.groupAssigneesByUser(assignees);
      
      // Create invoices for each user
      for (const userId in assigneesByUser) {
        await this.createInvoiceForUser(userId, assigneesByUser[userId], project);
      }
    } catch (error) {
      console.error('Error in auto-invoice creation:', error);
      throw error;
    }
  },
  
  /**
   * Group project assignees by user ID
   */
  groupAssigneesByUser(assignees: ProjectAssignee[]): Record<string, ProjectAssignee[]> {
    return assignees.reduce((acc, assignee) => {
      // Skip already paid assignees
      if (assignee.is_paid) {
        return acc;
      }
      
      const userId = assignee.user_id;
      if (!acc[userId]) {
        acc[userId] = [];
      }
      acc[userId].push(assignee);
      return acc;
    }, {} as Record<string, ProjectAssignee[]>);
  },
  
  /**
   * Create an invoice for a specific user based on their project assignments
   */
  async createInvoiceForUser(
    userId: string, 
    assignees: ProjectAssignee[], 
    project: Project
  ): Promise<void> {
    // Calculate total amount for this user
    const totalAmount = assignees.reduce((sum, assignee) => sum + assignee.assignee_fee, 0);
    
    if (totalAmount <= 0) {
      return; // Skip if no fees to invoice
    }
    
    // Set due date to 14 days from now
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    
    // Create the invoice
    const invoice = await assigneeInvoiceService.create({
      user_id: userId,
      amount: totalAmount,
      invoice_date: new Date().toISOString().split('T')[0],
      due_date: dueDate.toISOString().split('T')[0],
      status: 'draft',
      notes: `Auto-generated invoice for completed project: ${project.name}`
    });
    
    // Mark all assignees as paid and link them to this invoice
    for (const assignee of assignees) {
      await projectAssigneeService.update(assignee.id, {
        is_paid: true,
        payment_date: new Date().toISOString().split('T')[0],
        invoice_id: invoice.id
      });
    }
  }
};

export default autoInvoiceService;
