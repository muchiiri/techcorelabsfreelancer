import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Receipt, CreditCard, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDocuments } from '@/contexts/DocumentContext';
import { useCRM } from '@/contexts/CRMContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/hooks/use-toast';
import InvoiceForm from '@/components/admin/InvoiceForm';
import ReceiptForm from '@/components/admin/ReceiptForm';
import { formatCurrency, type Currency } from '@/utils/currency';
import { exportInvoiceToPDF } from '@/utils/pdfExport';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const InvoiceManagement: React.FC = () => {
  const { invoices, deleteInvoice, updateInvoice } = useDocuments();
  const { clients } = useCRM();
  const { companySettings, getLogoUrl } = useSettings();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReceiptFormOpen, setIsReceiptFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<string | null>(null);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unpaid':
        return 'bg-red-100 text-red-800';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'overdue':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Unknown Client';
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'paid') return false;
    return new Date(dueDate) < new Date();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteInvoice(id);
      toast({
        title: 'Invoice deleted',
        description: 'The invoice has been successfully deleted.',
      });
    } catch (error) {
      console.error('Failed to delete invoice:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete invoice. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (id: string) => {
    setEditingInvoice(id);
    setIsFormOpen(true);
  };

  const handleMarkOverdue = async (id: string) => {
    try {
      await updateInvoice(id, { status: 'overdue' });
      toast({
        title: 'Invoice updated',
        description: 'Invoice marked as overdue.',
      });
    } catch (error) {
      console.error('Failed to mark invoice as overdue:', error);
      toast({
        title: 'Error',
        description: 'Failed to mark invoice as overdue. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleAddPayment = (invoiceId: string) => {
    setSelectedInvoiceForPayment(invoiceId);
    setIsReceiptFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingInvoice(null);
  };

  const handleCloseReceiptForm = () => {
    setIsReceiptFormOpen(false);
    setSelectedInvoiceForPayment(null);
  };

  const getRemainingAmount = (invoice: any) => {
    return invoice.total - invoice.paidAmount;
  };

  const handleExportPDF = (invoiceId: string) => {
    console.log('Exporting PDF for invoice ID:', invoiceId);
    const invoice = invoices.find(i => i.id === invoiceId);
    const client = clients.find(c => c.id === invoice?.clientId);
    
    console.log('Found invoice:', invoice);
    console.log('Found client:', client);
    
    if (invoice && client) {
      try {
        console.log('Attempting to export PDF...');
        exportInvoiceToPDF(invoice, client, companySettings, getLogoUrl());
        toast({
          title: 'PDF exported',
          description: 'Invoice PDF has been downloaded successfully.',
        });
      } catch (error) {
        console.error('PDF export error:', error);
        toast({
          title: 'Export failed',
          description: 'Failed to export invoice to PDF. Please try again.',
          variant: 'destructive',
        });
      }
    } else {
      console.error('Missing data - Invoice:', !!invoice, 'Client:', !!client);
      toast({
        title: 'Export failed',
        description: 'Invoice or client information not found.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Invoice Management</h1>
          <p className="text-muted-foreground">Create and manage invoices for your clients</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Invoice
        </Button>
      </div>

      {isFormOpen && (
        <InvoiceForm
          invoiceId={editingInvoice}
          onClose={handleCloseForm}
        />
      )}

      {isReceiptFormOpen && selectedInvoiceForPayment && (
        <ReceiptForm
          invoiceId={selectedInvoiceForPayment}
          onClose={handleCloseReceiptForm}
        />
      )}

      <div className="grid gap-4">
        {invoices.map((invoice) => {
          const overdueStatus = isOverdue(invoice.dueDate, invoice.status);
          const remainingAmount = getRemainingAmount(invoice);
          
          return (
            <Card key={invoice.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{invoice.invoiceId}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Client: {getClientName(invoice.clientId)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(overdueStatus ? 'overdue' : invoice.status)}>
                      {overdueStatus ? 'overdue' : invoice.status}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleExportPDF(invoice.id)}
                        title="Export to PDF"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(invoice.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Invoice</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the invoice.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(invoice.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="font-semibold text-lg">{formatCurrency(invoice.total, (invoice.currency || 'USD') as Currency)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Paid</p>
                    <p className="font-semibold text-green-600">{formatCurrency(invoice.paidAmount, (invoice.currency || 'USD') as Currency)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Remaining</p>
                    <p className="font-semibold text-red-600">{formatCurrency(remainingAmount, (invoice.currency || 'USD') as Currency)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className={`font-semibold ${overdueStatus ? 'text-red-600' : ''}`}>
                      {new Date(invoice.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-semibold">{new Date(invoice.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {invoice.status !== 'paid' && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleAddPayment(invoice.id)}
                    >
                      <CreditCard className="h-4 w-4 mr-1" />
                      Add Payment
                    </Button>
                  )}
                  {overdueStatus && invoice.status !== 'overdue' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkOverdue(invoice.id)}
                    >
                      Mark Overdue
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {invoices.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No invoices yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first invoice to get started
              </p>
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Invoice
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default InvoiceManagement;