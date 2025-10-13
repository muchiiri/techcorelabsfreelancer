import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency } from './currency';
import type { Client, Project, ProjectAssignee, User } from '@/types';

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

// PDF styling constants - Matching invoice template
const COLORS = {
  primary: '#f97316',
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

const LAYOUT = {
  margin: 20,
  headerHeight: 80,
  logoSize: 40,
  sectionSpacing: 20,
  lineHeight: 6
};

// Helper function to add company header matching invoice template
const addCompanyHeader = (
  doc: jsPDF,
  documentType: string,
  documentNumber: string,
  date: string,
  companySettings?: CompanySettings,
  logoUrl?: string
) => {
  const pageWidth = doc.internal.pageSize.width;
  let startX = LAYOUT.margin;

  // Add company logo
  if (logoUrl) {
    try {
      doc.addImage(logoUrl, 'JPEG', LAYOUT.margin, 15, LAYOUT.logoSize, LAYOUT.logoSize);
      startX = LAYOUT.margin + LAYOUT.logoSize + 15;
    } catch (error) {
      console.warn('Failed to add logo to PDF:', error);
      // Add fallback logo placeholder
      doc.setFillColor(COLORS.primary);
      doc.roundedRect(LAYOUT.margin, 15, LAYOUT.logoSize, LAYOUT.logoSize, 3, 3, 'F');

      // Add company initials as fallback
      const companyName = companySettings?.name || 'Company';
      const initials = companyName.split(' ').map(word => word[0]).join('').substring(0, 2);
      doc.setFontSize(16);
      doc.setFont(FONTS.bold, 'bold');
      doc.setTextColor('#ffffff');
      const textWidth = doc.getTextWidth(initials);
      doc.text(initials, LAYOUT.margin + (LAYOUT.logoSize - textWidth) / 2, 35);

      startX = LAYOUT.margin + LAYOUT.logoSize + 15;
    }
  }

  // Use company settings
  const companyName = companySettings?.name || 'Company Name';
  const companyAddress = companySettings?.address || '123 Business Street';
  const companyCity = `${companySettings?.city || 'City'}, ${companySettings?.state || 'State'} ${companySettings?.zipCode || '00000'}`;
  const companyPhone = companySettings?.phone || '+1 (555) 123-4567';
  const companyEmail = companySettings?.email || 'info@company.com';

  // Company name with modern typography
  doc.setFontSize(18);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  doc.text(companyName, startX, 28);

  // Company contact details
  doc.setFontSize(8);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);

  doc.text(`• ${companyAddress}`, startX, 36);
  doc.text(`  ${companyCity}`, startX, 40);
  doc.text(`• ${companyPhone}`, startX, 44);
  doc.text(`• ${companyEmail}`, startX, 48);

  // Document title
  doc.setFontSize(28);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  const docTitle = documentType.toUpperCase();
  const titleWidth = doc.getTextWidth(docTitle);
  doc.text(docTitle, pageWidth - titleWidth - LAYOUT.margin, 28);

  // Document subtitle
  doc.setFontSize(10);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  const subtitle = 'Payment Summary';
  const subtitleWidth = doc.getTextWidth(subtitle);
  doc.text(subtitle, pageWidth - subtitleWidth - LAYOUT.margin, 36);

  // Document details
  const rightX = pageWidth - LAYOUT.margin;
  let detailY = 42;

  doc.setFontSize(9);
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);

  // Document number
  const numberText = `${documentType.toUpperCase()} #: ${documentNumber}`;
  const numberWidth = doc.getTextWidth(numberText);
  doc.text(numberText, pageWidth - numberWidth - LAYOUT.margin, detailY);

  // Date
  detailY += 5;
  const dateText = `DATE: ${date}`;
  const dateWidth = doc.getTextWidth(dateText);
  doc.text(dateText, pageWidth - dateWidth - LAYOUT.margin, detailY);

  // Separator line
  doc.setDrawColor(COLORS.border);
  doc.setLineWidth(0.5);
  doc.line(LAYOUT.margin, 60, pageWidth - LAYOUT.margin, 60);

  return 65; // Return Y position after header
};

