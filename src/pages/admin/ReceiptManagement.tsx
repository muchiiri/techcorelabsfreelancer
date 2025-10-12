import React, { useState } from 'react';
import { Plus, Edit, Trash2, Receipt as ReceiptIcon, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDocuments } from '@/contexts/DocumentContext';
import { useCRM } from '@/contexts/CRMContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/hooks/use-toast';
import ReceiptForm from '@/components/admin/ReceiptForm';
import { formatCurrency, type Currency } from '@/utils/currency';
import { exportReceiptToPDF } from '@/utils/pdfExport';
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

const ReceiptManagement: React.FC = () => {
  const { receipts, invoices, deleteReceipt } = useDocuments();
  const { clients } = useCRM();
  const { companySettings, getLogoUrl } = useSettings();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case 'cash':
        return 'bg-green-100 text-green-800';
      case 'check':
        return 'bg-blue-100 text-blue-800';
      case 'bank-transfer':
        return 'bg-purple-100 text-purple-800';
      case 'card':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Unknown Client';
  };

  const getInvoiceId = (invoiceId?: string) => {
    if (!invoiceId) return null;
    const invoice = invoices.find(inv => inv.id === invoiceId);
    return invoice ? invoice.invoiceId : 'Unknown Invoice';
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReceipt(id);
      toast({
        title: 'Receipt deleted',
        description: 'The receipt has been successfully deleted.',
      });
    } catch (error) {
      console.error('Failed to delete receipt:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete receipt. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleExportPDF = (receiptId: string) => {
    console.log('Exporting PDF for receipt ID:', receiptId);
    const receipt = receipts.find(r => r.id === receiptId);
    const invoice = receipt?.invoiceId ? invoices.find(i => i.id === receipt.invoiceId) : undefined;
    
    // Try to find client from receipt first, then from invoice if receipt has no clientId
    let client = receipt?.clientId ? clients.find(c => c.id === receipt.clientId) : undefined;
    if (!client && invoice?.clientId) {
      client = clients.find(c => c.id === invoice.clientId);
    }
    
    console.log('Found receipt:', receipt);
    console.log('Found client:', client);
    console.log('Found invoice:', invoice);
    
    if (receipt && client) {
      try {
        console.log('Attempting to export PDF...');
        exportReceiptToPDF(receipt, client, invoice, companySettings, getLogoUrl());
        toast({
          title: 'PDF exported',
          description: 'Receipt PDF has been downloaded successfully.',
        });
      } catch (error) {
        console.error('PDF export error:', error);
        toast({
          title: 'Export failed',
          description: 'Failed to export receipt to PDF. Please try again.',
          variant: 'destructive',
        });
      }
    } else {
      console.error('Missing data - Receipt:', !!receipt, 'Client:', !!client, 'Invoice:', !!invoice);
      toast({
        title: 'Export failed',
        description: 'Receipt or client information not found.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Receipt Management</h1>
          <p className="text-muted-foreground">Track and manage payment receipts</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Receipt
        </Button>
      </div>

      {isFormOpen && (
        <ReceiptForm onClose={() => setIsFormOpen(false)} />
      )}

      <div className="grid gap-4">
        {receipts.map((receipt) => (
          <Card key={receipt.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{receipt.receiptId}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Client: {getClientName(receipt.clientId)}
                  </p>
                  {receipt.invoiceId && (
                    <p className="text-sm text-muted-foreground">
                      Invoice: {getInvoiceId(receipt.invoiceId)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getPaymentMethodColor(receipt.paymentMethod)}>
                    {receipt.paymentMethod.replace('-', ' ')}
                  </Badge>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleExportPDF(receipt.id)}
                      title="Export to PDF"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Receipt</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the receipt.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(receipt.id)}>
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-semibold text-lg text-green-600">
                    {formatCurrency(receipt.amount, (receipt.currency || 'USD') as Currency)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Date</p>
                  <p className="font-semibold">
                    {new Date(receipt.paymentDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reference Number</p>
                  <p className="font-semibold">
                    {receipt.referenceNumber || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="font-semibold">
                    {new Date(receipt.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {receipt.notes && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-1">Notes:</p>
                  <p className="text-sm bg-muted p-2 rounded">{receipt.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {receipts.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <ReceiptIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No receipts yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first payment receipt to get started
              </p>
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Receipt
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ReceiptManagement;