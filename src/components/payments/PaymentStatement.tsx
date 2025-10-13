import React, { useState, useEffect } from 'react';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import { useSettings } from '@/contexts/SettingsContext';
import { exportClientStatementToPDF, exportAssigneeStatementToPDF } from '@/utils/paymentStatementPDF';
import type { Client, Project, ProjectAssignee, User } from '@/types';

// UI Components
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

// Icons
import { Download, Printer, Mail } from 'lucide-react';

interface ClientStatementProps {
  client: Client;
  projects: Project[];
  projectAssignees: Record<string, ProjectAssignee[]>;
  users: User[];
  onClose: () => void;
}

interface StatementFilters {
  showPaid: boolean;
  showUnpaid: boolean;
}

interface AssigneeStatementProps {
  assignee: User;
  assignments: ProjectAssignee[];
  projects: Project[];
  clients: Client[];
  onClose: () => void;
}

// Function to export data to CSV
const exportToCSV = (data: any[], filename: string) => {
  // Check if data is valid
  if (!data || !data.length || !Object.keys(data[0]).length) {
    console.error('No data to export to CSV');
    alert('No data to export to CSV');
    return;
  }
  
  try {
    // Convert data to CSV format
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => {
      return Object.values(row).map(value => {
        // Handle values that might contain commas by wrapping in quotes
        if (value === null || value === undefined) return '';
        const stringValue = String(value);
        return stringValue.includes(',') ? `"${stringValue}"` : stringValue;
      }).join(',');
    });
    const csv = [headers, ...rows].join('\n');
    
    // Create a blob and download link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL object
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    alert('Error exporting to CSV. Please try again.');
  }
};