// Helper function to add client/assignee info
const addRecipientInfo = (doc: jsPDF, title: string, name: string, email: string, phone: string, address: string, currentY: number) => {
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(10);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  doc.text(title, LAYOUT.margin, currentY);

  currentY += 6;
  doc.setFontSize(9);
  doc.setFont(FONTS.bold, 'bold');
  doc.text(name, LAYOUT.margin, currentY);

  currentY += 5;
  doc.setFont(FONTS.regular, 'normal');
  doc.setTextColor(COLORS.textLight);
  if (email) doc.text(email, LAYOUT.margin, currentY);

  currentY += 5;
  if (phone) doc.text(phone, LAYOUT.margin, currentY);

  currentY += 5;
  if (address) doc.text(address, LAYOUT.margin, currentY);

  return currentY + 10;
};

// Export Client Payment Statement to PDF
export const exportClientStatementToPDF = (
  client: Client,
  projects: Project[],
  projectAssignees: Record<string, ProjectAssignee[]>,
  companySettings?: CompanySettings,
  logoUrl?: string
) => {
  const doc = new jsPDF();
  const statementDate = new Date().toLocaleDateString();
  const statementNumber = `ST-${client.id.substring(0, 8).toUpperCase()}`;

  // Add header
  let currentY = addCompanyHeader(doc, 'Statement', statementNumber, statementDate, companySettings, logoUrl);

  // Add client info
  const clientAddress = [
    client.address,
    `${client.city}, ${client.state} ${client.zipCode}`,
    client.country
  ].filter(Boolean).join(', ');

  currentY = addRecipientInfo(
    doc,
    'CLIENT INFORMATION',
    client.name,
    client.email,
    client.phone,
    clientAddress,
    currentY
  );

  // Determine primary currency from projects (use first project's currency or USD as fallback)
  const primaryCurrency = projects.length > 0 ? projects[0].currency : 'USD';
  
  // Check if all projects use the same currency
  const hasMixedCurrencies = projects.some(p => p.currency !== primaryCurrency);
  
  // Calculate totals
  const totalBudget = projects.reduce((sum, project) => sum + project.budget, 0);
  const totalPaid = projects
    .filter(project => project.clientPaymentStatus === 'paid')
    .reduce((sum, project) => sum + project.budget, 0);
  const totalUnpaid = projects
    .filter(project => project.clientPaymentStatus !== 'paid')
    .reduce((sum, project) => sum + project.budget, 0);

  // Add summary box
  const pageWidth = doc.internal.pageSize.width;
  const boxX = pageWidth - 80;
  const boxY = currentY - 30;

  doc.setFillColor(COLORS.lightGray);
  doc.roundedRect(boxX, boxY, 60, 25, 2, 2, 'F');

  doc.setFontSize(8);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  doc.text('PAYMENT SUMMARY', boxX + 3, boxY + 5);

  doc.setFontSize(8);
  doc.setFont(FONTS.regular, 'normal');
  doc.text('Total:', boxX + 3, boxY + 10);
  doc.text(
    hasMixedCurrencies 
      ? `${formatCurrency(totalBudget, primaryCurrency)} (Mixed)` 
      : formatCurrency(totalBudget, primaryCurrency), 
    boxX + 40, boxY + 10, { align: 'right' }
  );

  doc.setTextColor(COLORS.success);
  doc.text('Paid:', boxX + 3, boxY + 15);
  doc.text(formatCurrency(totalPaid, primaryCurrency), boxX + 40, boxY + 15, { align: 'right' });

  doc.setTextColor(COLORS.warning);
  doc.text('Unpaid:', boxX + 3, boxY + 20);
  doc.text(formatCurrency(totalUnpaid, primaryCurrency), boxX + 40, boxY + 20, { align: 'right' });

  currentY += 5;

  // Projects table
  const projectRows = projects.map(project => [
    project.projectCode || '#-----',
    project.name,
    project.status.replace('-', ' '),
    new Date(project.startDate).toLocaleDateString(),
    new Date(project.endDate).toLocaleDateString(),
    formatCurrency(project.budget, project.currency),
    project.clientPaymentStatus
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Code', 'Project', 'Status', 'Start Date', 'End Date', 'Budget', 'Payment']],
    body: projectRows,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      textColor: '#ffffff',
      fontSize: 9,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 8,
      cellPadding: 3
    },
    alternateRowStyles: {
      fillColor: COLORS.lightGray
    }
  });

  // Save PDF
  doc.save(`${client.name}-payment-statement-${statementDate}.pdf`);
};

