import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, type Currency } from './currency';
import type { Quote, Invoice, Receipt } from '@/types';

// Company settings type definition
interface CompanySettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  website: string;
  logo: string;
}

// Company information
const COMPANY_INFO = {
  name: 'Techcore Labs',
  address: '123 Business Street',
  city: 'New York, NY 10001',
  phone: '+1 (555) 123-4567',
  email: 'info@techcorelabs.com',
  website: 'www.techcorelabs.com'
};

// PDF styling constants - Updated for modern professional look
const COLORS = {
  primary: '#f97316', // Orange theme to match design
  primaryDark: '#ea580c',
  secondary: '#64748b',
  text: '#1f2937',
  textLight: '#6b7280',
  lightGray: '#f9fafb',
  border: '#e5e7eb',
  success: '#10b981',
  warning: '#f59e0b',
  background: '#ffffff'
};

const FONTS = {
  regular: 'helvetica',
  bold: 'helvetica',
  italic: 'helvetica'
};

// Modern spacing and sizing constants
const LAYOUT = {
  margin: 20,
  headerHeight: 80,
  logoSize: 40,
  sectionSpacing: 20,
  lineHeight: 6
};

// Helper function to add modern company header with enhanced design
const addCompanyHeader = (doc: jsPDF, documentType: string, documentNumber: string, date: string, dueDate?: string, companySettings?: CompanySettings, logoUrl?: string) => {
  const pageWidth = doc.internal.pageSize.width;
  let startX = LAYOUT.margin;
  
  // Add company logo with modern styling
  if (logoUrl) {
    try {
      // Add logo with rounded corners effect (simulated with border)
      doc.addImage(logoUrl, 'JPEG', LAYOUT.margin, 15, LAYOUT.logoSize, LAYOUT.logoSize);
      startX = LAYOUT.margin + LAYOUT.logoSize + 15;
    } catch (error) {
      console.warn('Failed to add logo to PDF:', error);
      // Add fallback logo placeholder
      doc.setFillColor(COLORS.primary);
      doc.roundedRect(LAYOUT.margin, 15, LAYOUT.logoSize, LAYOUT.logoSize, 3, 3, 'F');
      
      // Add company initials as fallback
      const companyName = companySettings?.name || COMPANY_INFO.name;
      const initials = companyName.split(' ').map(word => word[0]).join('').substring(0, 2);
      doc.setFontSize(16);
      doc.setFont(FONTS.bold, 'bold');
      doc.setTextColor('#ffffff');
      const textWidth = doc.getTextWidth(initials);
      doc.text(initials, LAYOUT.margin + (LAYOUT.logoSize - textWidth) / 2, 35);
      
      startX = LAYOUT.margin + LAYOUT.logoSize + 15;
    }
  }
  
  // Use dynamic company settings
  const companyName = companySettings?.name || COMPANY_INFO.name;
  const companyAddress = companySettings?.address || COMPANY_INFO.address;
  const companyCity = `${companySettings?.city || 'New York'}, ${companySettings?.state || 'NY'} ${companySettings?.zipCode || '10001'}`;
  const companyPhone = companySettings?.phone || COMPANY_INFO.phone;
  const companyEmail = companySettings?.email || COMPANY_INFO.email;
  
  // Company name with modern typography
  doc.setFontSize(18);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  doc.text(companyName, startX, 28);
  
  // Company contact details with text symbols
  doc.setFontSize(8);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  
  // Address
  doc.text(`• ${companyAddress}`, startX, 36);
  doc.text(`  ${companyCity}`, startX, 40);
  
  // Phone and Email
  doc.text(`• ${companyPhone}`, startX, 44);
  doc.text(`• ${companyEmail}`, startX, 48);
  
  // Document title with modern styling
  doc.setFontSize(28);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  const docTitle = documentType.toUpperCase();
  const titleWidth = doc.getTextWidth(docTitle);
  doc.text(docTitle, pageWidth - titleWidth - LAYOUT.margin, 28);
  
  // Document subtitle based on type
  let subtitle = '';
  if (documentType.toLowerCase() === 'receipt') {
    subtitle = 'Payment Confirmation';
  }
  
  if (subtitle) {
    doc.setFontSize(10);
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.textLight);
    const subtitleWidth = doc.getTextWidth(subtitle);
    doc.text(subtitle, pageWidth - subtitleWidth - LAYOUT.margin, 36);
  }
  
  // Document details directly below title
  const rightX = pageWidth - LAYOUT.margin;
  let detailY = subtitle ? 42 : 36;
  
  doc.setFontSize(9);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  
  // Document number
  const numberLabel = `${documentType.toUpperCase()} #:`;
  const numberText = `${numberLabel} ${documentNumber}`;
  const numberWidth = doc.getTextWidth(numberText);
  doc.text(numberText, pageWidth - numberWidth - LAYOUT.margin, detailY);
  
  detailY += 6;
  
  // Date
  const dateText = `Date: ${date}`;
  const dateWidth = doc.getTextWidth(dateText);
  doc.text(dateText, pageWidth - dateWidth - LAYOUT.margin, detailY);
  
  // Due date for invoices
  if (dueDate && documentType.toLowerCase() === 'invoice') {
    detailY += 6;
    const dueDateText = `Due Date: ${dueDate}`;
    const dueDateWidth = doc.getTextWidth(dueDateText);
    doc.text(dueDateText, pageWidth - dueDateWidth - LAYOUT.margin, detailY);
  }
  
  // Add orange accent line under header
  doc.setDrawColor(COLORS.primary);
  doc.setLineWidth(2);
  doc.line(LAYOUT.margin, detailY + 10, pageWidth - LAYOUT.margin, detailY + 10);
  
  return detailY + 11; // Return Y position for next content (moved table up 4px)
};

