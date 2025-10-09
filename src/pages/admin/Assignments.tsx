import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        {projectName}
                      </CardTitle>
                      <CardDescription className="mt-1">{clientName}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{userName}</span>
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
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setSelectedProject(projectInfo || null);
                      setIsProjectDialogOpen(true);
                    }}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Project
                  </Button>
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
                  <TableHead>Project Name</TableHead>
                  <TableHead>Client Name</TableHead>
                  <TableHead>Assignee Name</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Project Status</TableHead>
                  <TableHead>Assignment Status</TableHead>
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
                      <TableCell className="font-medium">{projectName}</TableCell>
                      <TableCell>{clientName}</TableCell>
                      <TableCell>{userName}</TableCell>
                      <TableCell>
                        {dueDate ? formatDate(dueDate) : 'No due date'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {projectStatus.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={statusColor}
                          className={statusClassName}
                        >
                          {assignmentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setSelectedProject(projectInfo || null);
                            setIsProjectDialogOpen(true);
                          }}
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          View Project
                        </Button>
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
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold">{selectedProject.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedProject.description || 'No description provided'}
                  </p>
                </div>
                <Badge variant="secondary" className="ml-4">
                  {selectedProject.status?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Not Started'}
                </Badge>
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
                    <Label className="text-sm text-muted-foreground">Total Cost</Label>
                    <p className="text-sm font-medium">
                      {formatCurrency(selectedProject.totalCost || 0, selectedProject.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Total Paid</Label>
                    <p className="text-sm font-medium">
                      {formatCurrency(selectedProject.totalPaid || 0, selectedProject.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Balance</Label>
                    <p className="text-sm font-medium">
                      {formatCurrency((selectedProject.totalCost || 0) - (selectedProject.totalPaid || 0), selectedProject.currency || 'USD')}
                    </p>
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
