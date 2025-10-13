import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/utils/currency';
import { 
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import type { ProjectAssignee } from '@/types';

const TaskerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [assignedProjects, setAssignedProjects] = useState<any[]>([]);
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

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : assignedProjects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No Data Available</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start taking on projects to see your analytics
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Completion Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {assignedProjects.length > 0 
                        ? Math.round((stats.completedProjects / assignedProjects.length) * 100)
                        : 0}%
                    </span>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Good
                    </Badge>
                  </div>
                  <Progress 
                    value={assignedProjects.length > 0 ? (stats.completedProjects / assignedProjects.length) * 100 : 0} 
                    className="h-2" 
                  />
                  <p className="text-xs text-muted-foreground">
                    {stats.completedProjects} of {assignedProjects.length} projects completed
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Average Fee
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold">
                    {formatCurrency(
                      assignedProjects.length > 0 
                        ? assignedProjects.reduce((sum, a) => sum + (a.assigneeFee || 0), 0) / assignedProjects.length
                        : 0,
                      assignedProjects[0]?.project?.currency || 'USD'
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Per project average
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Payment Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {assignedProjects.length > 0
                        ? Math.round((assignedProjects.filter(a => a.isPaid).length / assignedProjects.length) * 100)
                        : 0}%
                    </span>
                  </div>
                  <Progress 
                    value={assignedProjects.length > 0 ? (assignedProjects.filter(a => a.isPaid).length / assignedProjects.length) * 100 : 0} 
                    className="h-2" 
                  />
                  <p className="text-xs text-muted-foreground">
                    {assignedProjects.filter(a => a.isPaid).length} projects paid
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Earnings Over Time */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Earnings Over Time
                  </CardTitle>
                  <CardDescription>
                    Monthly earnings breakdown for the last 6 months
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {(() => {
                const monthlyEarnings: { [key: string]: number } = {};
                const now = new Date();
                
                // Initialize last 6 months
                for (let i = 5; i >= 0; i--) {
                  const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
                  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                  monthlyEarnings[key] = 0;
                }
                
                // Calculate earnings per month
                assignedProjects.forEach(assignment => {
                  if (assignment.isPaid && assignment.paymentDate) {
                    const date = new Date(assignment.paymentDate);
                    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                    if (monthlyEarnings[key] !== undefined) {
                      monthlyEarnings[key] += assignment.assigneeFee || 0;
                    }
                  }
                });
                
                const maxEarning = Math.max(...Object.values(monthlyEarnings), 1);
                
                return (
                  <div className="space-y-4">
                    {/* Chart Area */}
                    <div className="relative h-64 flex items-end justify-between gap-2 px-2">
                      {/* Y-axis gridlines */}
                      <div className="absolute inset-0 flex flex-col justify-between py-2">
                        {[100, 75, 50, 25, 0].map((percent) => (
                          <div key={percent} className="flex items-center">
                            <span className="text-xs text-muted-foreground w-16 text-right pr-2">
                              {formatCurrency((maxEarning * percent) / 100, assignedProjects[0]?.project?.currency || 'USD')}
                            </span>
                            <div className="flex-1 border-t border-dashed border-muted-foreground/20"></div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Bars */}
                      {Object.entries(monthlyEarnings).map(([month, amount], index) => {
                        const [year, monthNum] = month.split('-');
                        const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('en-US', { month: 'short' });
                        const heightPercentage = (amount / maxEarning) * 100;
                        
                        return (
                          <div key={month} className="flex-1 flex flex-col items-center gap-2 relative z-10">
                            {/* Bar */}
                            <div className="w-full flex flex-col items-center">
                              <div 
                                className="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t-lg transition-all duration-500 hover:from-green-600 hover:to-green-500 cursor-pointer relative group"
                                style={{ height: `${Math.max(heightPercentage, 2)}%` }}
                              >
                                {/* Tooltip on hover */}
                                {amount > 0 && (
                                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {formatCurrency(amount, assignedProjects[0]?.project?.currency || 'USD')}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Month label */}
                            <div className="text-xs font-medium text-center">
                              <div>{monthName}</div>
                              <div className="text-muted-foreground text-[10px]">'{year.slice(-2)}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Legend/Summary */}
                    <div className="flex items-center justify-center gap-6 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded bg-gradient-to-t from-green-500 to-green-400"></div>
                        <span className="text-sm text-muted-foreground">Monthly Earnings</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Total: </span>
                        <span className="font-bold">
                          {formatCurrency(
                            Object.values(monthlyEarnings).reduce((sum, val) => sum + val, 0),
                            assignedProjects[0]?.project?.currency || 'USD'
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {/* Project Completion Time Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Project Completion Time
                </CardTitle>
                <CardDescription>
                  Average time to complete projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(() => {
                    const completedWithDates = assignedProjects.filter(
                      a => a.project?.status === 'completed' && a.project?.startDate && a.project?.endDate
                    );
                    
                    if (completedWithDates.length === 0) {
                      return (
                        <div className="text-center py-8 text-muted-foreground">
                          <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No completed projects with dates yet</p>
                        </div>
                      );
                    }
                    
                    const avgDays = completedWithDates.reduce((sum, a) => {
                      const start = new Date(a.project!.startDate);
                      const end = new Date(a.project!.endDate);
                      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                      return sum + days;
                    }, 0) / completedWithDates.length;
                    
                    return (
                      <>
                        <div className="text-center py-4">
                          <div className="text-4xl font-bold text-primary">{Math.round(avgDays)}</div>
                          <p className="text-sm text-muted-foreground mt-1">Days average</p>
                        </div>
                        <div className="space-y-2 mt-4">
                          {completedWithDates.slice(0, 5).map(assignment => {
                            const start = new Date(assignment.project!.startDate);
                            const end = new Date(assignment.project!.endDate);
                            const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                            
                            return (
                              <div key={assignment.id} className="flex items-center justify-between text-sm">
                                <div className="flex flex-col gap-1 flex-1 mr-2 truncate">
                                  <span className="text-xs font-mono font-bold text-primary">
                                    {assignment.project?.projectCode || '#-----'}
                                  </span>
                                  <span className="text-muted-foreground truncate">
                                    {assignment.project?.name}
                                  </span>
                                </div>
                                <Badge variant="outline">{days} days</Badge>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Tasks vs Earnings
                </CardTitle>
                <CardDescription>
                  Task completion correlation with earnings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(() => {
                    const projectsWithTasks = assignedProjects.filter(
                      a => a.project?.tasks && a.project.tasks.length > 0
                    );
                    
                    if (projectsWithTasks.length === 0) {
                      return (
                        <div className="text-center py-8 text-muted-foreground">
                          <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No projects with tasks yet</p>
                        </div>
                      );
                    }
                    
                    const totalTasks = projectsWithTasks.reduce((sum, a) => sum + (a.project?.tasks?.length || 0), 0);
                    const completedTasks = projectsWithTasks.reduce((sum, a) => 
                      sum + (a.project?.tasks?.filter(t => t.status === 'done').length || 0), 0
                    );
                    const totalEarnings = projectsWithTasks.reduce((sum, a) => sum + (a.assigneeFee || 0), 0);
                    const earningsPerTask = totalEarnings / totalTasks;
                    
                    return (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-4 bg-muted rounded-lg">
                            <div className="text-2xl font-bold">{completedTasks}</div>
                            <p className="text-xs text-muted-foreground mt-1">Tasks Completed</p>
                          </div>
                          <div className="text-center p-4 bg-muted rounded-lg">
                            <div className="text-2xl font-bold">{totalTasks}</div>
                            <p className="text-xs text-muted-foreground mt-1">Total Tasks</p>
                          </div>
                        </div>
                        
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-900">Earnings per Task</span>
                            <span className="text-lg font-bold text-green-600">
                              {formatCurrency(earningsPerTask, assignedProjects[0]?.project?.currency || 'USD')}
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Task Completion Rate</span>
                            <span className="font-medium">{Math.round((completedTasks / totalTasks) * 100)}%</span>
                          </div>
                          <Progress value={(completedTasks / totalTasks) * 100} className="h-2" />
                        </div>
                      </>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default TaskerDashboard;
