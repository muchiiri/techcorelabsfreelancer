export type ClientLabel = 'prospect' | 'lead' | 'active' | 'inactive' | 'vip';
export type ProjectStatus = 'not-started' | 'in-progress' | 'completed' | 'on-hold';
export type ProjectType = 'website' | 'exam' | 'report' | 'quiz' | 'system' | 'seo' | 'hosting' | 'emails';
export type TaskStatus = 'todo' | 'done';
export type DocumentType = 'quote' | 'invoice' | 'receipt';
export type UserRole = 'superadmin' | 'admin' | 'user' | 'tasker';
export type Currency = 'USD' | 'KES' | 'KWD' | 'AED';
export type MessageStatus = 'new' | 'read' | 'replied' | 'archived';
export type CallStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
export type FeedbackStatus = 'new' | 'reviewed' | 'addressed' | 'archived';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[]; // Changed from single role to array of roles
  isActive: boolean;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  label?: ClientLabel;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  priority?: 'low' | 'medium' | 'high'; // Added priority field
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  projectCode: string; // Unique 6-character code like #A9904
  name: string;
  description: string;
  clientId: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  budget: number;
  currency: Currency;
  progress: number; // 0-100
  tasks: Task[];
  assignees: ProjectAssignee[]; // Multiple assignees support
  totalAssigneeFees: number;
  profit: number; // budget - totalAssigneeFees
  clientPaymentStatus: 'unpaid' | 'partial' | 'paid';
  assigneePaymentStatus: 'unpaid' | 'partial' | 'paid';
  projectType?: ProjectType; // Type of project
  numberOfPages?: number; // Number of pages for the project
  createdAt: string;
  updatedAt: string;
}

export interface DocumentSequence {
  date: string; // YYYYMMDD format
  sequence: number;
}

