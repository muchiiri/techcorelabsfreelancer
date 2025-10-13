import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useCRM } from '@/contexts/CRMContext';
import { 
  FileText,
  Users,
  Calendar,
  DollarSign,
  Building2,
  CheckCircle2,
  LayoutGrid,
  List,
  Edit,
  Trash2,
  Save,
  X,
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import { formatCurrency } from '@/utils/currency';
import type { ProjectAssignee, User, Project } from '@/types';

const Assignments = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { projects, clients, getClient } = useCRM();
  
  const [assignments, setAssignments] = useState<ProjectAssignee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingAssignment, setEditingAssignment] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ userId: '', assigneeFee: 0 });
  
  // Set default view mode based on screen size (grid for mobile)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 640 ? 'grid' : 'grid';
    }
    return 'grid';
  });
  
  // Update view mode on resize for mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640 && viewMode === 'list') {
        setViewMode('grid');
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [viewMode]);
  
  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Load all assignees and users
  const loadAssignments = async () => {
    setLoading(true);
    try {
      // Load all assignees
      const assigneeData = await projectAssigneeService.getAll();
      setAssignments(assigneeData);
      
      // Load all users
      try {
        const usersData = await projectAssigneeService.getAllUsers();
        if (usersData && usersData.length > 0) {
          setUsers(usersData);
        }
      } catch (error) {
        console.warn('Could not load users:', error);
      }
    } catch (error) {
      console.error('Error loading assignments:', error);
      toast({
        title: "Error",
        description: "Failed to load assignments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    loadAssignments();
  }, []);
  
  // Handle edit assignment
  const handleEditAssignment = (assignment: ProjectAssignee) => {
    setEditingAssignment(assignment.id);
    setEditForm({
      userId: assignment.userId,
      assigneeFee: assignment.assigneeFee || 0,
    });
  };
  
  // Handle save assignment
  const handleSaveAssignment = async (assignmentId: string) => {
    try {
      await projectAssigneeService.update(assignmentId, {
        user_id: editForm.userId,
        assignee_fee: editForm.assigneeFee,
      });
      
      toast({
        title: "Success",
        description: "Assignment updated successfully",
      });
      
      setEditingAssignment(null);
      await loadAssignments();
    } catch (error) {
      console.error('Error updating assignment:', error);
      toast({
        title: "Error",
        description: "Failed to update assignment",
        variant: "destructive",
      });
    }
  };
  
  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingAssignment(null);
    setEditForm({ userId: '', assigneeFee: 0 });
  };
  
  // Handle delete assignment
  const handleDeleteAssignment = async (assignmentId: string, projectName: string, userName: string) => {
    if (window.confirm(`Remove ${userName} from ${projectName}? This action cannot be undone.`)) {
      try {
        await projectAssigneeService.delete(assignmentId);
        
        toast({
          title: "Success",
          description: "Assignment removed successfully",
        });
        
        await loadAssignments();
      } catch (error) {
        console.error('Error deleting assignment:', error);
        toast({
          title: "Error",
          description: "Failed to remove assignment",
          variant: "destructive",
        });
      }
    }
  };
  
  // Filter to show only ongoing projects (not completed)
  const ongoingAssignments = assignments.filter(assignee => {
    const projectInfo = assignee.project || projects.find(p => p.id === assignee.projectId);
    // Show projects that exist and are not in 'completed' status
    return projectInfo && projectInfo.status !== 'completed';
  });
  
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            aria-label="Toggle view"
          >
            {viewMode === 'grid' ? (
              <>
                <List className="h-4 w-4 mr-2" />
                List View
              </>
            ) : (
              <>
                <LayoutGrid className="h-4 w-4 mr-2" />
                Grid View
              </>
            )}
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Assignments</h1>
            <p className="text-muted-foreground">Track ongoing project assignments</p>
          </div>
        </div>
      </div>

      {/* Assignments - Grid or List View */}
      {loading ? (
        <Card>
          <CardContent className="py-10">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      ) : ongoingAssignments.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <div className="text-center text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No ongoing assignments found.</p>
              <p className="text-sm">All projects are either completed or have no assigned team members.</p>
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ongoingAssignments.map((assignee) => {
            const userInfo = assignee.user || users.find(u => u.id === assignee.userId);
            const userName = userInfo?.name || 'Unknown User';
            const projectInfo = assignee.project || projects.find(p => p.id === assignee.projectId);
            const projectName = projectInfo?.name || 'Unknown Project';
            const projectStatus = projectInfo?.status || 'not-started';
            const dueDate = projectInfo?.endDate;
            const clientId = projectInfo?.clientId;
            const client = clientId ? getClient(clientId) : null;
            const clientName = client?.name || 'Unknown Client';
            
            let assignmentStatus = 'On Track';
            let statusClassName = 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900 dark:text-green-200';
            
            if (dueDate) {
              const now = new Date();
              const dueDateObj = new Date(dueDate);
              const timeToDeadline = dueDateObj.getTime() - now.getTime();
              const hoursToDeadline = timeToDeadline / (1000 * 60 * 60);
              
              if (hoursToDeadline < 0) {
                assignmentStatus = 'Overdue';
                statusClassName = 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900 dark:text-red-200';
              } else if (hoursToDeadline < 24) {
                assignmentStatus = 'Due Soon';
                statusClassName = 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900 dark:text-orange-200';
              }
            }
            
            return (
              <Card key={assignee.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                          {projectInfo?.projectCode || '#-----'}
                        </span>
                      </div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        {projectName}
                      </CardTitle>
                      <CardDescription className="mt-1">{clientName}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {editingAssignment === assignee.id ? (
                    <div className="space-y-3 border rounded-lg p-3 bg-muted/50">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Reassign To</Label>
                        <Select
                          value={editForm.userId}
                          onValueChange={(value) => setEditForm({ ...editForm, userId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select tasker" />
                          </SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.roles?.includes('tasker')).map((u) => (
                              <SelectItem key={u.id} value={u.id}>
                                {u.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Assignee Fee</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editForm.assigneeFee}
                          onChange={(e) => setEditForm({ ...editForm, assigneeFee: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleSaveAssignment(assignee.id)}
                          className="flex-1"
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={handleCancelEdit}
                          className="flex-1"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{userName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold text-green-600">
                            {formatCurrency(assignee.assigneeFee || 0, projectInfo?.currency || 'USD')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{dueDate ? formatDate(dueDate) : 'No due date'}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">
                          {projectStatus.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                        <Badge className={statusClassName}>
                          {assignmentStatus}
                        </Badge>
                      </div>
                    </>
                  )}
                </CardContent>
                <CardFooter className="flex gap-2">
                  {editingAssignment !== assignee.id && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={() => handleEditAssignment(assignee)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteAssignment(assignee.id, projectName, userName)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Ongoing Project Assignments</CardTitle>
            <CardDescription>
              {ongoingAssignments.length} {ongoingAssignments.length === 1 ? 'assignment' : 'assignments'} for projects that are not yet complete
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ongoingAssignments.map((assignee) => {
                  // Get user info from assignee (from database join) or users array
                  const userInfo = assignee.user || users.find(u => u.id === assignee.userId);
                  const userName = userInfo?.name || 'Unknown User';
                  
                  // Get project info from assignee (from database join) or projects array
                  const projectInfo = assignee.project || projects.find(p => p.id === assignee.projectId);
                  const projectName = projectInfo?.name || 'Unknown Project';
                  const projectStatus = projectInfo?.status || 'not-started';
                  const dueDate = projectInfo?.endDate;
                  
                  // Get client info using project's clientId
                  const clientId = projectInfo?.clientId;
                  const client = clientId ? getClient(clientId) : null;
                  const clientName = client?.name || 'Unknown Client';
                  
                  // Calculate assignment status based on due date
                  let assignmentStatus = 'On Track';
                  let statusColor: 'default' | 'secondary' | 'destructive' | 'outline' = 'default';
                  let statusClassName = 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900 dark:text-green-200';
                  
                  if (dueDate) {
                    const now = new Date();
                    const dueDateObj = new Date(dueDate);
                    const timeToDeadline = dueDateObj.getTime() - now.getTime();
                    const hoursToDeadline = timeToDeadline / (1000 * 60 * 60);
                    
                    if (hoursToDeadline < 0) {
                      assignmentStatus = 'Overdue';
                      statusColor = 'destructive';
                      statusClassName = '';
                    } else if (hoursToDeadline < 24) {
                      assignmentStatus = 'Due Soon';
                      statusColor = 'outline';
                      statusClassName = 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900 dark:text-orange-200';
                    }
                  }
                  
                  return (
                    <TableRow key={assignee.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-mono font-bold text-primary">
                            {projectInfo?.projectCode || '#-----'}
                          </span>
                          <span>{projectName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{clientName}</TableCell>
                      <TableCell>
                        {editingAssignment === assignee.id ? (
                          <Select
                            value={editForm.userId}
                            onValueChange={(value) => setEditForm({ ...editForm, userId: value })}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Select tasker" />
                            </SelectTrigger>
                            <SelectContent>
                              {users.filter(u => u.roles?.includes('tasker')).map((u) => (
                                <SelectItem key={u.id} value={u.id}>
                                  {u.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          userName
                        )}
                      </TableCell>
                      <TableCell>
                        {editingAssignment === assignee.id ? (
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editForm.assigneeFee}
                            onChange={(e) => setEditForm({ ...editForm, assigneeFee: parseFloat(e.target.value) || 0 })}
                            className="w-[120px]"
                          />
                        ) : (
                          <span className="font-semibold text-green-600">
                            {formatCurrency(assignee.assigneeFee || 0, projectInfo?.currency || 'USD')}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {dueDate ? formatDate(dueDate) : 'No due date'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {projectStatus.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {editingAssignment === assignee.id ? (
                            <>
                              <Button 
                                variant="default" 
                                size="sm"
                                onClick={() => handleSaveAssignment(assignee.id)}
                              >
                                <Save className="h-4 w-4 mr-1" />
                                Save
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={handleCancelEdit}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleEditAssignment(assignee)}
                              >
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDeleteAssignment(assignee.id, projectName, userName)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Project Details Dialog */}
      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Project Details</DialogTitle>
            <DialogDescription>
              View complete project information
            </DialogDescription>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-6">
              {/* Project Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-mono font-bold text-primary bg-primary/10 px-3 py-1.5 rounded">
                      {selectedProject.projectCode || '#-----'}
                    </span>
                    <Badge variant="secondary">
                      {selectedProject.status?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Not Started'}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-bold">{selectedProject.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedProject.description || 'No description provided'}
                  </p>
                </div>
              </div>

              {/* Client Information */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <Label className="text-base font-semibold">Client Information</Label>
                </div>
                <div className="grid grid-cols-2 gap-4 ml-7">
                  <div>
                    <Label className="text-sm text-muted-foreground">Client Name</Label>
                    <p className="text-sm font-medium">
                      {getClient(selectedProject.clientId)?.name || 'Unknown Client'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Client Email</Label>
                    <p className="text-sm font-medium">
                      {getClient(selectedProject.clientId)?.email || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Project Timeline */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <Label className="text-base font-semibold">Timeline</Label>
                </div>
                <div className="grid grid-cols-2 gap-4 ml-7">
                  <div>
                    <Label className="text-sm text-muted-foreground">Start Date</Label>
                    <p className="text-sm font-medium">
                      {selectedProject.startDate ? formatDate(selectedProject.startDate) : 'Not set'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">End Date</Label>
                    <p className="text-sm font-medium">
                      {selectedProject.endDate ? formatDate(selectedProject.endDate) : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Financial Information */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <Label className="text-base font-semibold">Financial Details</Label>
                </div>
                <div className="grid grid-cols-2 gap-4 ml-7">
                  <div>
                    <Label className="text-sm text-muted-foreground">Budget</Label>
                    <p className="text-sm font-medium">
                      {formatCurrency(selectedProject.budget || 0, selectedProject.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Total Assignee Fees</Label>
                    <p className="text-sm font-medium">
                      {formatCurrency(selectedProject.totalAssigneeFees || 0, selectedProject.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Profit</Label>
                    <p className="text-sm font-medium text-green-600">
                      {formatCurrency(selectedProject.profit || 0, selectedProject.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Payment Status</Label>
                    <div className="mt-1">
                      <Badge variant={selectedProject.assigneePaymentStatus === 'paid' ? 'default' : 'secondary'}>
                        {selectedProject.assigneePaymentStatus === 'paid' ? 'Paid' : 
                         selectedProject.assigneePaymentStatus === 'partial' ? 'Partial' : 'Unpaid'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Team Members */}
              {assignments.filter(a => a.projectId === selectedProject.id).length > 0 && (
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <Label className="text-base font-semibold">Team Members</Label>
                  </div>
                  <div className="ml-7 space-y-2">
                    {assignments
                      .filter(a => a.projectId === selectedProject.id)
                      .map((assignee) => {
                        const userInfo = assignee.user || users.find(u => u.id === assignee.userId);
                        return (
                          <div key={assignee.id} className="flex items-center justify-between py-2 border-b last:border-0">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                              <span className="text-sm font-medium">{userInfo?.name || 'Unknown User'}</span>
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatCurrency(assignee.assigneeFee || 0, selectedProject.currency || 'USD')}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setIsProjectDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Assignments;
