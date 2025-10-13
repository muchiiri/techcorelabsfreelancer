import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCRM } from '@/contexts/CRMContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  CheckSquare,
  Edit,
  Plus,
  Trash2,
  Save,
  X
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import { taskService } from '@/services/database';
import type { ProjectAssignee, Task, ProjectStatus, Currency } from '@/types';
import { toast } from '@/hooks/use-toast';

const TaskerProjects = () => {
  const { user } = useAuth();
  const { clients, updateProject } = useCRM();
  const [assignments, setAssignments] = useState<ProjectAssignee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<ProjectAssignee | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [saving, setSaving] = useState(false);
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

  const handleEditProject = (assignment: ProjectAssignee) => {
    setEditingProject({
      ...assignment.project,
      assigneeFee: assignment.assigneeFee,
      assignmentId: assignment.id
    });
    setIsEditDialogOpen(true);
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !editingProject) return;
    
    try {
      // Create task in database
      const newTask = await taskService.create({
        projectId: editingProject.id,
        title: newTaskTitle.trim(),
        status: 'todo',
        priority: 'medium'
      });
      
      // Update local state
      setEditingProject({
        ...editingProject,
        tasks: [...(editingProject.tasks || []), newTask]
      });
      
      setNewTaskTitle('');
    } catch (error) {
      console.error('Error adding task:', error);
      toast({
        title: 'Error',
        description: 'Failed to add task',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveTask = async (taskId: string) => {
    if (!editingProject) return;
    
    try {
      // Delete task from database
      await taskService.delete(taskId);
      
      // Update local state
      setEditingProject({
        ...editingProject,
        tasks: editingProject.tasks?.filter((t: Task) => t.id !== taskId) || []
      });
    } catch (error) {
      console.error('Error removing task:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove task',
        variant: 'destructive',
      });
    }
  };

  const handleSaveProject = async () => {
    if (!editingProject || !user) return;
    
    setSaving(true);
    try {
      // Calculate progress based on task completion
      const totalTasks = editingProject.tasks?.length || 0;
      const completedTasks = editingProject.tasks?.filter((t: Task) => t.status === 'done').length || 0;
      const newProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      
      // Prepare project updates (excluding assigneeFee which belongs to assignment and tasks which are separate)
      const projectUpdates = {
        description: editingProject.description,
        status: editingProject.status,
        startDate: editingProject.startDate,
        endDate: editingProject.endDate,
        progress: newProgress,
        updatedAt: new Date().toISOString()
      };
      
      // Update project with ID and updates separately
      await updateProject(editingProject.id, projectUpdates);
      
      // Update assignment fee if changed
      if (editingProject.assigneeFee !== undefined) {
        const assignment = assignments.find(a => a.id === editingProject.assignmentId);
        if (assignment && assignment.assigneeFee !== editingProject.assigneeFee) {
          await projectAssigneeService.update(editingProject.assignmentId, {
            assignee_fee: editingProject.assigneeFee
          });
        }
      }
      
      // Refresh assignments
      const updatedAssignments = await projectAssigneeService.getByUserId(user.id);
      setAssignments(updatedAssignments);
      
      // Update selected assignment if view dialog is open
      if (selectedAssignment) {
        const updatedAssignment = updatedAssignments.find(a => a.id === editingProject.assignmentId);
        if (updatedAssignment) {
          setSelectedAssignment(updatedAssignment);
        }
      }
      
      toast({
        title: 'Success',
        description: 'Project updated successfully',
      });
      
      setIsEditDialogOpen(false);
      setEditingProject(null);
      setNewTaskTitle('');
    } catch (error) {
      console.error('Error saving project:', error);
      toast({
        title: 'Error',
        description: 'Failed to update project. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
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
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                        {assignment.project?.projectCode || '#-----'}
                      </span>
                    </div>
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

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewProject(assignment)}
                    className="flex-1 gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleEditProject(assignment)}
                    className="flex-1 gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                </div>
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
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-mono font-bold text-primary">
                        {assignment.project?.projectCode || '#-----'}
                      </span>
                      <span>{assignment.project?.name || 'Loading...'}</span>
                    </div>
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
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewProject(assignment)}
                        className="gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleEditProject(assignment)}
                        className="gap-1"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Button>
                    </div>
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

      {/* Edit Project Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Edit className="h-6 w-6" />
              Edit Project
            </DialogTitle>
            <DialogDescription>
              Update project details, tasks, dates, and your fee
            </DialogDescription>
          </DialogHeader>
          
          {editingProject && (
            <div className="space-y-6">
              {/* Project Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Project Description</Label>
                <Textarea
                  id="description"
                  value={editingProject.description || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  placeholder="Enter project description..."
                  rows={4}
                  className="resize-none"
                />
              </div>

              {/* Status and Dates */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Project Status</Label>
                  <Select
                    value={editingProject.status}
                    onValueChange={(value: ProjectStatus) => setEditingProject({ ...editingProject, status: value })}
                  >
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not-started">Not Started</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="on-hold">On Hold</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={editingProject.startDate ? editingProject.startDate.split('T')[0] : ''}
                    onChange={(e) => setEditingProject({ ...editingProject, startDate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={editingProject.endDate ? editingProject.endDate.split('T')[0] : ''}
                    onChange={(e) => setEditingProject({ ...editingProject, endDate: e.target.value })}
                  />
                </div>
              </div>

              {/* Your Fee */}
              <div className="space-y-2">
                <Label htmlFor="assigneeFee">Your Fee</Label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="assigneeFee"
                      type="number"
                      step="0.01"
                      value={editingProject.assigneeFee || 0}
                      onChange={(e) => setEditingProject({ ...editingProject, assigneeFee: parseFloat(e.target.value) || 0 })}
                      className="pl-10"
                      placeholder="0.00"
                    />
                  </div>
                  <Badge variant="secondary" className="px-3 py-2">
                    {editingProject.currency || 'USD'}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  This is your fee for this project assignment
                </p>
              </div>

              {/* Project Tasks */}
              <div className="space-y-4 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Project Tasks</Label>
                  <Badge variant="secondary">
                    {editingProject.tasks?.filter((t: Task) => t.status === 'done').length || 0} / {editingProject.tasks?.length || 0} completed
                  </Badge>
                </div>

                {/* Add Task Form */}
                <div className="flex gap-2">
                  <Input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Enter new task title..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTask();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={handleAddTask}
                    disabled={!newTaskTitle.trim()}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Task
                  </Button>
                </div>

                {/* Task List */}
                {editingProject.tasks && editingProject.tasks.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {editingProject.tasks.map((task: Task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{task.title}</p>
                          <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <span>Status:</span>
                            <Badge variant={task.status === 'done' ? 'default' : 'secondary'} className="text-xs">
                              {task.status === 'done' ? 'Done' : 'To Do'}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemoveTask(task.id)}
                          className="gap-1"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border rounded-lg bg-muted/30">
                    <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No tasks yet. Add your first task above.</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 border-t pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingProject(null);
                    setNewTaskTitle('');
                  }}
                  disabled={saving}
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveProject}
                  disabled={saving}
                  className="gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TaskerProjects;
