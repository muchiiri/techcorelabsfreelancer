import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Quote, Invoice, Receipt, LineItem } from '@/types';
import DocumentIdService from '@/services/DocumentIdService';
import { quoteService, invoiceService, receiptService } from '@/services/database';

interface DocumentContextType {
  // Quotes
  quotes: Quote[];
  addQuote: (quote: Omit<Quote, 'id' | 'quoteId' | 'createdAt' | 'updatedAt'>) => Promise<Quote>;
  updateQuote: (id: string, quote: Partial<Quote>) => Promise<void>;
  deleteQuote: (id: string) => Promise<void>;
  getQuote: (id: string) => Quote | undefined;

  // Invoices
  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceId' | 'createdAt' | 'updatedAt'>) => Promise<Invoice>;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;
  getInvoice: (id: string) => Invoice | undefined;
  convertQuoteToInvoice: (quoteId: string) => Promise<string | null>;

  // Receipts
  receipts: Receipt[];
  addReceipt: (receipt: Omit<Receipt, 'id' | 'receiptId' | 'createdAt'>) => Promise<Receipt>;
  updateReceipt: (id: string, receipt: Partial<Receipt>) => void;
  deleteReceipt: (id: string) => Promise<void>;
  getReceipt: (id: string) => Receipt | undefined;

