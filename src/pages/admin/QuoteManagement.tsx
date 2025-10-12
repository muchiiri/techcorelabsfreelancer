import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, FileText, Send, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDocuments } from '@/contexts/DocumentContext';
import { useCRM } from '@/contexts/CRMContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/hooks/use-toast';
import QuoteForm from '@/components/admin/QuoteForm';
import { formatCurrency, type Currency } from '@/utils/currency';
import { exportQuoteToPDF } from '@/utils/pdfExport';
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

const QuoteManagement: React.FC = () => {
  const { quotes, deleteQuote, updateQuote, convertQuoteToInvoice } = useDocuments();
  const { clients } = useCRM();
  const { companySettings, getLogoUrl } = useSettings();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Unknown Client';
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteQuote(id);
      toast({
        title: 'Quote deleted',
        description: 'The quote has been successfully deleted.',
      });
    } catch (error) {
      console.error('Failed to delete quote:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete quote. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (id: string) => {
    setEditingQuote(id);
    setIsFormOpen(true);
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateQuote(id, { status: status as any });
      toast({
        title: 'Quote updated',
        description: `Quote status changed to ${status}.`,
      });
    } catch (error) {
      console.error('Failed to update quote status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update quote status. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleConvertToInvoice = async (quoteId: string) => {
    try {
      const invoiceId = await convertQuoteToInvoice(quoteId);
      if (invoiceId) {
        toast({
          title: 'Invoice created',
          description: 'Quote has been converted to an invoice.',
        });
      } else {
        toast({
          title: 'Error',
          description: 'Failed to convert quote to invoice.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error converting quote to invoice:', error);
      toast({
        title: 'Error',
        description: 'Failed to convert quote to invoice.',
        variant: 'destructive',
      });
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingQuote(null);
  };

  const handleExportPDF = (quoteId: string) => {
    console.log('Exporting PDF for quote ID:', quoteId);
    const quote = quotes.find(q => q.id === quoteId);
    const client = clients.find(c => c.id === quote?.clientId);
    
    console.log('Found quote:', quote);
    console.log('Found client:', client);
    
    if (quote && client) {
      try {
        console.log('Attempting to export PDF...');
        exportQuoteToPDF(quote, client, companySettings, getLogoUrl());
        toast({
          title: 'PDF exported',
          description: 'Quote PDF has been downloaded successfully.',
        });
      } catch (error) {
        console.error('PDF export error:', error);
        toast({
          title: 'Export failed',
          description: 'Failed to export quote to PDF. Please try again.',
          variant: 'destructive',
        });
      }
    } else {
      console.error('Missing data - Quote:', !!quote, 'Client:', !!client);
      toast({
        title: 'Export failed',
        description: 'Quote or client information not found.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quote Management</h1>
          <p className="text-muted-foreground">Create and manage quotes for your clients</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Quote
        </Button>
      </div>

      {isFormOpen && (
        <QuoteForm
          quoteId={editingQuote}
          onClose={handleCloseForm}
        />
      )}

      <div className="grid gap-4">
        {quotes.map((quote) => (
          <Card key={quote.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{quote.quoteId}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Client: {getClientName(quote.clientId)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(quote.status)}>
                    {quote.status}
                  </Badge>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleExportPDF(quote.id)}
                      title="Export to PDF"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(quote.id)}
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
                          <AlertDialogTitle>Delete Quote</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the quote.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(quote.id)}>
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
                  <p className="text-sm text-muted-foreground">Subtotal</p>
                  <p className="font-semibold">{formatCurrency(quote.subtotal, (quote.currency || 'USD') as Currency)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tax</p>
                  <p className="font-semibold">{formatCurrency(quote.taxAmount, (quote.currency || 'USD') as Currency)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="font-semibold text-lg">{formatCurrency(quote.total, (quote.currency || 'USD') as Currency)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Valid Until</p>
                  <p className="font-semibold">{new Date(quote.validUntil).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                {quote.status === 'draft' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusUpdate(quote.id, 'sent')}
                  >
                    <Send className="h-4 w-4 mr-1" />
                    Send Quote
                  </Button>
                )}
                {quote.status === 'sent' && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatusUpdate(quote.id, 'approved')}
                    >
                      Mark Approved
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatusUpdate(quote.id, 'rejected')}
                    >
                      Mark Rejected
                    </Button>
                  </>
                )}
                {quote.status === 'approved' && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleConvertToInvoice(quote.id)}
                  >
                    <FileText className="h-4 w-4 mr-1" />
                    Convert to Invoice
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {quotes.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No quotes yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first quote to get started
              </p>
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Quote
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default QuoteManagement;