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
  FileText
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
        <Button onClick={handleDownloadStatement} className="gap-2">
          <Download className="h-4 w-4" />
          Download Statement
        </Button>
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
          
          <div className="mt-4">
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
          </div>
        </CardContent>
      </Card>

      {/* Payment History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>
            Complete history of your project payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No payment records found matching your filters.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Client</TableHead>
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
                      {assignment.project?.name || 'Loading...'}
                    </TableCell>
                    <TableCell>
                      {getClientName(assignment.project?.clientId || '')}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TaskerPayments;