  // Utility functions
  calculateTotals: (lineItems: LineItem[], taxRate: number, discountRate: number) => {
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    total: number;
  };
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

// Mock data
const initialQuotes: Quote[] = [];

const initialInvoices: Invoice[] = [];
const initialReceipts: Receipt[] = [];

export const DocumentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quotes, setQuotes] = useState<Quote[]>(initialQuotes);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [receipts, setReceipts] = useState<Receipt[]>(initialReceipts);

  const calculateTotals = (lineItems: LineItem[], taxRate: number, discountRate: number) => {
    const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
    const discountAmount = (subtotal * discountRate) / 100;
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = (afterDiscount * taxRate) / 100;
    const total = afterDiscount + taxAmount;

    return { subtotal, taxAmount, discountAmount, total };
  };

  // Quote functions
  const addQuote = async (quoteData: Omit<Quote, 'id' | 'quoteId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const totals = calculateTotals(quoteData.lineItems, quoteData.taxRate, quoteData.discountRate);
      
      // Create quote in database
      const dbQuote = await quoteService.create({
        client_id: quoteData.clientId,
        project_id: quoteData.projectId || null,
        quote_id: DocumentIdService.generateId('quote'),
        line_items: quoteData.lineItems,
        subtotal: totals.subtotal,
        tax_rate: quoteData.taxRate,
        tax_amount: totals.taxAmount,
        discount_rate: quoteData.discountRate,
        discount_amount: totals.discountAmount,
        total: totals.total,
        currency: quoteData.currency,
        status: quoteData.status,
        valid_until: quoteData.validUntil,
        notes: quoteData.notes || null
      });
      
      // Add to local state
      const newQuote: Quote = {
        ...quoteData,
        ...totals,
        id: dbQuote.id,
        quoteId: dbQuote.quote_id,
        createdAt: dbQuote.created_at,
        updatedAt: dbQuote.updated_at
      };
      setQuotes(prev => [...prev, newQuote]);
      return newQuote;
    } catch (error) {
      console.error('Failed to create quote:', error);
      throw error;
    }
  };

  const updateQuote = async (id: string, quoteData: Partial<Quote>) => {
    try {
      // Calculate totals if line items or rates changed
      let updatedData = { ...quoteData };
      if (quoteData.lineItems || quoteData.taxRate !== undefined || quoteData.discountRate !== undefined) {
        const currentQuote = quotes.find(q => q.id === id);
        if (currentQuote) {
          const mergedQuote = { ...currentQuote, ...quoteData };
          const totals = calculateTotals(
            mergedQuote.lineItems,
            mergedQuote.taxRate,
            mergedQuote.discountRate
          );
          updatedData = { ...updatedData, ...totals };
        }
      }

      // Transform data for database (camelCase to snake_case)
      const dbUpdate: any = {};
      if (updatedData.status) dbUpdate.status = updatedData.status;
      if (updatedData.lineItems) dbUpdate.line_items = updatedData.lineItems;
      if (updatedData.subtotal !== undefined) dbUpdate.subtotal = updatedData.subtotal;
      if (updatedData.taxRate !== undefined) dbUpdate.tax_rate = updatedData.taxRate;
      if (updatedData.taxAmount !== undefined) dbUpdate.tax_amount = updatedData.taxAmount;
      if (updatedData.discountRate !== undefined) dbUpdate.discount_rate = updatedData.discountRate;
      if (updatedData.discountAmount !== undefined) dbUpdate.discount_amount = updatedData.discountAmount;
      if (updatedData.total !== undefined) dbUpdate.total = updatedData.total;
      if (updatedData.currency) dbUpdate.currency = updatedData.currency;
      if (updatedData.validUntil) dbUpdate.valid_until = updatedData.validUntil;
      if (updatedData.notes !== undefined) dbUpdate.notes = updatedData.notes;

      // Update in database
      await quoteService.update(id, dbUpdate);

      // Update local state
      setQuotes(prev => prev.map(quote => {
        if (quote.id === id) {
          const updatedQuote = { ...quote, ...updatedData };
          updatedQuote.updatedAt = new Date().toISOString();
          return updatedQuote;
        }
        return quote;
      }));
    } catch (error) {
      console.error('Failed to update quote:', error);
      throw error;
    }
  };

  const deleteQuote = async (id: string) => {
    try {
      // Delete from database
      await quoteService.delete(id);
      
      // Update local state
      setQuotes(prev => prev.filter(quote => quote.id !== id));
    } catch (error) {
      console.error('Failed to delete quote:', error);
      throw error;
    }
  };

  const getQuote = (id: string) => {
    return quotes.find(quote => quote.id === id);
  };

  // Invoice functions
  const addInvoice = async (invoiceData: Omit<Invoice, 'id' | 'invoiceId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const totals = calculateTotals(invoiceData.lineItems, invoiceData.taxRate, invoiceData.discountRate);
      
      // Create invoice in database
      const dbInvoice = await invoiceService.create({
        client_id: invoiceData.clientId,
        project_id: invoiceData.projectId || null,
        quote_id: invoiceData.quoteId || null,
        invoice_id: DocumentIdService.generateId('invoice'),
        line_items: invoiceData.lineItems,
        subtotal: totals.subtotal,
        tax_rate: invoiceData.taxRate,
        tax_amount: totals.taxAmount,
        discount_rate: invoiceData.discountRate,
        discount_amount: totals.discountAmount,
        total: totals.total,
        currency: invoiceData.currency,
        status: invoiceData.status,
        due_date: invoiceData.dueDate,
        notes: invoiceData.notes || null
      });
      
      // Add to local state
      const newInvoice: Invoice = {
        ...invoiceData,
        ...totals,
        id: dbInvoice.id,
        invoiceId: dbInvoice.invoice_id,
        createdAt: dbInvoice.created_at,
        updatedAt: dbInvoice.updated_at
      };
      setInvoices(prev => [...prev, newInvoice]);
      return newInvoice;
    } catch (error) {
      console.error('Failed to create invoice:', error);
      throw error;
    }
  };

  const updateInvoice = async (id: string, invoiceData: Partial<Invoice>) => {
    try {
      // Calculate totals if line items or rates changed
      let updatedData = { ...invoiceData };
      if (invoiceData.lineItems || invoiceData.taxRate !== undefined || invoiceData.discountRate !== undefined) {
        const currentInvoice = invoices.find(i => i.id === id);
        if (currentInvoice) {
          const mergedInvoice = { ...currentInvoice, ...invoiceData };
          const totals = calculateTotals(
            mergedInvoice.lineItems,
            mergedInvoice.taxRate,
            mergedInvoice.discountRate
          );
          updatedData = { ...updatedData, ...totals };
        }
      }

      // Transform data for database (camelCase to snake_case)
      const dbUpdate: any = {};
      if (updatedData.status) dbUpdate.status = updatedData.status;
      if (updatedData.lineItems) dbUpdate.line_items = updatedData.lineItems;
      if (updatedData.subtotal !== undefined) dbUpdate.subtotal = updatedData.subtotal;
      if (updatedData.taxRate !== undefined) dbUpdate.tax_rate = updatedData.taxRate;
      if (updatedData.taxAmount !== undefined) dbUpdate.tax_amount = updatedData.taxAmount;
      if (updatedData.discountRate !== undefined) dbUpdate.discount_rate = updatedData.discountRate;
      if (updatedData.discountAmount !== undefined) dbUpdate.discount_amount = updatedData.discountAmount;
      if (updatedData.total !== undefined) dbUpdate.total = updatedData.total;
      if (updatedData.currency) dbUpdate.currency = updatedData.currency;
      if (updatedData.paidAmount !== undefined) dbUpdate.paid_amount = updatedData.paidAmount;
      if (updatedData.dueDate) dbUpdate.due_date = updatedData.dueDate;
      if (updatedData.notes !== undefined) dbUpdate.notes = updatedData.notes;

      // Update in database
      await invoiceService.update(id, dbUpdate);

      // Update local state
      setInvoices(prev => prev.map(invoice => {
        if (invoice.id === id) {
          const updatedInvoice = { ...invoice, ...updatedData };
          updatedInvoice.updatedAt = new Date().toISOString();
          return updatedInvoice;
        }
        return invoice;
      }));
    } catch (error) {
      console.error('Failed to update invoice:', error);
      throw error;
    }
  };

  const deleteInvoice = async (id: string) => {
    try {
      // Delete from database
      await invoiceService.delete(id);
      
      // Update local state
      setInvoices(prev => prev.filter(invoice => invoice.id !== id));
    } catch (error) {
      console.error('Failed to delete invoice:', error);
      throw error;
    }
  };

  const getInvoice = (id: string) => {
    return invoices.find(invoice => invoice.id === id);
  };

  const convertQuoteToInvoice = async (quoteId: string): Promise<string | null> => {
    const quote = quotes.find(q => q.id === quoteId);
    if (!quote) return null;

    try {
      // Use addInvoice to ensure proper database UUID generation
      const newInvoice = await addInvoice({
        quoteId: quote.id,
        clientId: quote.clientId,
        projectId: quote.projectId,
        status: 'unpaid',
        lineItems: quote.lineItems,
        subtotal: quote.subtotal,
        taxRate: quote.taxRate,
        taxAmount: quote.taxAmount,
        discountRate: quote.discountRate,
        discountAmount: quote.discountAmount,
        total: quote.total,
        currency: quote.currency,
        paidAmount: 0,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
        notes: quote.notes,
      });

      await updateQuote(quoteId, { status: 'approved' });
      
      return newInvoice.id;
    } catch (error) {
      console.error('Failed to convert quote to invoice:', error);
      return null;
    }
  };

  // Receipt functions
  const addReceipt = async (receiptData: Omit<Receipt, 'id' | 'receiptId' | 'createdAt'>) => {
    try {
      // Create receipt in database
      const dbReceipt = await receiptService.create({
        invoice_id: receiptData.invoiceId,
        client_id: receiptData.clientId,
        amount: receiptData.amount,
        currency: receiptData.currency,
        payment_method: receiptData.paymentMethod,
        payment_date: receiptData.paymentDate,
        reference_number: receiptData.referenceNumber || null,
        notes: receiptData.notes || null
      });
      
      // Add to local state
      const newReceipt: Receipt = {
        ...receiptData,
        id: dbReceipt.id,
        receiptId: dbReceipt.receipt_id,
        createdAt: dbReceipt.created_at
      };
      setReceipts(prev => [...prev, newReceipt]);

      // Update invoice payment if linked
      if (receiptData.invoiceId) {
        const invoice = invoices.find(inv => inv.id === receiptData.invoiceId);
        if (invoice) {
          const newPaidAmount = invoice.paidAmount + receiptData.amount;
          let newStatus: Invoice['status'] = 'partial';
          
          if (newPaidAmount >= invoice.total) {
            newStatus = 'paid';
          } else if (newPaidAmount === 0) {
            newStatus = 'unpaid';
          }

          await updateInvoice(invoice.id, {
            paidAmount: newPaidAmount,
            status: newStatus
          });
        }
      }
      
      return newReceipt;
    } catch (error) {
      console.error('Failed to create receipt:', error);
      throw error;
    }
  };

  const updateReceipt = (id: string, receiptData: Partial<Receipt>) => {
    setReceipts(prev => prev.map(receipt => 
      receipt.id === id ? { ...receipt, ...receiptData } : receipt
    ));
  };

  const deleteReceipt = async (id: string) => {
    try {
      // Delete from database
      await receiptService.delete(id);
      
      // Update local state
      setReceipts(prev => prev.filter(receipt => receipt.id !== id));
    } catch (error) {
      console.error('Failed to delete receipt:', error);
      throw error;
    }
  };

  const getReceipt = (id: string) => {
    return receipts.find(receipt => receipt.id === id);
  };

  // Load data from database on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load quotes
        const dbQuotes = await quoteService.getAll();
        if (dbQuotes.length > 0) {
          const contextQuotes = dbQuotes.map(dbQuote => ({
            id: dbQuote.id,
            quoteId: dbQuote.quote_id,
            clientId: dbQuote.client_id,
            projectId: dbQuote.project_id || undefined,
            title: 'Quote', // Database doesn't have title field
            status: dbQuote.status as Quote['status'],
            lineItems: (dbQuote.line_items as LineItem[]) || [],
            subtotal: Number(dbQuote.subtotal),
            taxRate: Number(dbQuote.tax_rate),
            taxAmount: Number(dbQuote.tax_amount),
            discountRate: Number(dbQuote.discount_rate),
            discountAmount: Number(dbQuote.discount_amount),
            total: Number(dbQuote.total),
            currency: dbQuote.currency,
            validUntil: dbQuote.valid_until,
            notes: dbQuote.notes || '',
            createdAt: dbQuote.created_at,
            updatedAt: dbQuote.updated_at
          }));
          setQuotes(contextQuotes);
        }

        // Load invoices
        const dbInvoices = await invoiceService.getAll();
        if (dbInvoices.length > 0) {
          const contextInvoices = dbInvoices.map(dbInvoice => ({
            id: dbInvoice.id,
            invoiceId: dbInvoice.invoice_id,
            quoteId: dbInvoice.quote_id || undefined,
            clientId: dbInvoice.client_id,
            projectId: dbInvoice.project_id || undefined,
            title: 'Invoice', // Database doesn't have title field
            status: dbInvoice.status as Invoice['status'],
            lineItems: (dbInvoice.line_items as LineItem[]) || [],
            subtotal: Number(dbInvoice.subtotal),
            taxRate: Number(dbInvoice.tax_rate),
            taxAmount: Number(dbInvoice.tax_amount),
            discountRate: Number(dbInvoice.discount_rate),
            discountAmount: Number(dbInvoice.discount_amount),
            total: Number(dbInvoice.total),
            currency: dbInvoice.currency,
            paidAmount: Number(dbInvoice.paid_amount),
            dueDate: dbInvoice.due_date,
            paidDate: undefined, // Database doesn't have paid_date field
            notes: dbInvoice.notes || '',
            createdAt: dbInvoice.created_at,
            updatedAt: dbInvoice.updated_at
          }));
          setInvoices(contextInvoices);
        }

        // Load receipts
        const dbReceipts = await receiptService.getAll();
        if (dbReceipts.length > 0) {
          const contextReceipts = dbReceipts.map(dbReceipt => ({
            id: dbReceipt.id,
            receiptId: dbReceipt.receipt_id,
            invoiceId: dbReceipt.invoice_id,
            clientId: dbReceipt.client_id,
            amount: Number(dbReceipt.amount),
            currency: dbReceipt.currency,
            paymentMethod: dbReceipt.payment_method as Receipt['paymentMethod'],
            paymentDate: dbReceipt.payment_date,
            referenceNumber: dbReceipt.reference_number || undefined,
            notes: dbReceipt.notes || '',
            createdAt: dbReceipt.created_at
          }));
          setReceipts(contextReceipts);
        }
      } catch (error) {
        console.error('Failed to load document data from database:', error);
        // Continue with empty arrays as fallback
      }
    };
    
    loadData();
  }, []);

  return (
    <DocumentContext.Provider value={{
      quotes,
      addQuote,
      updateQuote,
      deleteQuote,
      getQuote,
      invoices,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      getInvoice,
      convertQuoteToInvoice,
      receipts,
      addReceipt,
      updateReceipt,
      deleteReceipt,
      getReceipt,
      calculateTotals
    }}>
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocuments = () => {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
};