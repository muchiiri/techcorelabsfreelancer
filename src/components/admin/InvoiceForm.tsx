import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDocuments } from '@/contexts/DocumentContext';
import { useCRM } from '@/contexts/CRMContext';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, type Currency } from '@/utils/currency';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const lineItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  rate: z.number().min(0, 'Rate must be positive'),
});

const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  projectId: z.string().optional(),
  quoteId: z.string().optional(),
  status: z.enum(['unpaid', 'partial', 'paid', 'overdue']),
  lineItems: z.array(lineItemSchema).min(1, 'At least one line item is required'),
  taxRate: z.number().min(0).max(100),
  discountRate: z.number().min(0).max(100),
  currency: z.enum(['USD', 'KES', 'KWD', 'AED']),
  dueDate: z.string().min(1, 'Due date is required'),
  notes: z.string(),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  invoiceId?: string | null;
  onClose: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoiceId, onClose }) => {
  const { invoices, quotes, addInvoice, updateInvoice, getInvoice, calculateTotals } = useDocuments();
  const { clients, projects } = useCRM();
  const { toast } = useToast();
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      clientId: '',
      projectId: '',
      quoteId: '',
      status: 'unpaid',
      lineItems: [{ description: '', quantity: 1, rate: 0 }],
      taxRate: 10,
      discountRate: 0,
      currency: 'USD' as const,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lineItems',
  });

  const watchedLineItems = form.watch('lineItems');
  const watchedTaxRate = form.watch('taxRate');
  const watchedDiscountRate = form.watch('discountRate');
  const watchedCurrency = form.watch('currency');

  useEffect(() => {
    if (invoiceId) {
      const invoice = getInvoice(invoiceId);
      if (invoice) {
        form.reset({
          clientId: invoice.clientId,
          projectId: invoice.projectId || '',
          quoteId: invoice.quoteId || '',
          status: invoice.status,
          lineItems: invoice.lineItems.map(item => ({
            description: item.description,
            quantity: item.quantity,
            rate: item.rate,
          })),
          taxRate: invoice.taxRate,
          discountRate: invoice.discountRate,
          currency: invoice.currency || 'USD',
          dueDate: invoice.dueDate,
          notes: invoice.notes,
        });
        setSelectedClientId(invoice.clientId);
      }
    }
  }, [invoiceId, getInvoice, form]);

  const lineItemsWithAmounts = watchedLineItems.map(item => ({
    id: Math.random().toString(),
    description: item.description,
    quantity: item.quantity,
    rate: item.rate,
    amount: item.quantity * item.rate,
  }));

  const totals = calculateTotals(lineItemsWithAmounts, watchedTaxRate, watchedDiscountRate);

  const clientProjects = projects.filter(p => p.clientId === selectedClientId);
  const clientQuotes = quotes.filter(q => q.clientId === selectedClientId && q.status === 'approved');

  const handleQuoteSelect = (quoteId: string) => {
    const quote = quotes.find(q => q.id === quoteId);
    if (quote) {
      form.setValue('lineItems', quote.lineItems.map(item => ({
        description: item.description,
        quantity: item.quantity,
        rate: item.rate,
      })));
      form.setValue('taxRate', quote.taxRate);
      form.setValue('discountRate', quote.discountRate);
      form.setValue('notes', quote.notes);
      if (quote.projectId) {
        form.setValue('projectId', quote.projectId);
      }
    }
  };

  const onSubmit = async (data: InvoiceFormData) => {
    const lineItemsWithIds = data.lineItems.map(item => ({
      id: Math.random().toString(),
      description: item.description,
      quantity: item.quantity,
      rate: item.rate,
      amount: item.quantity * item.rate,
    }));

    if (invoiceId) {
      try {
        await updateInvoice(invoiceId, {
          ...data,
          projectId: data.projectId === 'none' ? undefined : data.projectId,
          quoteId: data.quoteId === 'none' ? undefined : data.quoteId,
          lineItems: lineItemsWithIds,
        });
        toast({
          title: 'Invoice updated',
          description: 'The invoice has been successfully updated.',
        });
      } catch (error) {
        console.error('Failed to update invoice:', error);
        toast({
          title: 'Error',
          description: 'Failed to update invoice. Please try again.',
          variant: 'destructive',
        });
        return;
      }
    } else {
      addInvoice({
        clientId: data.clientId,
        projectId: data.projectId === 'none' ? undefined : data.projectId,
        quoteId: data.quoteId === 'none' ? undefined : data.quoteId,
        status: data.status,
        lineItems: lineItemsWithIds,
        taxRate: data.taxRate,
        discountRate: data.discountRate,
        currency: data.currency,
        dueDate: data.dueDate,
        notes: data.notes,
        subtotal: 0, // Will be calculated by context
        taxAmount: 0,
        discountAmount: 0,
        total: 0,
        paidAmount: 0,
      });
      toast({
        title: 'Invoice created',
        description: 'The invoice has been successfully created.',
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>{invoiceId ? 'Edit Invoice' : 'Create Invoice'}</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Client and Quote Selection */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedClientId(value);
                          form.setValue('projectId', '');
                          form.setValue('quoteId', '');
                        }}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a client" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name} - {client.company}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="quoteId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quote (Optional)</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          if (value) handleQuoteSelect(value);
                        }}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a quote" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">No Quote</SelectItem>
                          {clientQuotes.map((quote) => (
                            <SelectItem key={quote.id} value={quote.id}>
                              {quote.quoteId} - ${quote.total.toLocaleString()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="projectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a project" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">No Project</SelectItem>
                          {clientProjects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Line Items */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">Line Items</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ description: '', quantity: 1, rate: 0 })}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Item
                  </Button>
                </div>

                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-end p-4 border rounded-lg">
                    <div className="col-span-5">
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Item description" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="col-span-2">
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Qty</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="col-span-2">
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.rate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rate</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Amount</Label>
                      <div className="h-10 flex items-center font-semibold">
                        {formatCurrency((watchedLineItems[index]?.quantity * watchedLineItems[index]?.rate || 0), (watchedCurrency || 'USD') as Currency)}
                      </div>
                    </div>
                    <div className="col-span-1">
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Settings and Totals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="taxRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tax Rate (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="discountRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Discount (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="USD">USD ($)</SelectItem>
                              <SelectItem value="KES">KES (KSh)</SelectItem>
                              <SelectItem value="KWD">KWD (د.ك)</SelectItem>
                              <SelectItem value="AED">AED (د.إ)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Due Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Additional notes..." />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-3 p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold">Invoice Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(totals.subtotal, (watchedCurrency || 'USD') as Currency)}</span>
                    </div>
                    {totals.discountAmount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount ({watchedDiscountRate}%):</span>
                        <span>-{formatCurrency(totals.discountAmount, (watchedCurrency || 'USD') as Currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Tax ({watchedTaxRate}%):</span>
                      <span>{formatCurrency(totals.taxAmount, (watchedCurrency || 'USD') as Currency)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Total:</span>
                      <span>{formatCurrency(totals.total, (watchedCurrency || 'USD') as Currency)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">
                  {invoiceId ? 'Update Invoice' : 'Create Invoice'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoiceForm;