import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCRM } from '@/contexts/CRMContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency } from '@/utils/currency';
import { 
  Search,
  FolderKanban,
  Building2,
  Calendar,
  DollarSign,
  Eye,
  CheckCircle2,
  Circle,
  Clock,
  LayoutGrid,
  List,
  CircleDot,
  Square,
  CheckSquare
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import type { ProjectAssignee, Task } from '@/types';

const TaskerProjects = () => {
  const { user } = useAuth();
  const { clients } = useCRM();
  const [assignments, setAssignments] = useState<ProjectAssignee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<ProjectAssignee | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return typeof window !== 'undefined' && window.innerWidth < 640 ? 'grid' : 'grid';
  });

  useEffect(() => {
    const loadProjects = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const data = await projectAssigneeService.getByUserId(user.id);
        setAssignments(data);
      } catch (error) {
        console.error('Error loading projects:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadProjects();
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
    setIsViewDialogOpen(true);
  };

  const handleToggleTask = (taskId: string, currentStatus: string) => {
    if (!selectedAssignment?.project) return;
    
    const updatedTasks = selectedAssignment.project.tasks?.map(task => 
      task.id === taskId 
        ? { ...task, status: currentStatus === 'done' ? 'todo' as const : 'done' as const }
        : task
    );
    
    setSelectedAssignment({
      ...selectedAssignment,
      project: {
        ...selectedAssignment.project,
        tasks: updatedTasks || []
      }
    });
    
    setAssignments(prev => prev.map(a => 
      a.id === selectedAssignment.id 
        ? {
            ...a,
            project: {
              ...a.project!,
              tasks: updatedTasks || []
            }
          }
        : a
    ));
  };

  // Filter assignments
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.project?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getClientName(assignment.project?.clientId || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Projects</h1>
        <p className="text-muted-foreground">All projects you've been assigned to</p>
      </div>

      {/* Search and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search projects or clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="gap-2"
          >
            <LayoutGrid className="h-4 w-4" />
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

      {/* Projects Display */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderKanban className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No projects found</p>
            <p className="text-sm text-muted-foreground mt-1">
              {searchTerm ? 'Try adjusting your search' : 'You haven\'t been assigned to any projects yet'}
            </p>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignments.map((assignment) => (
            <Card key={assignment.id} className="group hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2">
                      {assignment.project?.name || 'Loading...'}
                    </CardTitle>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Building2 className="h-3 w-3" />
                      <span>{getClientName(assignment.project?.clientId || '')}</span>
                    </div>
                  </div>
                  <Badge className={getStatusColor(assignment.project?.status || 'not-started')}>
                    {assignment.project?.status?.replace('-', ' ').toUpperCase() || 'NOT STARTED'}
                  </Badge>
                </div>
                {assignment.project?.description && (
                  <CardDescription className="line-clamp-2">
                    {assignment.project.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Progress */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{assignment.project?.progress || 0}%</span>
                  </div>
                  <Progress value={assignment.project?.progress || 0} className="h-2" />
                </div>

                {/* Your Fee */}
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">Your Fee</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">
                    {formatCurrency(assignment.assigneeFee, assignment.project?.currency || 'USD')}
                  </span>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>Start: {assignment.project?.startDate ? new Date(assignment.project.startDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>End: {assignment.project?.endDate ? new Date(assignment.project.endDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>

                {/* View Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewProject(assignment)}
                  className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* List View */
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Your Fee</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell className="font-medium">
                    {assignment.project?.name || 'Loading...'}
                  </TableCell>
                  <TableCell>{getClientName(assignment.project?.clientId || '')}</TableCell>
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
        </Card>
      )}

      {/* Project Details Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Project Details</DialogTitle>
            <DialogDescription>
              Complete information about this project
            </DialogDescription>
          </DialogHeader>
          
          {selectedAssignment && (
            <div className="space-y-6">
              {/* Project Info */}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">{selectedAssignment.project?.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedAssignment.project?.description || 'No description provided'}
                    </p>
                  </div>
                  <Badge className={getStatusColor(selectedAssignment.project?.status || 'not-started')}>
                    {selectedAssignment.project?.status?.replace('-', ' ').toUpperCase() || 'NOT STARTED'}
                  </Badge>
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
                    <p className="text-sm text-muted-foreground">Client Name</p>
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
                    <p className="text-sm text-muted-foreground">Start Date</p>
                    <p className="font-medium">
                      {selectedAssignment.project?.startDate 
                        ? new Date(selectedAssignment.project.startDate).toLocaleDateString() 
                        : 'Not set'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">End Date</p>
                    <p className="font-medium">
                      {selectedAssignment.project?.endDate 
                        ? new Date(selectedAssignment.project.endDate).toLocaleDateString() 
                        : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Your Fee */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Your Assignment
                </h4>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-900 font-medium">Your Fee</p>
                      <p className="text-xs text-green-700 mt-1">
                        Payment Status: {selectedAssignment.isPaid ? 'Paid' : 'Pending'}
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(selectedAssignment.assigneeFee, selectedAssignment.project?.currency || 'USD')}
                    </p>
                  </div>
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
                        className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <button
                          onClick={() => handleToggleTask(task.id, task.status)}
                          className="flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-primary rounded"
                        >
                          {task.status === 'done' ? (
                            <CheckSquare className="h-5 w-5 text-green-600" />
                          ) : (
                            <Square className="h-5 w-5 text-muted-foreground" />
                          )}
                        </button>
                        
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

export default TaskerProjects;