export const ClientPaymentStatement: React.FC<ClientStatementProps> = ({
  client,
  projects,
  projectAssignees,
  users,
  onClose,
}) => {
  const { companySettings, getLogoUrl } = useSettings();
  
  // State for filters
  const [filters, setFilters] = useState<StatementFilters>({
    showPaid: true,
    showUnpaid: true
  });
  // Apply filters to projects
  const clientProjects = projects
    .filter(project => project.clientId === client.id)
    .filter(project => {
      if (filters.showPaid && project.clientPaymentStatus === 'paid') return true;
      if (filters.showUnpaid && project.clientPaymentStatus !== 'paid') return true;
      return false;
    });
  
  // Calculate totals
  const totalBudget = clientProjects.reduce((sum, project) => sum + project.budget, 0);
  const totalPaid = clientProjects
    .filter(project => project.clientPaymentStatus === 'paid')
    .reduce((sum, project) => sum + project.budget, 0);
  const totalPartial = clientProjects
    .filter(project => project.clientPaymentStatus === 'partial')
    .reduce((sum, project) => sum + project.budget, 0);
  const totalUnpaid = clientProjects
    .filter(project => project.clientPaymentStatus === 'unpaid')
    .reduce((sum, project) => sum + project.budget, 0);
  
  // Get today's date for the statement
  const statementDate = new Date().toLocaleDateString();
  
  // Prepare data for CSV export
  const prepareCSVData = () => {
    return clientProjects.map(project => ({
      ProjectCode: project.projectCode || '',
      Project: project.name,
      Status: project.status,
      StartDate: new Date(project.startDate).toLocaleDateString(),
      EndDate: new Date(project.endDate).toLocaleDateString(),
      Budget: `${project.currency} ${project.budget}`,
      PaymentStatus: project.clientPaymentStatus
    }));
  };
  
  return (
    <Card className="w-full" id="client-statement">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Payment Statement</CardTitle>
          <CardDescription>Client: {client.name}</CardDescription>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">Statement Date: {statementDate}</p>
          <p className="text-sm text-muted-foreground">Statement #: ST-{client.id.substring(0, 8)}</p>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Client Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Client Information</h3>
            <p className="font-medium">{client.name}</p>
            <p>{client.company}</p>
            <p>{client.email}</p>
            <p>{client.phone}</p>
            <p>
              {client.address && `${client.address}, `}
              {client.city && `${client.city}, `}
              {client.state && `${client.state} `}
              {client.zipCode && `${client.zipCode}, `}
              {client.country}
            </p>
          </div>
          
          <div className="text-right">
            <h3 className="text-sm font-medium text-muted-foreground">Payment Summary</h3>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Total Budget:</span>
                <span className="font-medium">{formatCurrency(totalBudget, 'USD')}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid:</span>
                <span className="font-medium text-green-600 dark:text-green-400">{formatCurrency(totalPaid, 'USD')}</span>
              </div>
              <div className="flex justify-between">
                <span>Partial:</span>
                <span className="font-medium text-amber-600 dark:text-amber-400">{formatCurrency(totalPartial, 'USD')}</span>
              </div>
              <div className="flex justify-between">
                <span>Unpaid:</span>
                <span className="font-medium text-red-600 dark:text-red-400">{formatCurrency(totalUnpaid, 'USD')}</span>
              </div>
            </div>
          </div>
        </div>
        
        <Separator />
        
        {/* Projects Table */}
        <div>
          <h3 className="text-lg font-medium mb-3">Projects</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Payment Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientProjects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-mono font-bold text-primary">
                        {project.projectCode || '#-----'}
                      </span>
                      <span>{project.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={project.status === 'completed' ? 'default' : 'outline'}>
                      {project.status.replace('-', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(project.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(project.endDate).toLocaleDateString()}</TableCell>
                  <TableCell>{formatCurrency(project.budget, project.currency)}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={
                        project.clientPaymentStatus === 'paid' ? 'default' : 
                        project.clientPaymentStatus === 'partial' ? 'secondary' : 'destructive'
                      }
                    >
                      {project.clientPaymentStatus}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <Separator />
        
        {/* Assignees Section */}
        <div>
          <h3 className="text-lg font-medium mb-3">Project Assignees</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Payment Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientProjects.map((project) => {
                const assignees = projectAssignees[project.id] || [];
                
                return assignees.map((assignee) => (
                  <TableRow key={`${project.id}-${assignee.id}`}>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          {project.projectCode || '#-----'}
                        </span>
                        <span>{project.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {assignee.user?.name || 'Unknown'}
                    </TableCell>
                    <TableCell>{formatCurrency(assignee.assigneeFee, project.currency)}</TableCell>
                    <TableCell>
                      <Badge variant={assignee.isPaid ? 'default' : 'destructive'}>
                        {assignee.isPaid ? 'Paid' : 'Unpaid'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ));
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      
      <CardFooter className="flex flex-col gap-4">
        <div className="w-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Checkbox 
              id="show-paid"
              checked={filters.showPaid}
              onCheckedChange={(checked) => 
                setFilters(prev => ({ ...prev, showPaid: checked === true }))
              }
            />
            <Label htmlFor="show-paid">Show Paid</Label>
            
            <Checkbox 
              id="show-unpaid"
              checked={filters.showUnpaid}
              onCheckedChange={(checked) => 
                setFilters(prev => ({ ...prev, showUnpaid: checked === true }))
              }
              className="ml-4"
            />
            <Label htmlFor="show-unpaid">Show Unpaid</Label>
          </div>
        </div>
        
        <div className="w-full flex justify-between">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-2" />
              Email
            </Button>
            <Button variant="outline" size="sm">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportToCSV(prepareCSVData(), `${client.name}-payment-statement`)}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button 
              size="sm"
              onClick={() => exportClientStatementToPDF(
                client,
                clientProjects,
                projectAssignees,
                companySettings,
                getLogoUrl()
              )}
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};

export const AssigneePaymentStatement: React.FC<AssigneeStatementProps> = ({
  assignee,
  assignments,
  projects,
  clients,
  onClose,
}) => {
  const { companySettings, getLogoUrl } = useSettings();
  
  // State for filters
  const [filters, setFilters] = useState<StatementFilters>({
    showPaid: true,
    showUnpaid: true
  });
  // Apply filters to assignments
  const filteredAssignments = assignments.filter(assignment => {
    if (filters.showPaid && assignment.isPaid) return true;
    if (filters.showUnpaid && !assignment.isPaid) return true;
    return false;
  });
  
  // Calculate totals
  const totalFees = assignments.reduce((sum, assignment) => sum + assignment.assigneeFee, 0);
  const totalPaid = assignments
    .filter(assignment => assignment.isPaid)
    .reduce((sum, assignment) => sum + assignment.assigneeFee, 0);
  const totalUnpaid = assignments
    .filter(assignment => !assignment.isPaid)
    .reduce((sum, assignment) => sum + assignment.assigneeFee, 0);
    
  // Prepare data for CSV export
  const prepareCSVData = () => {
    return filteredAssignments.map(assignment => {
      const project = projects.find(p => p.id === assignment.projectId);
      const client = project ? clients.find(c => c.id === project.clientId) : null;
      
      return {
        Project: project?.name || 'Unknown Project',
        Client: client?.name || 'Unknown Client',
        Fee: `${project?.currency || 'USD'} ${assignment.assigneeFee}`,
        PaymentStatus: assignment.isPaid ? 'Paid' : 'Unpaid',
        PaymentDate: assignment.paymentDate ? new Date(assignment.paymentDate).toLocaleDateString() : 'Not paid'
      };
    });
  };
  
  // Get today's date for the statement
  const statementDate = new Date().toLocaleDateString();
  
  return (
    <Card className="w-full" id="assignee-statement">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Payment Statement</CardTitle>
          <CardDescription>Assignee: {assignee.name || 'Unknown User'}</CardDescription>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">Statement Date: {statementDate}</p>
          <p className="text-sm text-muted-foreground">Statement #: ST-{(assignee.id || Math.random().toString(36).substring(2, 10)).substring(0, 8)}</p>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Assignee Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Assignee Information</h3>
            <p className="font-medium">{assignee.name || 'Unknown User'}</p>
            <p>{assignee.email || 'No email available'}</p>
            <p>Role: {assignee.roles?.join(', ') || 'User'}</p>
          </div>
          
          <div className="text-right">
            <h3 className="text-sm font-medium text-muted-foreground">Payment Summary</h3>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Total Fees:</span>
                <span className="font-medium">{formatCurrency(totalFees, 'USD')}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid:</span>
                <span className="font-medium text-green-600 dark:text-green-400">{formatCurrency(totalPaid, 'USD')}</span>
              </div>
              <div className="flex justify-between">
                <span>Unpaid:</span>
                <span className="font-medium text-red-600 dark:text-red-400">{formatCurrency(totalUnpaid, 'USD')}</span>
              </div>
            </div>
          </div>
        </div>
        
        <Separator />
        
        {/* Assignments Table */}
        <div>
          <h3 className="text-lg font-medium mb-3">Project Assignments</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead>Payment Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((assignment) => {
                const project = projects.find(p => p.id === assignment.projectId);
                const client = project ? clients.find(c => c.id === project.clientId) : null;
                
                return (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          {project?.projectCode || '#-----'}
                        </span>
                        <span>{project?.name || 'Unknown Project'}</span>
                      </div>
                    </TableCell>
                    <TableCell>{client?.name || 'Unknown Client'}</TableCell>
                    <TableCell>{formatCurrency(assignment.assigneeFee, project?.currency || 'USD')}</TableCell>
                    <TableCell>
                      <Badge variant={assignment.isPaid ? 'default' : 'destructive'}>
                        {assignment.isPaid ? 'Paid' : 'Unpaid'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {assignment.paymentDate ? new Date(assignment.paymentDate).toLocaleDateString() : 'Not paid'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        
        <Separator />
        
        {/* Project Details */}
        <div>
          <h3 className="text-lg font-medium mb-3">Project Details</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Client Payment Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((assignment) => {
                const project = projects.find(p => p.id === assignment.projectId);
                
                if (!project) return null;
                
                return (
                  <TableRow key={`details-${assignment.id}`}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          {project.projectCode || '#-----'}
                        </span>
                        <span>{project.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={project.status === 'completed' ? 'default' : 'outline'}>
                        {project.status.replace('-', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(project.startDate).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(project.endDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          project.clientPaymentStatus === 'paid' ? 'default' : 
                          project.clientPaymentStatus === 'partial' ? 'secondary' : 'destructive'
                        }
                      >
                        {project.clientPaymentStatus}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      
      <CardFooter className="flex flex-col gap-4">
        <div className="w-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Checkbox 
              id="show-paid-assignee"
              checked={filters.showPaid}
              onCheckedChange={(checked) => 
                setFilters(prev => ({ ...prev, showPaid: checked === true }))
              }
            />
            <Label htmlFor="show-paid-assignee">Show Paid</Label>
            
            <Checkbox 
              id="show-unpaid-assignee"
              checked={filters.showUnpaid}
              onCheckedChange={(checked) => 
                setFilters(prev => ({ ...prev, showUnpaid: checked === true }))
              }
              className="ml-4"
            />
            <Label htmlFor="show-unpaid-assignee">Show Unpaid</Label>
          </div>
        </div>
        
        <div className="w-full flex justify-between">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-2" />
              Email
            </Button>
            <Button variant="outline" size="sm">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportToCSV(prepareCSVData(), `${assignee.name}-payment-statement`)}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button 
              size="sm"
              onClick={() => exportAssigneeStatementToPDF(
                assignee,
                filteredAssignments,
                projects,
                clients,
                companySettings,
                getLogoUrl()
              )}
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};
