import { autoInvoiceService } from './auto-invoice';

/**
 * Service to handle project status changes and trigger appropriate actions
 */
export const projectStatusHandler = {
  /**
   * Handle project status change
   * @param projectId The project ID
   * @param oldStatus Previous project status
   * @param newStatus New project status
   */
  async handleStatusChange(projectId: string, oldStatus: string, newStatus: string): Promise<void> {
    try {
      // If project is newly completed, trigger auto-invoice creation
      if (newStatus === 'completed' && oldStatus !== 'completed') {
        await this.handleProjectCompletion(projectId);
      }
    } catch (error) {
      console.error('Error handling project status change:', error);
      throw error;
    }
  },

  /**
   * Handle actions when a project is marked as completed
   */
  async handleProjectCompletion(projectId: string): Promise<void> {
    try {
      // Create auto-invoices for project assignees
      await autoInvoiceService.checkProjectForAutoInvoice(projectId);
    } catch (error) {
      console.error('Error handling project completion:', error);
      throw error;
    }
  }
};

export default projectStatusHandler;
