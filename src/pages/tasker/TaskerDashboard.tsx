import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/utils/currency';
import { 
  Calendar,
  DollarSign,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import { assigneeInvoiceService } from '@/services/database-freelancer';
import type { ProjectAssignee, AssigneeInvoice } from '@/types';

interface TaskerDashboardProps {
  defaultTab?: 'projects' | 'invoices';
}

const TaskerDashboard: React.FC<TaskerDashboardProps> = ({ defaultTab = 'projects' }) => {
  const { user } = useAuth();
  const [assignedProjects, setAssignedProjects] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<AssigneeInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeProjects: 0,
    completedProjects: 0,
    totalEarned: 0,
    pendingPayments: 0
  });

  useEffect(() => {
    const loadTaskerData = async () => {
      if (!user) return;
      
      setLoading(true);
      
      try {
        // Load assigned projects - the service already returns project data
        const assigneeData = await projectAssigneeService.getByUserId(user.id);
        
        setAssignedProjects(assigneeData);
        
        // Load invoices
        const invoiceData = await assigneeInvoiceService.getByAssigneeId(user.id);
        setInvoices(invoiceData || []);
        
        // Calculate stats
        const active = assigneeData.filter(p => 
          p.project?.status !== 'completed' && p.project?.status !== 'cancelled'
        ).length;
        
        const completed = assigneeData.filter(p => 
          p.project?.status === 'completed'
        ).length;
        
        const earned = assigneeData
          .filter(p => p.isPaid)
          .reduce((sum, p) => sum + (p.assigneeFee || 0), 0);
        
        const pending = assigneeData
          .filter(p => !p.isPaid)
          .reduce((sum, p) => sum + (p.assigneeFee || 0), 0);
        
        setStats({
          activeProjects: active,
          completedProjects: completed,
          totalEarned: earned,
          pendingPayments: pending
        });
      } catch (error) {
        console.error('Error loading tasker data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadTaskerData();
  }, [user]);

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'not-started':
        return 'bg-gray-100 text-gray-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'on-hold':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getInvoiceStatusColor = (status: string): string => {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tasker Dashboard</h1>
        <p className="text-muted-foreground">View your assigned projects and payment status</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-blue-500 mr-2" />
              <div className="text-2xl font-bold">{stats.activeProjects}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
              <div className="text-2xl font-bold">{stats.completedProjects}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earned</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <DollarSign className="h-5 w-5 text-green-500 mr-2" />
              <div className="text-2xl font-bold">{formatCurrency(stats.totalEarned, assignedProjects[0]?.project?.currency || 'USD')}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
              <div className="text-2xl font-bold">{formatCurrency(stats.pendingPayments, assignedProjects[0]?.project?.currency || 'USD')}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="projects">My Projects</TabsTrigger>
          <TabsTrigger value="invoices">My Invoices</TabsTrigger>
        </TabsList>
        
        <TabsContent value="projects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Assigned Projects</CardTitle>
              <CardDescription>
                Projects you are currently assigned to work on
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : assignedProjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  You don't have any assigned projects yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {assignedProjects.map((assignment) => (
                    <Card key={assignment.id} className="overflow-hidden">
                      <div className="p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium">{assignment.project?.name || 'Loading...'}</h3>
                            <p className="text-sm text-muted-foreground">
                              Assigned: {new Date(assignment.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className={getStatusColor(assignment.project?.status || 'not-started')}>
                            {assignment.project?.status?.replace('-', ' ').toUpperCase() || 'NOT STARTED'}
                          </Badge>
                        </div>
                        
                        {assignment.project?.description && (
                          <div className="mt-2">
                            <p className="text-sm text-muted-foreground">{assignment.project.description}</p>
                          </div>
                        )}
                        
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{assignment.project?.progress || 0}%</span>
                          </div>
                          <Progress value={assignment.project?.progress || 0} className="h-2" />
                        </div>
                        
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium">Your Fee</p>
                            <p className="text-lg font-bold text-green-600">
                              {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Payment Status</p>
                            <Badge variant="outline" className={assignment.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                              {assignment.isPaid ? 'Paid' : 'Pending'}
                            </Badge>
                          </div>
                        </div>
                        
                        {assignment.project?.startDate && (
                          <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium">Start Date</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(assignment.project.startDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">End Date</p>
                              <p className="text-sm text-muted-foreground">
                                {assignment.project.endDate ? new Date(assignment.project.endDate).toLocaleDateString() : 'Not set'}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {assignment.paymentDate && (
                          <div className="mt-2">
                            <p className="text-sm font-medium">Payment Date</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(assignment.paymentDate).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Invoices</CardTitle>
              <CardDescription>
                Invoices generated for your completed work
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : invoices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  You don't have any invoices yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {invoices.map((invoice) => (
                    <Card key={invoice.id} className="overflow-hidden">
                      <div className="p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium">Invoice #{invoice.invoice_number}</h3>
                            <p className="text-sm text-muted-foreground">
                              Created: {new Date(invoice.invoice_date).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className={getInvoiceStatusColor(invoice.status)}>
                            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </Badge>
                        </div>
                        
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium">Amount</p>
                            <p className="text-sm text-muted-foreground">
                              {formatCurrency(invoice.amount, 'USD')}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Due Date</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(invoice.due_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        
                        {invoice.payment_date && (
                          <div className="mt-2">
                            <p className="text-sm font-medium">Payment Date</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(invoice.payment_date).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                        
                        {invoice.notes && (
                          <div className="mt-2">
                            <p className="text-sm font-medium">Notes</p>
                            <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                          </div>
                        )}
                        
                        <div className="mt-4">
                          <Button variant="outline" size="sm" className="w-full">
                            <FileText className="h-4 w-4 mr-2" />
                            View Invoice
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TaskerDashboard;
