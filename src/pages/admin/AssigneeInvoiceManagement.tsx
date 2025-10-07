import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/utils/currency';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Plus, 
  Search,
  FileText,
  Download,
  Eye,
  Edit,
  Trash2,
  Check,
  X,
  Calendar,
  DollarSign,
  Users,
  Filter
} from 'lucide-react';
import { assigneeInvoiceService, projectAssigneeService } from '@/services/database-freelancer';
import type { AssigneeInvoice, ProjectAssignee, User } from '@/types';

const AssigneeInvoiceManagement = () => {
  const { users } = useAuth();
  
  const [invoices, setInvoices] = useState<AssigneeInvoice[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<AssigneeInvoice | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [availableAssignees, setAvailableAssignees] = useState<ProjectAssignee[]>([]);
  
  const [newInvoice, setNewInvoice] = useState({
    assigneeId: '',
    amount: 0,
    dueDate: '',
    notes: '',
    status: 'draft' as 'draft' | 'sent' | 'paid' | 'cancelled'
  });
  
  // Load all assignee invoices
  const loadInvoices = async () => {
    setLoading(true);
    try {
      const data = await assigneeInvoiceService.getAll();
      setInvoices(data);
    } catch (error) {
      console.error('Error loading assignee invoices:', error);
      toast({
        title: "Error",
        description: "Failed to load assignee invoices",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Load available assignees (those with unpaid assignments)
  const loadAvailableAssignees = async () => {
    try {
      const data = await projectAssigneeService.getUnpaidAssignees();
      setAvailableAssignees(data);
    } catch (error) {
      console.error('Error loading available assignees:', error);
    }
  };
  
  useEffect(() => {
    loadInvoices();
  }, []);
  
  useEffect(() => {
    if (isAddDialogOpen) {
      loadAvailableAssignees();
    }
  }, [isAddDialogOpen]);
  
  // Helper function to get user name by ID - MOVED BEFORE IT'S USED
  const getUserName = (userId: string): string => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  };
  
  // Filter invoices based on search term and status filter
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      invoice.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getUserName(invoice.user_id)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.notes?.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  // Helper function to get status badge color
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const handleAddInvoice = async () => {
    if (!newInvoice.assigneeId || !newInvoice.dueDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // Create the invoice
      await assigneeInvoiceService.create({
        user_id: newInvoice.assigneeId,
        amount: newInvoice.amount,
        due_date: newInvoice.dueDate,
        notes: newInvoice.notes,
        status: newInvoice.status,
        invoice_date: new Date().toISOString().split('T')[0]
      });
      
      toast({
        title: "Success",
        description: "Assignee invoice created successfully",
      });
      
      // Reset form and close dialog
      setNewInvoice({
        assigneeId: '',
        amount: 0,
        dueDate: '',
        notes: '',
        status: 'draft'
      });
      
      setIsAddDialogOpen(false);
      
      // Reload invoices
      loadInvoices();
    } catch (error) {
      console.error('Error creating assignee invoice:', error);
      toast({
        title: "Error",
        description: "Failed to create assignee invoice",
        variant: "destructive",
      });
    }
  };
  
  const handleViewInvoice = (invoice: AssigneeInvoice) => {
    setSelectedInvoice(invoice);
    setIsViewDialogOpen(true);
  };
  
  const handleUpdateStatus = async (invoiceId: string, newStatus: 'draft' | 'sent' | 'paid' | 'cancelled') => {
    try {
      await assigneeInvoiceService.updateStatus(invoiceId, newStatus);
      
      toast({
        title: "Success",
        description: `Invoice status updated to ${newStatus}`,
      });
      
      // Update local state
      setInvoices(prev => 
        prev.map(inv => 
          inv.id === invoiceId ? { ...inv, status: newStatus } : inv
        )
      );
      
      // Update selected invoice if viewing
      if (selectedInvoice && selectedInvoice.id === invoiceId) {
        setSelectedInvoice({ ...selectedInvoice, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating invoice status:', error);
      toast({
        title: "Error",
        description: "Failed to update invoice status",
        variant: "destructive",
      });
    }
  };
  
  const handleDeleteInvoice = async (invoiceId: string) => {
    if (window.confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) {
      try {
        await assigneeInvoiceService.delete(invoiceId);
        
        toast({
          title: "Success",
          description: "Invoice deleted successfully",
        });
        
        // Update local state
        setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
        
        // Close dialog if viewing the deleted invoice
        if (selectedInvoice && selectedInvoice.id === invoiceId) {
          setIsViewDialogOpen(false);
        }
      } catch (error) {
        console.error('Error deleting invoice:', error);
        toast({
          title: "Error",
          description: "Failed to delete invoice",
          variant: "destructive",
        });
      }
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Assignee Invoice Management</h1>
          <p className="text-muted-foreground">Create and manage invoices for project assignees</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Invoice
          </Button>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Assignee Invoice</DialogTitle>
              <DialogDescription>
                Create a new invoice for a project assignee.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="assignee">Assignee *</Label>
                <Select
                  value={newInvoice.assigneeId}
                  onValueChange={(value) => setNewInvoice({ ...newInvoice, assigneeId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {users
                      .filter(user => user.roles?.includes('tasker'))
                      .map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="amount">Amount *</Label>
                <Input
                  id="amount"
                  type="number"
                  value={newInvoice.amount || ''}
                  onChange={(e) => setNewInvoice({ ...newInvoice, amount: Number(e.target.value) })}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={newInvoice.dueDate}
                  onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={newInvoice.notes}
                  onChange={(e) => setNewInvoice({ ...newInvoice, notes: e.target.value })}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={newInvoice.status}
                  onValueChange={(value: 'draft' | 'sent' | 'paid' | 'cancelled') => 
                    setNewInvoice({ ...newInvoice, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddInvoice}>Create Invoice</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by invoice number, assignee name, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="w-full sm:w-[200px]">
              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>Assignee Invoices</CardTitle>
          <CardDescription>
            {filteredInvoices.length} {filteredInvoices.length === 1 ? 'invoice' : 'invoices'} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No invoices found. Create a new invoice to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>{invoice.invoice_number}</TableCell>
                    <TableCell>{getUserName(invoice.user_id)}</TableCell>
                    <TableCell>{formatCurrency(invoice.amount, 'USD')}</TableCell>
                    <TableCell>{new Date(invoice.due_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleViewInvoice(invoice)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        
                        {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleUpdateStatus(invoice.id, 'paid')}
                          >
                            <Check className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                        
                        {invoice.status === 'draft' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteInvoice(invoice.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* View Invoice Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
            <DialogDescription>
              View complete invoice information and manage status.
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Invoice #{selectedInvoice.invoice_number}</h3>
                  <p className="text-sm text-muted-foreground">
                    Created: {new Date(selectedInvoice.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge className={getStatusColor(selectedInvoice.status)}>
                  {selectedInvoice.status.charAt(0).toUpperCase() + selectedInvoice.status.slice(1)}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Assignee</Label>
                  <p className="text-sm text-muted-foreground">
                    {getUserName(selectedInvoice.user_id)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Amount</Label>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(selectedInvoice.amount, 'USD')}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Invoice Date</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedInvoice.invoice_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Due Date</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedInvoice.due_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              {selectedInvoice.notes && (
                <div>
                  <Label className="text-sm font-medium">Notes</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedInvoice.notes}
                  </p>
                </div>
              )}
              
              {selectedInvoice.payment_date && (
                <div>
                  <Label className="text-sm font-medium">Payment Date</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedInvoice.payment_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              <div className="border-t pt-4">
                <Label className="text-sm font-medium">Update Status</Label>
                <div className="flex items-center gap-2 mt-2">
                  {selectedInvoice.status !== 'draft' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedInvoice.id, 'draft')}
                    >
                      Mark as Draft
                    </Button>
                  )}
                  
                  {selectedInvoice.status !== 'sent' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedInvoice.id, 'sent')}
                    >
                      Mark as Sent
                    </Button>
                  )}
                  
                  {selectedInvoice.status !== 'paid' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedInvoice.id, 'paid')}
                    >
                      Mark as Paid
                    </Button>
                  )}
                  
                  {selectedInvoice.status !== 'cancelled' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedInvoice.id, 'cancelled')}
                    >
                      Mark as Cancelled
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AssigneeInvoiceManagement;