export interface Quote {
  id: string;
  quoteId: string; // Generated ID like #QT20241225-001
  clientId: string;
  projectId?: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
  lineItems: LineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountRate: number;
  discountAmount: number;
  total: number;
  currency: Currency;
  validUntil: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceId: string; // Generated ID like #INV20241225-001
  quoteId?: string;
  clientId: string;
  projectId?: string; // Deprecated in favor of projects array
  projects?: Project[]; // Multiple projects support
  status: 'unpaid' | 'partial' | 'paid' | 'overdue';
  lineItems: LineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountRate: number;
  discountAmount: number;
  total: number;
  paidAmount: number;
  currency: Currency;
  dueDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Receipt {
  id: string;
  receiptId: string; // Generated ID like #RPT20241225-001
  invoiceId: string;
  clientId: string;
  amount: number;
  currency: Currency;
  paymentMethod: 'cash' | 'check' | 'bank-transfer' | 'card';
  paymentDate: string;
  referenceNumber?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

// Project Assignee types
export interface ProjectAssignee {
  id: string;
  projectId: string;
  userId: string;
  assigneeFee: number;
  isPaid: boolean;
  paymentDate?: string;
  createdAt: string;
  updatedAt: string;
  // Populated relations
  user?: User;
  project?: Project;
}

// Assignee Invoice types
export type AssigneeInvoiceStatus = 'draft' | 'sent' | 'paid' | 'cancelled';

export interface AssigneeInvoice {
  id: string;
  invoiceId: string; // Generated ID like #AINV-2025-0001
  assigneeId: string;
  projectId: string;
  amount: number;
  currency: Currency;
  status: AssigneeInvoiceStatus;
  paymentDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  // Populated relations
  assignee?: User;
  project?: Project;
}

// Invoice-Project junction for multi-project invoices
export interface InvoiceProject {
  id: string;
  invoiceId: string;
  projectId: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company?: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduledCall {
  id: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
  status: CallStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerFeedback {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  overallExperience: number; // 1-10 rating
  likedMost?: string;
  servicesUsed: string[]; // Array of service types used
  serviceRatings: Record<string, number>; // Service-specific ratings
  improvementArea?: string;
  status: FeedbackStatus;
  createdAt: string;
  updatedAt: string;
}

// KYC System Types
export type KYCStatus = 'pending' | 'submitted' | 'reviewed' | 'approved' | 'rejected';
export type DomainExtension = 'com' | 'org' | 'co.ke' | 'other';
export type HostingPreference = 'self_hosted' | 'techcore_hosted';

export interface KYCRequest {
  id: string;
  clientId: string;
  generatedBy: string;
  token: string;
  expiresAt: string;
  status: KYCStatus;
  createdAt: string;
  updatedAt: string;
  // Populated relations
  client?: Client;
  generatedByUser?: User;
  submission?: KYCSubmission;
}

export interface KYCSubmission {
  id: string;
  kycRequestId: string;
  clientId: string;
  
  // Contact & Address Information
  businessName: string;
  primaryContactPerson: string;
  designationRole?: string;
  emailAddress?: string;
  phoneNumber?: string;
  physicalAddress?: string;
  postalAddress?: string;
  socialMediaHandles?: Record<string, string>; // {"tiktok": "handle", "instagram": "handle"}
  
  // Background Information
  backgroundDescription?: string;
  
  // Services/Projects
  servicesOffered?: string[];
  
  // Achievements & Statistics
  achievementsStatistics?: string;
  
  // Branding Materials
  logoUrl?: string;
  photosUrls?: string[];
  brandedMaterials?: Array<{name: string, url?: string, description?: string}>;
  
  // Content & Stories
  hasContentStories: boolean;
  contentLinks?: string[];
  
  // Mission, Vision, Values
  missionStatement?: string;
  visionStatement?: string;
  coreValues?: string[];
  
  // Domain Preferences
  preferredDomainName?: string;
  preferredDomainExtension: DomainExtension;
  domainExtensionOther?: string;
  
  // Hosting Details
  hostingPreference: HostingPreference;
  hostingCredentials?: Record<string, string>;
  
  // Point of Contact
  pocFullName?: string;
  pocPhoneEmail?: string;
  pocPositionRole?: string;
  
  // Website Management
  hasManagementTeam: boolean;
  managementTeamDetails?: Array<{name: string, role: string}>;
  wantsMaintenancePackage: boolean;
  
  // Colors & Theme
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  visualTheme?: string;
  
  // Website Objectives
  objectives?: string[];
  
  // Additional Notes
  additionalNotes?: string;
  specialFeatures?: string[];
  
  // Submission metadata
  submittedAt?: string;
  ipAddress?: string;
  userAgent?: string;
  
  createdAt: string;
  updatedAt: string;
  
  // Populated relations
  client?: Client;
  kycRequest?: KYCRequest;
}

// Form data interfaces for creating/updating
export interface KYCRequestCreate {
  clientId: string;
  expiresAt?: string; // Optional, defaults to 30 days
}

export interface KYCSubmissionCreate {
  kycRequestId: string;
  businessName: string;
  primaryContactPerson: string;
  designationRole?: string;
  emailAddress?: string;
  phoneNumber?: string;
  physicalAddress?: string;
  postalAddress?: string;
  socialMediaHandles?: Record<string, string>;
  backgroundDescription?: string;
  servicesOffered?: string[];
  achievementsStatistics?: string;
  logoUrl?: string;
  photosUrls?: string[];
  brandedMaterials?: Array<{name: string, url?: string, description?: string}>;
  hasContentStories?: boolean;
  contentLinks?: string[];
  missionStatement?: string;
  visionStatement?: string;
  coreValues?: string[];
  preferredDomainName?: string;
  preferredDomainExtension?: DomainExtension;
  domainExtensionOther?: string;
  hostingPreference?: HostingPreference;
  hostingCredentials?: Record<string, string>;
  pocFullName?: string;
  pocPhoneEmail?: string;
  pocPositionRole?: string;
  hasManagementTeam?: boolean;
  managementTeamDetails?: Array<{name: string, role: string}>;
  wantsMaintenancePackage?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  visualTheme?: string;
  objectives?: string[];
  additionalNotes?: string;
  specialFeatures?: string[];
  ipAddress?: string;
  userAgent?: string;
}
