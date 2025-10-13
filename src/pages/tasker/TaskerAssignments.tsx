import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCRM } from '@/contexts/CRMContext';
import { toast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
import { 
  FolderKanban,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Eye,
  Building2,
  User,
  Grid3x3,
  List,
  Square,
  CheckSquare,
  CircleDot
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import { taskService } from '@/services/database';
import type { ProjectAssignee } from '@/types';

const TaskerAssignments: React.FC = () => {
  const { user } = useAuth();
  const { clients, updateProject } = useCRM();
  const [assignments, setAssignments] = useState<ProjectAssignee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [selectedAssignment, setSelectedAssignment] = useState<ProjectAssignee | null>(null);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    // Default to grid for mobile (<640px)
    return typeof window !== 'undefined' && window.innerWidth < 640 ? 'grid' : 'list';
  });

  useEffect(() => {
    const loadAssignments = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const data = await projectAssigneeService.getByUserId(user.id);
        setAssignments(data);
      } catch (error) {
        console.error('Error loading assignments:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadAssignments();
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

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Unknown Client';
  };

  const handleViewProject = (assignment: ProjectAssignee) => {
    setSelectedAssignment(assignment);
    setIsProjectDialogOpen(true);
  };

  const handleToggleTask = async (taskId: string, currentStatus: string) => {
    if (!selectedAssignment?.project) return;
    
    // Update in database using taskService
    try {
      await taskService.toggleStatus(taskId);
      
      // Update local state
      const updatedTasks = selectedAssignment.project.tasks?.map(task => 
        task.id === taskId 
          ? { ...task, status: currentStatus === 'done' ? 'todo' as const : 'done' as const }
          : task
      );
      
      // Calculate new progress based on completed tasks
      const totalTasks = updatedTasks?.length || 0;
      const completedTasks = updatedTasks?.filter(task => task.status === 'done').length || 0;
      const newProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      
      // Update project progress in database
      await updateProject(selectedAssignment.project.id, {
        progress: newProgress,
        updatedAt: new Date().toISOString()
      });
      
      setSelectedAssignment({
        ...selectedAssignment,
        project: {
          ...selectedAssignment.project,
          tasks: updatedTasks || [],
          progress: newProgress
        }
      });
      
      // Update in assignments list
      setAssignments(prev => prev.map(a => 
        a.id === selectedAssignment.id 
          ? {
              ...a,
              project: {
                ...a.project!,
                tasks: updatedTasks || [],
                progress: newProgress
              }
            }
          : a
      ));
      
      toast({
        title: 'Success',
        description: `Task ${currentStatus === 'done' ? 'reopened' : 'completed'}. Progress: ${newProgress}%`,
      });
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error',
        description: 'Failed to update task status',
        variant: 'destructive',
      });
    }
  };

  // Filter assignments (exclude completed projects)
  const filteredAssignments = assignments.filter(assignment => {
    // Exclude completed projects from My Assignments view
    const isNotCompleted = assignment.project?.status !== 'completed';
    
    const matchesSearch = assignment.project?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getClientName(assignment.project?.clientId || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || assignment.project?.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || 
                          (paymentFilter === 'paid' && assignment.isPaid) ||
                          (paymentFilter === 'unpaid' && !assignment.isPaid);
    
    return isNotCompleted && matchesSearch && matchesStatus && matchesPayment;
  });

  const stats = {
    totalAssignments: assignments.filter(a => a.project?.status !== 'completed').length, // Only count non-completed
    active: assignments.filter(a => a.project?.status === 'in-progress').length,
    completed: assignments.filter(a => a.project?.status === 'completed').length,
    totalEarnings: assignments.filter(a => a.project?.status !== 'completed').reduce((sum, a) => sum + (a.assigneeFee || 0), 0) // Only earnings from active assignments
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Assignments</h1>
        <p className="text-muted-foreground">View and manage all your project assignments</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <FolderKanban className="h-5 w-5 text-blue-500 mr-2" />
              <div className="text-2xl font-bold">{stats.totalAssignments}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-orange-500 mr-2" />
              <div className="text-2xl font-bold">{stats.active}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
              <div className="text-2xl font-bold">{stats.completed}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <DollarSign className="h-5 w-5 text-green-500 mr-2" />
              <div className="text-2xl font-bold">
                {formatCurrency(stats.totalEarnings, assignments[0]?.project?.currency || 'USD')}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by project or client..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status-filter">Project Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="not-started">Not Started</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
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
          </div>
          
          <div className="mt-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPaymentFilter('all');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Assignments Table/Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Assignment Details</CardTitle>
              <CardDescription>
                Detailed view of all your project assignments
              </CardDescription>
            </div>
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
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No assignments found matching your filters.
            </div>
          ) : viewMode === 'grid' ? (
            /* Grid View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAssignments.map((assignment) => (
                <Card key={assignment.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                              {assignment.project?.projectCode || '#-----'}
                            </span>
                          </div>
                          <h3 className="font-semibold text-lg line-clamp-2">
                            {assignment.project?.name || 'Loading...'}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {getClientName(assignment.project?.clientId || '')}
                          </p>
                        </div>
                        <Badge className={getStatusColor(assignment.project?.status || 'not-started')}>
                          {assignment.project?.status?.replace('-', ' ') || 'Not Started'}
                        </Badge>
                      </div>

                      {/* Progress */}
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{assignment.project?.progress || 0}%</span>
                        </div>
                        <Progress value={assignment.project?.progress || 0} className="h-2" />
                      </div>

                      {/* Fee & Payment */}
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                        <div>
                          <p className="text-xs text-muted-foreground">Your Fee</p>
                          <p className="font-bold text-green-600 text-lg">
                            {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Payment</p>
                          <Badge 
                            variant="outline" 
                            className={assignment.isPaid ? 'bg-green-100 text-green-800 mt-1' : 'bg-yellow-100 text-yellow-800 mt-1'}
                          >
                            {assignment.isPaid ? 'Paid' : 'Pending'}
                          </Badge>
                        </div>
                      </div>

                      {/* Dates */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-muted-foreground">Start</p>
                          <p className="font-medium">
                            {assignment.project?.startDate ? new Date(assignment.project.startDate).toLocaleDateString() : '-'}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">End</p>
                          <p className="font-medium">
                            {assignment.project?.endDate ? new Date(assignment.project.endDate).toLocaleDateString() : '-'}
                          </p>
                        </div>
                      </div>

                      {/* Action Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewProject(assignment)}
                        className="w-full gap-2 mt-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Full Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* List View - Table */
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Your Fee</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssignments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          {assignment.project?.projectCode || '#-----'}
                        </span>
                        <span>{assignment.project?.name || 'Loading...'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getClientName(assignment.project?.clientId || '')}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(assignment.project?.status || 'not-started')}>
                        {assignment.project?.status?.replace('-', ' ') || 'Not Started'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={assignment.project?.progress || 0} className="h-2 w-20" />
                        <span className="text-sm">{assignment.project?.progress || 0}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-green-600">
                      {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={assignment.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                        {assignment.isPaid ? 'Paid' : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {assignment.project?.startDate ? new Date(assignment.project.startDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {assignment.project?.endDate ? new Date(assignment.project.endDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewProject(assignment)}
                        className="gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Project Details Dialog */}
      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Project Details</DialogTitle>
            <DialogDescription>
              Complete information about the project and your assignment
            </DialogDescription>
          </DialogHeader>
          
          {selectedAssignment && (
            <div className="space-y-6">
              {/* Project Info */}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-mono font-bold text-primary bg-primary/10 px-3 py-1.5 rounded">
                        {selectedAssignment.project?.projectCode || '#-----'}
                      </span>
                      <Badge className={getStatusColor(selectedAssignment.project?.status || 'not-started')}>
                        {selectedAssignment.project?.status?.replace('-', ' ').toUpperCase() || 'NOT STARTED'}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-semibold">{selectedAssignment.project?.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedAssignment.project?.description || 'No description provided'}
                    </p>
                  </div>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="font-medium">Project Progress</span>
                    <span className="font-bold">{selectedAssignment.project?.progress || 0}%</span>
                  </div>
                  <Progress value={selectedAssignment.project?.progress || 0} className="h-3" />
                </div>
              </div>

              {/* Client Information */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Client Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Client Name</Label>
                    <p className="font-medium">{getClientName(selectedAssignment.project?.clientId || '')}</p>
                  </div>
                </div>
              </div>

              {/* Project Timeline */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Project Timeline
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Start Date</Label>
                    <p className="font-medium">
                      {selectedAssignment.project?.startDate 
                        ? new Date(selectedAssignment.project.startDate).toLocaleDateString() 
                        : 'Not set'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">End Date</Label>
                    <p className="font-medium">
                      {selectedAssignment.project?.endDate 
                        ? new Date(selectedAssignment.project.endDate).toLocaleDateString() 
                        : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Assignment Details */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Your Assignment
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Your Fee</Label>
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(selectedAssignment.assigneeFee, selectedAssignment.project?.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Payment Status</Label>
                    <div className="mt-1">
                      <Badge 
                        variant="outline" 
                        className={selectedAssignment.isPaid 
                          ? 'bg-green-100 text-green-800 border-green-300' 
                          : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                        }
                      >
                        {selectedAssignment.isPaid ? 'Paid' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Assignment Date</Label>
                    <p className="font-medium">
                      {selectedAssignment.createdAt 
                        ? new Date(selectedAssignment.createdAt).toLocaleDateString() 
                        : '-'}
                    </p>
                  </div>
                  {selectedAssignment.paymentDate && (
                    <div>
                      <Label className="text-muted-foreground">Payment Date</Label>
                      <p className="font-medium">
                        {new Date(selectedAssignment.paymentDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Project Tasks */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Project Tasks
                  {selectedAssignment.project?.tasks && selectedAssignment.project.tasks.length > 0 && (
                    <span className="text-sm font-normal text-muted-foreground">
                      ({selectedAssignment.project.tasks.filter(t => t.status === 'done').length}/{selectedAssignment.project.tasks.length} completed)
                    </span>
                  )}
                </h4>
                
                {selectedAssignment.project?.tasks && selectedAssignment.project.tasks.length > 0 ? (
                  <div className="space-y-2">
                    {selectedAssignment.project.tasks.map((task) => (
                      <div 
                        key={task.id}
                        onClick={() => handleToggleTask(task.id, task.status)}
                        className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer active:scale-[0.98] select-none"
                      >
                        <div className="flex-shrink-0 p-1">
                          {task.status === 'done' ? (
                            <CheckSquare className="h-6 w-6 text-green-600" />
                          ) : (
                            <Square className="h-6 w-6 text-muted-foreground" />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <p className={`font-medium ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                            {task.title}
                          </p>
                          {task.priority && (
                            <div className="flex items-center gap-1 mt-1">
                              <CircleDot className={`h-3 w-3 ${
                                task.priority === 'high' ? 'text-red-500' :
                                task.priority === 'medium' ? 'text-yellow-500' :
                                'text-blue-500'
                              }`} />
                              <span className="text-xs text-muted-foreground capitalize">
                                {task.priority} priority
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <Badge variant={task.status === 'done' ? 'default' : 'secondary'} className="flex-shrink-0">
                          {task.status === 'done' ? 'Done' : 'To Do'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground border rounded-lg bg-muted/30">
                    <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No tasks assigned yet</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TaskerAssignments;