// Helper function to add client info with modern card design
const addClientInfo = (doc: jsPDF, client: any, startY: number) => {
  const cardWidth = 140;
  const cardHeight = 45;
  const cardX = LAYOUT.margin;
  
  // Card background
  doc.setFillColor(COLORS.lightGray);
  doc.roundedRect(cardX, startY, cardWidth, cardHeight, 3, 3, 'F');
  
  // "BILL TO" header
  doc.setFontSize(9);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.primary);
  doc.text('BILL TO', cardX + 8, startY + 10);
  
  // Client details
  doc.setFontSize(8);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  doc.text(client.name || 'N/A', cardX + 8, startY + 18);
  
  if (client.company) {
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.textLight);
    doc.text(client.company, cardX + 8, startY + 24);
  }
  
  // Address (compact format)
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  const address = client.address || 'No address provided';
  const city = client.city ? `, ${client.city}` : '';
  const state = client.state ? `, ${client.state}` : '';
  const zip = client.zip ? ` ${client.zip}` : '';
  const fullAddress = `${address}${city}${state}${zip}`;
  
  // Split address if too long
  const maxWidth = cardWidth - 16;
  const addressLines = doc.splitTextToSize(fullAddress, maxWidth);
  let addressY = startY + 30;
  
  addressLines.slice(0, 2).forEach((line: string) => {
    doc.text(line, cardX + 8, addressY);
    addressY += 4;
  });
  
  // Contact info (only if space allows)
  if (client.email && addressLines.length <= 1) {
    doc.text(`Email: ${client.email}`, cardX + 8, startY + 38);
  }
  
  return startY + cardHeight + 10;
};

// Helper function to add line items table
const addLineItemsTable = (doc: jsPDF, lineItems: any[], startY: number, currency: Currency = 'USD') => {
  console.log('addLineItemsTable called with:', { lineItems, currency });
  console.log('Line items structure example:', JSON.stringify(lineItems[0] || {}, null, 2));
  
  const tableColumns = ['QTY', 'DESCRIPTION', 'UNIT PRICE', 'AMOUNT'];
  const tableRows = lineItems.map((item, index) => {
    console.log(`Line item ${index}:`, item);
    
    // Fix field name mismatch - form uses 'rate', PDF export was looking for 'unitPrice'
    const quantity = item.quantity || 0;
    const unitPrice = item.rate || item.unitPrice || 0; // Check for both rate and unitPrice
    const amount = item.amount || (quantity * unitPrice); // Use pre-calculated amount if available
    
    console.log(`Processed values - quantity: ${quantity}, unitPrice: ${unitPrice}, amount: ${amount}`);
    console.log(`Field names in item: ${Object.keys(item).join(', ')}`);
    
    return [
      quantity.toString(),
      item.description || '',
      formatCurrency(unitPrice, currency),
      formatCurrency(amount, currency)
    ];
  });
  
  autoTable(doc, {
    startY: startY,
    head: [tableColumns],
    body: tableRows,
    theme: 'plain',
    styles: {
      fontSize: 10,
      cellPadding: 3,
      textColor: COLORS.text,
      lineWidth: 0,
      font: FONTS.regular
    },
    headStyles: {
      fillColor: COLORS.primary,
      textColor: '#ffffff',
      fontStyle: 'bold',
      fontSize: 11,
      cellPadding: 6,
      lineWidth: 0
    },
    bodyStyles: {
      lineWidth: 0
    },
    alternateRowStyles: {
      fillColor: COLORS.lightGray
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 25 },
      1: { halign: 'left', cellWidth: 'auto' },
      2: { halign: 'right', cellWidth: 45 },
      3: { halign: 'right', cellWidth: 45 }
    },
    margin: { left: LAYOUT.margin, right: LAYOUT.margin },
    tableLineWidth: 0
  });
  
  return (doc as any).lastAutoTable.finalY + 10;
};

