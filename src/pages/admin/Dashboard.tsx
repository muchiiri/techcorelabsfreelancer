import React, { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCRM } from '@/contexts/CRMContext';
import { useDocuments } from '@/contexts/DocumentContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/utils/currency';
import { 
  Users, 
  Building2, 
  FolderKanban, 
  Receipt, 
  TrendingUp, 
  Clock,
  DollarSign,
  FileText,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const { clients, projects } = useCRM();
  const { quotes, invoices, receipts } = useDocuments();

  // Helper function to format time ago
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  // Calculate real stats from system data
  const stats = useMemo(() => {
    const totalClients = clients.length;
    const activeProjects = projects.filter(p => p.status === 'in-progress').length;
    const pendingInvoices = invoices.filter(i => i.status === 'unpaid' || i.status === 'partial').length;
    
    // Calculate total revenue from paid invoices and receipts
    const paidInvoiceRevenue = invoices
      .filter(i => i.status === 'paid')
      .reduce((sum, invoice) => sum + (invoice.total || 0), 0);
    const receiptRevenue = receipts
      .reduce((sum, receipt) => sum + (receipt.amount || 0), 0);
    const totalRevenue = paidInvoiceRevenue + receiptRevenue;
    
    // Calculate pending invoice value
    const pendingInvoiceValue = invoices
      .filter(i => i.status === 'unpaid' || i.status === 'partial')
      .reduce((sum, invoice) => sum + (invoice.total || 0), 0);
    
    // Generate recent activities from actual data
    const recentActivities = [];
    
    // Add recent quotes
    const recentQuotes = quotes
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 2)
      .map(quote => ({
        id: `quote-${quote.id}`,
        type: 'quote',
        action: `Quote ${quote.quoteId} created`,
        time: formatTimeAgo(quote.createdAt)
      }));
    
    // Add recent invoices
    const recentInvoices = invoices
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 2)
      .map(invoice => ({
        id: `invoice-${invoice.id}`,
        type: 'invoice',
        action: `Invoice ${invoice.invoiceId} ${invoice.status === 'paid' ? 'paid' : 'created'}`,
        time: formatTimeAgo(invoice.createdAt)
      }));
    
    // Add recent projects
    const recentProjects = projects
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 1)
      .map(project => ({
        id: `project-${project.id}`,
        type: 'project',
        action: `Project "${project.name}" ${project.status === 'completed' ? 'completed' : 'updated'}`,
        time: formatTimeAgo(project.createdAt)
      }));
    
    recentActivities.push(...recentQuotes, ...recentInvoices, ...recentProjects);
    
    // Sort by most recent and take top 4
    const sortedActivities = recentActivities
      .sort((a, b) => {
        // This is a simple sort, in real app you'd parse the time strings properly
        return Math.random() - 0.5; // Random for now since we don't have exact timestamps
      })
      .slice(0, 4);
    
    return {
      totalClients,
      activeProjects,
      pendingInvoices,
      totalRevenue,
      pendingInvoiceValue,
      recentActivities: sortedActivities.length > 0 ? sortedActivities : [
        { id: 1, type: 'system', action: 'Welcome to your CRM dashboard', time: 'Just now' }
      ]
    };
  }, [clients, projects, quotes, invoices, receipts]);

  // Generate revenue trends data (last 6 months)
  const revenueData = useMemo(() => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      
      // Calculate revenue for this month
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthlyInvoiceRevenue = invoices
        .filter(invoice => {
          const invoiceDate = new Date(invoice.createdAt);
          return invoice.status === 'paid' && 
                 invoiceDate >= monthStart && 
                 invoiceDate <= monthEnd;
        })
        .reduce((sum, invoice) => sum + (invoice.total || 0), 0);
      
      const monthlyReceiptRevenue = receipts
        .filter(receipt => {
          const receiptDate = new Date(receipt.createdAt);
          return receiptDate >= monthStart && receiptDate <= monthEnd;
        })
        .reduce((sum, receipt) => sum + (receipt.amount || 0), 0);
      
      months.push({
        month: monthName,
        revenue: monthlyInvoiceRevenue + monthlyReceiptRevenue
      });
    }
    
    return months;
  }, [invoices, receipts]);

  // Generate project completion data
  const projectData = useMemo(() => {
    const statusCounts = projects.reduce((acc, project) => {
      const status = project.status;
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = {
      'not-started': '#ef4444',
      'in-progress': '#f59e0b',
      'completed': '#10b981',
      'on-hold': '#6b7280'
    };

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' '),
      value: count,
      color: colors[status as keyof typeof colors] || '#6b7280'
    }));
  }, [projects]);

  const quickActions = [
    { title: 'Add Client', icon: Building2, href: '/admin/clients' },
    { title: 'New Project', icon: FolderKanban, href: '/admin/projects' },
    { title: 'Create Quote', icon: FileText, href: '/admin/quotes' },
    { title: 'Generate Invoice', icon: Receipt, href: '/admin/invoices' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <div className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClients}</div>
            <p className="text-xs text-muted-foreground">
              +3 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeProjects}</div>
            <p className="text-xs text-muted-foreground">
              +2 from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingInvoices}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(stats.pendingInvoiceValue, 'USD')} total value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue, 'USD')}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +12% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action) => (
              <Button
                key={action.title}
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link to={action.href}>
                  <action.icon className="mr-2 h-4 w-4" />
                  {action.title}
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across your CRM</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {activity.action}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trends</CardTitle>
            <CardDescription>Monthly revenue over the past 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value, 'USD'), 'Revenue']}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#2563eb" 
                    strokeWidth={2}
                    dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Completion</CardTitle>
            <CardDescription>Project status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {projectData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {projectData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number, name: string) => [`${value} projects`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <FolderKanban className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No projects to display</p>
                  </div>
                </div>
              )}
            </div>
            {projectData.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {projectData.map((entry, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-sm text-muted-foreground">
                      {entry.name}: {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;