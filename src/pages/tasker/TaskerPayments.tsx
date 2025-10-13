import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCRM } from '@/contexts/CRMContext';
import { useSettings } from '@/contexts/SettingsContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrency } from '@/utils/currency';
import { exportAssigneeStatementToPDF } from '@/utils/paymentStatementPDF';
import { toast } from '@/hooks/use-toast';
import { 
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  TrendingUp,
  Filter,
  Download,
  FileText,
  Grid3x3,
  List
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import type { ProjectAssignee } from '@/types';

const TaskerPayments: React.FC = () => {
  const { user } = useAuth();
  const { clients, projects } = useCRM();
  const { companySettings, getLogoUrl } = useSettings();
  const [assignments, setAssignments] = useState<ProjectAssignee[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isStatementDialogOpen, setIsStatementDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    // Default to grid for mobile (<640px)
    return typeof window !== 'undefined' && window.innerWidth < 640 ? 'grid' : 'list';
  });

  useEffect(() => {
    const loadPayments = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const data = await projectAssigneeService.getByUserId(user.id);
        setAssignments(data);
      } catch (error) {
        console.error('Error loading payments:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadPayments();
  }, [user]);

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Unknown Client';
  };

  // Filter payments
  const filteredPayments = assignments.filter(assignment => {
    const matchesPayment = paymentFilter === 'all' || 
                          (paymentFilter === 'paid' && assignment.isPaid) ||
                          (paymentFilter === 'unpaid' && !assignment.isPaid);
    
    let matchesDate = true;
    if (startDate && assignment.paymentDate) {
      matchesDate = new Date(assignment.paymentDate) >= new Date(startDate);
    }
    if (endDate && assignment.paymentDate) {
      matchesDate = matchesDate && new Date(assignment.paymentDate) <= new Date(endDate);
    }
    
    return matchesPayment && matchesDate;
  });

  const stats = {
    totalEarned: assignments.filter(a => a.isPaid).reduce((sum, a) => sum + (a.assigneeFee || 0), 0),
    pendingPayments: assignments.filter(a => !a.isPaid).reduce((sum, a) => sum + (a.assigneeFee || 0), 0),
    paidCount: assignments.filter(a => a.isPaid).length,
    unpaidCount: assignments.filter(a => !a.isPaid).length
  };

  // Calculate monthly earnings for the current year
  const currentYear = new Date().getFullYear();
  const monthlyEarnings = Array(12).fill(0);
  assignments.filter(a => a.isPaid && a.paymentDate).forEach(assignment => {
    const paymentDate = new Date(assignment.paymentDate!);
    if (paymentDate.getFullYear() === currentYear) {
      monthlyEarnings[paymentDate.getMonth()] += assignment.assigneeFee || 0;
    }
  });

  const primaryCurrency = assignments[0]?.project?.currency || 'USD';

  const handleDownloadStatement = () => {
    if (!user) return;
    
    try {
      const logoUrl = getLogoUrl();
      exportAssigneeStatementToPDF(
        user,
        assignments,
        projects,
        clients,
        companySettings,
        logoUrl || undefined
      );
      
      toast({
        title: 'Statement Generated',
        description: 'Your payment statement has been downloaded successfully.',
      });
    } catch (error) {
      console.error('Error generating statement:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate payment statement. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Payments</h1>
          <p className="text-muted-foreground">Track your payment history and status</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setIsStatementDialogOpen(true)} 
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            View Statement
          </Button>
          <Button onClick={handleDownloadStatement} className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earned</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <DollarSign className="h-5 w-5 text-green-500 mr-2" />
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalEarned, primaryCurrency)}
              </div>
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
              <div className="text-2xl font-bold text-yellow-600">
                {formatCurrency(stats.pendingPayments, primaryCurrency)}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Paid Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
              <div className="text-2xl font-bold">{stats.paidCount}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unpaid Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-orange-500 mr-2" />
              <div className="text-2xl font-bold">{stats.unpaidCount}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Earnings Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Monthly Earnings ({currentYear})
          </CardTitle>
          <CardDescription>Your earnings breakdown for the current year</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => (
              <div key={month} className="text-center">
                <p className="text-sm text-muted-foreground">{month}</p>
                <p className="text-lg font-bold">
                  {monthlyEarnings[index] > 0 ? formatCurrency(monthlyEarnings[index], primaryCurrency) : '-'}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="payment-filter">Payment Status</Label>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Payments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                setPaymentFilter('all');
                setStartDate('');
                setEndDate('');
              }}
            >
              Reset Filters
            </Button>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="gap-2"
              >
                <Grid3x3 className="h-4 w-4" />
                Grid
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="gap-2"
              >
                <List className="h-4 w-4" />
                List
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      {loading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      ) : filteredPayments.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <div className="text-center text-muted-foreground">
              No payment records found matching your filters.
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPayments.map((assignment) => (
            <Card key={assignment.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                        {assignment.project?.projectCode || '#-----'}
                      </span>
                    </div>
                    <CardTitle className="text-base line-clamp-2">
                      {assignment.project?.name || 'Loading...'}
                    </CardTitle>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={assignment.isPaid ? 'bg-green-100 text-green-800 border-green-300' : 'bg-yellow-100 text-yellow-800 border-yellow-300'}
                  >
                    <div className="flex items-center gap-1">
                      {assignment.isPaid ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {assignment.isPaid ? 'Paid' : 'Pending'}
                    </div>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Fee Amount</span>
                  <span className="font-semibold text-lg text-green-600">
                    {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                  </span>
                </div>
                {assignment.paymentDate && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Payment Date</span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      {new Date(assignment.paymentDate).toLocaleDateString()}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Assigned On</span>
                  <span>{assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : '-'}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* List View - Table */
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>
              Complete history of your project payments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Fee Amount</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Assignment Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          {assignment.project?.projectCode || '#-----'}
                        </span>
                        <span>{assignment.project?.name || 'Loading...'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={assignment.isPaid ? 'bg-green-100 text-green-800 border-green-300' : 'bg-yellow-100 text-yellow-800 border-yellow-300'}
                      >
                        <div className="flex items-center gap-1">
                          {assignment.isPaid ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {assignment.isPaid ? 'Paid' : 'Pending'}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {assignment.paymentDate ? (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {new Date(assignment.paymentDate).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Not paid yet</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Payment Statement Dialog */}
      <Dialog open={isStatementDialogOpen} onOpenChange={setIsStatementDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Payment Statement
            </DialogTitle>
            <DialogDescription>
              Complete overview of your assignments and payment status
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Header Info */}
            <div className="bg-muted/50 p-6 rounded-lg border">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Assignee Name</p>
                  <p className="font-semibold text-lg">{user?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Generated On</p>
                  <p className="font-medium">{new Date().toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Assignments</p>
                  <p className="font-medium">{assignments.length}</p>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-green-200 bg-green-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Earned</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(stats.totalEarned, primaryCurrency)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.paidCount} {stats.paidCount === 1 ? 'project' : 'projects'}
                      </p>
                    </div>
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-yellow-200 bg-yellow-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {formatCurrency(stats.pendingPayments, primaryCurrency)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.unpaidCount} {stats.unpaidCount === 1 ? 'project' : 'projects'}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-blue-200 bg-blue-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Expected</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatCurrency(stats.totalEarned + stats.pendingPayments, primaryCurrency)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        All assignments
                      </p>
                    </div>
                    <DollarSign className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Projects Breakdown - Paid */}
            {assignments.filter(a => a.isPaid).length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Paid Projects ({assignments.filter(a => a.isPaid).length})
                </h3>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader className="bg-green-50">
                      <TableRow>
                        <TableHead>Project</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Fee</TableHead>
                        <TableHead>Payment Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignments.filter(a => a.isPaid).map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="font-medium">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-mono font-bold text-primary">
                                {assignment.project?.projectCode || '#-----'}
                              </span>
                              <span>{assignment.project?.name || 'N/A'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {getClientName(assignment.project?.clientId || '')}
                          </TableCell>
                          <TableCell className="font-semibold text-green-600">
                            {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                          </TableCell>
                          <TableCell className="text-sm">
                            {assignment.paymentDate 
                              ? new Date(assignment.paymentDate).toLocaleDateString()
                              : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Projects Breakdown - Unpaid */}
            {assignments.filter(a => !a.isPaid).length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  Pending Payments ({assignments.filter(a => !a.isPaid).length})
                </h3>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader className="bg-yellow-50">
                      <TableRow>
                        <TableHead>Project</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Fee</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignments.filter(a => !a.isPaid).map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="font-medium">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-mono font-bold text-primary">
                                {assignment.project?.projectCode || '#-----'}
                              </span>
                              <span>{assignment.project?.name || 'N/A'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {getClientName(assignment.project?.clientId || '')}
                          </TableCell>
                          <TableCell className="font-semibold text-yellow-600">
                            {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                              Pending
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setIsStatementDialogOpen(false)}>
                Close
              </Button>
              <Button onClick={() => {
                handleDownloadStatement();
                setIsStatementDialogOpen(false);
              }} className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TaskerPayments;