// Helper function to add totals section with modern card design
const addTotalsSection = (doc: jsPDF, totals: any, startY: number, currency: Currency = 'USD') => {
  const pageWidth = doc.internal.pageSize.width;
  const cardWidth = 140;
  const cardX = pageWidth - LAYOUT.margin - cardWidth;
  
  // Calculate card height based on content
  let lineCount = 1; // Always have total
  if (totals.subtotal !== undefined) lineCount++;
  if (totals.tax !== undefined && totals.tax > 0) lineCount++;
  if (totals.discount !== undefined && totals.discount > 0) lineCount++;
  
  const cardHeight = (lineCount * 8) + 25; // 8px per line + padding
  
  // Draw card background
  doc.setFillColor(COLORS.lightGray);
  doc.roundedRect(cardX, startY, cardWidth, cardHeight, 3, 3, 'F');
  
  let currentY = startY + 12;
  
  // Subtotal
  if (totals.subtotal !== undefined) {
    doc.setFontSize(10);
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.textLight);
    doc.text('Subtotal:', cardX + 10, currentY);
    
    doc.setFont(FONTS.bold, 'bold');
    doc.setTextColor(COLORS.text);
    const subtotalText = formatCurrency(totals.subtotal, currency);
    const subtotalWidth = doc.getTextWidth(subtotalText);
    doc.text(subtotalText, cardX + cardWidth - 10 - subtotalWidth, currentY);
    currentY += 8;
  }
  
  // Tax
  if (totals.tax !== undefined && totals.tax > 0) {
    doc.setFontSize(10);
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.textLight);
    const taxLabel = totals.taxRate ? `Tax (${totals.taxRate}%):` : 'Tax:';
    doc.text(taxLabel, cardX + 10, currentY);
    
    doc.setFont(FONTS.bold, 'bold');
    doc.setTextColor(COLORS.text);
    const taxText = formatCurrency(totals.tax, currency);
    const taxWidth = doc.getTextWidth(taxText);
    doc.text(taxText, cardX + cardWidth - 10 - taxWidth, currentY);
    currentY += 8;
  }
  
  // Discount
  if (totals.discount !== undefined && totals.discount > 0) {
    doc.setFontSize(10);
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.textLight);
    doc.text('Discount:', cardX + 10, currentY);
    
    doc.setFont(FONTS.bold, 'bold');
    doc.setTextColor(COLORS.text);
    const discountText = `-${formatCurrency(totals.discount, currency)}`;
    const discountWidth = doc.getTextWidth(discountText);
    doc.text(discountText, cardX + cardWidth - 10 - discountWidth, currentY);
    currentY += 8;
  }
  
  // Separator line
  doc.setDrawColor(COLORS.primary);
  doc.setLineWidth(1);
  doc.line(cardX + 10, currentY + 2, cardX + cardWidth - 10, currentY + 2);
  
  // Total with emphasis
  currentY += 8;
  doc.setFontSize(12);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.primary);
  doc.text('TOTAL:', cardX + 10, currentY);
  
  doc.setFontSize(14);
  doc.setTextColor(COLORS.text);
  const totalText = formatCurrency(totals.total, currency);
  const totalWidth = doc.getTextWidth(totalText);
  doc.text(totalText, cardX + cardWidth - 10 - totalWidth, currentY);
  
  return startY + cardHeight + 15;
};