// Export Assignee Payment Statement to PDF
export const exportAssigneeStatementToPDF = (
  assignee: User,
  assignments: ProjectAssignee[],
  projects: Project[],
  clients: Client[],
  companySettings?: CompanySettings,
  logoUrl?: string
) => {
  const doc = new jsPDF();
  const statementDate = new Date().toLocaleDateString();
  const statementNumber = `ST-${(assignee.id || 'UNKNOWN').substring(0, 8).toUpperCase()}`;

  // Add header
  let currentY = addCompanyHeader(doc, 'Statement', statementNumber, statementDate, companySettings, logoUrl);

  // Add assignee info
  currentY = addRecipientInfo(
    doc,
    'ASSIGNEE INFORMATION',
    assignee.name || 'Unknown User',
    assignee.email || '',
    '',
    '',
    currentY
  );

  // Determine primary currency from assignments/projects
  const assignmentProjects = assignments.map(a => projects.find(p => p.id === a.projectId)).filter(Boolean);
  const primaryCurrency = assignmentProjects.length > 0 ? assignmentProjects[0]!.currency : 'USD';
  
  // Check if all assignments use the same currency
  const hasMixedCurrencies = assignmentProjects.some(p => p!.currency !== primaryCurrency);
  
  // Calculate totals
  const totalFees = assignments.reduce((sum, assignment) => sum + assignment.assigneeFee, 0);
  const totalPaid = assignments
    .filter(assignment => assignment.isPaid)
    .reduce((sum, assignment) => sum + assignment.assigneeFee, 0);
  const totalUnpaid = totalFees - totalPaid;

  // Add summary box
  const pageWidth = doc.internal.pageSize.width;
  const boxX = pageWidth - 80;
  const boxY = currentY - 30;

  doc.setFillColor(COLORS.lightGray);
  doc.roundedRect(boxX, boxY, 60, 25, 2, 2, 'F');

  doc.setFontSize(8);
  doc.setFont(FONTS.bold, 'bold');
  doc.setTextColor(COLORS.text);
  doc.text('PAYMENT SUMMARY', boxX + 3, boxY + 5);

  doc.setFontSize(8);
  doc.setFont(FONTS.regular, 'normal');
  doc.text('Total:', boxX + 3, boxY + 10);
  doc.text(
    hasMixedCurrencies 
      ? `${formatCurrency(totalFees, primaryCurrency)} (Mixed)` 
      : formatCurrency(totalFees, primaryCurrency), 
    boxX + 40, boxY + 10, { align: 'right' }
  );

  doc.setTextColor(COLORS.success);
  doc.text('Paid:', boxX + 3, boxY + 15);
  doc.text(formatCurrency(totalPaid, primaryCurrency), boxX + 40, boxY + 15, { align: 'right' });

  doc.setTextColor(COLORS.warning);
  doc.text('Unpaid:', boxX + 3, boxY + 20);
  doc.text(formatCurrency(totalUnpaid, primaryCurrency), boxX + 40, boxY + 20, { align: 'right' });

  currentY += 5;

  // Assignments table
  const assignmentRows = assignments.map(assignment => {
    const project = projects.find(p => p.id === assignment.projectId);

    return [
      project?.projectCode || '#-----',
      project?.name || 'Unknown Project',
      formatCurrency(assignment.assigneeFee, project?.currency || 'USD'),
      assignment.isPaid ? 'Paid' : 'Unpaid',
      assignment.paymentDate ? new Date(assignment.paymentDate).toLocaleDateString() : 'Not paid'
    ];
  });

  autoTable(doc, {
    startY: currentY,
    head: [['Code', 'Project', 'Fee', 'Status', 'Payment Date']],
    body: assignmentRows,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      textColor: '#ffffff',
      fontSize: 9,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 8,
      cellPadding: 3
    },
    alternateRowStyles: {
      fillColor: COLORS.lightGray
    }
  });

  // Save PDF
  doc.save(`${assignee.name}-payment-statement-${statementDate}.pdf`);
};