// Helper function to add modern footer with QR code and dynamic content
const addFooter = (doc: jsPDF, startY: number, documentType: string) => {
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;
  const footerY = Math.max(startY + 20, pageHeight - 80);
  
  // Add orange accent line above footer
  doc.setDrawColor(COLORS.primary);
  doc.setLineWidth(2);
  doc.line(LAYOUT.margin, footerY - 5, pageWidth - LAYOUT.margin, footerY - 5);
  
  // QR Code placeholder (centered)
  const qrSize = 30;
  const qrX = (pageWidth - qrSize) / 2;
  
  // QR Code background
  doc.setFillColor(COLORS.lightGray);
  doc.roundedRect(qrX, footerY + 5, qrSize, qrSize, 2, 2, 'F');
  
  // QR Code placeholder text
  doc.setFontSize(8);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  const qrText = 'QR CODE';
  const qrTextWidth = doc.getTextWidth(qrText);
  doc.text(qrText, qrX + (qrSize - qrTextWidth) / 2, footerY + 22);
  
  // Dynamic footer text based on document type (skip for invoices)
  let footerText = '';
  switch (documentType.toLowerCase()) {
    case 'quote':
      footerText = 'This quote is valid for 30 days from the date of issue. Thank you for considering our services!';
      break;
    case 'invoice':
      // No footer text for invoices
      footerText = '';
      break;
    case 'receipt':
      footerText = 'Thank you for your payment! This receipt confirms your transaction has been processed successfully.';
      break;
    default:
      footerText = 'Thank you for your business! We appreciate your trust in our services.';
  }
  
  // Footer text with modern styling (only if text exists)
  if (footerText) {
    doc.setFontSize(9);
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.textLight);
    
    // Split text into multiple lines if needed
    const maxWidth = pageWidth - (LAYOUT.margin * 2);
    const textLines = doc.splitTextToSize(footerText, maxWidth);
    
    let textY = footerY + 45;
    textLines.forEach((line: string) => {
      const lineWidth = doc.getTextWidth(line);
      doc.text(line, (pageWidth - lineWidth) / 2, textY);
      textY += 5;
    });
  }
  
  // Page number
  doc.setFontSize(8);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  const pageNum = `Page 1 of 1`;
  const pageNumWidth = doc.getTextWidth(pageNum);
  doc.text(pageNum, pageWidth - LAYOUT.margin - pageNumWidth, pageHeight - 10);
  
  // Website/contact info (left side)
  doc.text('www.techcorelabs.com', LAYOUT.margin, pageHeight - 10);
};

// Export Quote to PDF
export const exportQuoteToPDF = (quote: Quote, client: any, companySettings?: CompanySettings, logoUrl?: string) => {
  console.log('exportQuoteToPDF called with:', { quote, client });
  
  try {
    const doc = new jsPDF();
    
    // Add header
    let currentY = addCompanyHeader(doc, 'Quote', quote.quoteId || quote.id, new Date(quote.createdAt).toLocaleDateString(), undefined, companySettings, logoUrl);
    
    // Add client info
    currentY = addClientInfo(doc, client, currentY);
    
    // Add line items
    if (quote.lineItems && quote.lineItems.length > 0) {
      console.log('Quote line items before processing:', quote.lineItems);
      currentY = addLineItemsTable(doc, quote.lineItems, currentY, quote.currency);
    }
    
    // Add totals
    const totals = {
      subtotal: quote.subtotal,
      tax: quote.taxAmount || 0,
      taxRate: quote.taxRate || 0,
      discount: quote.discountAmount || 0,
      total: quote.total
    };
    currentY = addTotalsSection(doc, totals, currentY, quote.currency);
    
    // Add footer
    addFooter(doc, currentY, 'quote');
    
    // Save the PDF
    const filename = `quote-${quote.quoteId || quote.id}.pdf`;
    console.log('Saving PDF as:', filename);
    doc.save(filename);
    
    console.log('PDF export completed successfully');
  } catch (error) {
    console.error('Error in exportQuoteToPDF:', error);
    throw error;
  }
};

// Export Invoice to PDF
export const exportInvoiceToPDF = (invoice: Invoice, client: any, companySettings?: CompanySettings, logoUrl?: string) => {
  console.log('exportInvoiceToPDF called with:', { invoice, client });
  
  try {
    const doc = new jsPDF();
    
    // Add header
    const dueDate = invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : undefined;
    let currentY = addCompanyHeader(doc, 'Invoice', invoice.invoiceId || invoice.id, new Date(invoice.createdAt).toLocaleDateString(), dueDate, companySettings, logoUrl);
    
    // Remove duplicate due date - it's already in the header
    const pageWidth = doc.internal.pageSize.width;
    
    // Add client info
    currentY = addClientInfo(doc, client, currentY);
    
    // Add line items
    if (invoice.lineItems && invoice.lineItems.length > 0) {
      console.log('Invoice line items before processing:', invoice.lineItems);
      currentY = addLineItemsTable(doc, invoice.lineItems, currentY, invoice.currency);
    }
    
    // Add totals
    const totals = {
      subtotal: invoice.subtotal,
      tax: invoice.taxAmount || 0,
      taxRate: invoice.taxRate || 0,
      discount: invoice.discountAmount || 0,
      total: invoice.total
    };
    currentY = addTotalsSection(doc, totals, currentY, invoice.currency);
    
    // Add payment status
    if (invoice.paidAmount > 0) {
      doc.setFontSize(10);
      doc.setFont(FONTS.regular, 'normal');
      doc.setTextColor(COLORS.secondary);
      
      const rightMargin = 20;
      const labelWidth = 60;
      const valueWidth = 50;
      
      doc.text('PAID AMOUNT', pageWidth - rightMargin - labelWidth - valueWidth, currentY, { align: 'right' });
      doc.text(formatCurrency(invoice.paidAmount, invoice.currency), pageWidth - rightMargin, currentY, { align: 'right' });
      currentY += 15;
      
      const remainingAmount = invoice.total - invoice.paidAmount;
      if (remainingAmount > 0) {
        doc.setFont(FONTS.bold, 'bold');
        doc.setTextColor(COLORS.primary);
        doc.text('AMOUNT DUE', pageWidth - rightMargin - labelWidth - valueWidth, currentY, { align: 'right' });
        doc.text(formatCurrency(remainingAmount, invoice.currency), pageWidth - rightMargin, currentY, { align: 'right' });
        currentY += 20;
      }
    }
    
    // Add footer
    addFooter(doc, currentY, 'invoice');
    
    // Save the PDF
    const filename = `invoice-${invoice.invoiceId || invoice.id}.pdf`;
    console.log('Saving PDF as:', filename);
    doc.save(filename);
    
    console.log('PDF export completed successfully');
  } catch (error) {
    console.error('Error in exportInvoiceToPDF:', error);
    throw error;
  }
};

// Export Receipt to PDF
export const exportReceiptToPDF = (receipt: Receipt, client: any, invoice?: Invoice, companySettings?: CompanySettings, logoUrl?: string) => {
  console.log('exportReceiptToPDF called with:', { receipt, client, invoice });
  
  try {
    const doc = new jsPDF();
    
    // Add header
    let currentY = addCompanyHeader(doc, 'Receipt', receipt.receiptId || receipt.id, new Date(receipt.createdAt).toLocaleDateString(), undefined, companySettings, logoUrl);
    
    // Add client info
    currentY = addClientInfo(doc, client, currentY);
    
    // Add receipt details
    doc.setFontSize(12);
    doc.setFont(FONTS.bold, 'bold');
    doc.setTextColor(COLORS.text);
    doc.text('PAYMENT DETAILS', 20, currentY);
    
    currentY += 15;
    
    // Receipt details table
    const receiptData = [
      ['Payment Method', receipt.paymentMethod.replace('-', ' ').toUpperCase()],
      ['Amount Paid', formatCurrency(receipt.amount, receipt.currency)],
      ['Payment Date', new Date(receipt.createdAt).toLocaleDateString()]
    ];
    
    if (invoice) {
      receiptData.unshift(['Invoice Number', invoice.invoiceId || invoice.id]);
    }
    
    if (receipt.referenceNumber) {
      receiptData.push(['Reference Number', receipt.referenceNumber]);
    }
    
    autoTable(doc, {
      startY: currentY,
      body: receiptData,
      theme: 'plain',
      styles: {
        fontSize: 10,
        cellPadding: 5,
        textColor: COLORS.text,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: 20, right: 20 }
    });
    
    currentY = (doc as any).lastAutoTable.finalY + 20;
    
    // Add payment confirmation
    doc.setFontSize(14);
    doc.setFont(FONTS.bold, 'bold');
    doc.setTextColor(COLORS.primary);
    doc.text('PAYMENT RECEIVED', 20, currentY);
    
    doc.setFontSize(10);
    doc.setFont(FONTS.regular, 'normal');
    doc.setTextColor(COLORS.text);
    doc.text('This receipt confirms that payment has been received and processed.', 20, currentY + 15);
    
    // Add footer
    addFooter(doc, currentY + 30, 'receipt');
    
    // Save the PDF
    const filename = `receipt-${receipt.receiptId || receipt.id}.pdf`;
    console.log('Saving PDF as:', filename);
    doc.save(filename);
    
    console.log('PDF export completed successfully');
  } catch (error) {
    console.error('Error in exportReceiptToPDF:', error);
    throw error;
  }
};
