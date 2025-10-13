import React, { useState, useEffect } from 'react';
import { useCRM } from '@/contexts/CRMContext';
import { useAuth } from '@/contexts/AuthContext';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { formatCurrency, getCurrencySymbol } from '@/utils/currency';
import { 
  Plus, 
  Search,
  FolderKanban,
  Building2,
  Calendar,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  Users,
  FileText,
  PlusCircle,
  DollarSign as DollarSignIcon,
  Banknote,
  LayoutGrid,
  List
} from 'lucide-react';
import type { ProjectStatus, TaskStatus, Currency, ProjectAssignee } from '@/types';
import ProjectAssigneeForm from '@/components/admin/ProjectAssigneeForm';
import ProjectFinancialsSection from '@/components/admin/ProjectFinancialsSection';
import ProjectAssigneeSection from '@/components/admin/ProjectAssigneeSection';
import { projectAssigneeService } from '@/services/database-freelancer';

const ProjectManagement = () => {
  const { 
    projects, 
    clients, 
    addProject, 
    updateProject, 
    deleteProject, 
    getClient,
    addTask,
    toggleTaskStatus,
    calculateProjectProgress
  } = useCRM();
  const { users } = useAuth();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isAssigneeDialogOpen, setIsAssigneeDialogOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [optimisticTaskUpdates, setOptimisticTaskUpdates] = useState<Record<string, TaskStatus>>({});
  const [projectAssignees, setProjectAssignees] = useState<Record<string, ProjectAssignee[]>>({});
  
  // Set default view mode based on screen size (grid for mobile, grid for desktop too)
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

  // Load all project assignees on component mount
  useEffect(() => {
    const loadAllAssignees = async () => {
      for (const project of projects) {
        if (!projectAssignees[project.id]) {
          await loadProjectAssignees(project.id);
        }
      }
    };
    loadAllAssignees();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);
  
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    clientId: '',
    status: 'not-started' as ProjectStatus,
    startDate: '',
    endDate: '',
    budget: 0,
    currency: 'USD' as Currency,
    assigneeFee: 0,
    assigneeId: '',
    // Adding missing properties required by Project interface
    assignees: [] as ProjectAssignee[],
    totalAssigneeFees: 0,
    profit: 0,
    clientPaymentStatus: 'unpaid' as 'unpaid' | 'partial' | 'paid',
    assigneePaymentStatus: 'unpaid' as 'unpaid' | 'partial' | 'paid'
  });

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'todo' as TaskStatus,
    priority: 'medium' as 'low' | 'medium' | 'high',
    assigneeId: '',
    dueDate: ''
  });

  const filteredProjects = projects.filter(project => {
    const client = getClient(project.clientId);
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (client?.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Load project assignees when needed
  const loadProjectAssignees = async (projectId: string) => {
    try {
      const assignees = await projectAssigneeService.getByProjectId(projectId);
      setProjectAssignees(prev => ({
        ...prev,
        [projectId]: assignees
      }));
      return assignees;
    } catch (error) {
      console.error(`Failed to load assignees for project ${projectId}:`, error);
      return [];
    }
  };
  const handleAddProject = async () => {
    if (!newProject.name || !newProject.clientId || !newProject.startDate || !newProject.endDate) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // Create the project first
      const project = await addProject(newProject);
      toast({
        title: "Success",
        description: `Project ${newProject.name} has been created`,
      });

      // If assignee is selected (and not 'none'), add them to the project
      if (newProject.assigneeId && newProject.assigneeId !== 'none' && newProject.assigneeFee > 0) {
        try {
          await projectAssigneeService.create({
            project_id: project.id,
            user_id: newProject.assigneeId,
            assignee_fee: newProject.assigneeFee, // This will be mapped to assigneeFee in the service
            is_paid: false // This will be mapped to isPaid in the service
          });
        } catch (assigneeError) {
          console.error('Failed to add initial assignee:', assigneeError);
          toast({
            title: "Warning",
            description: "Project created but failed to add assignee. You can add them later.",
            variant: "default",
          });
        }
      }

      setNewProject({
        name: '',
        description: '',
        clientId: '',
        status: 'not-started',
        startDate: '',
        endDate: '',
        budget: 0,
        currency: 'USD',
        assigneeFee: 0,
        assigneeId: '',
        assignees: [],
        totalAssigneeFees: 0,
        profit: 0,
        clientPaymentStatus: 'unpaid',
        assigneePaymentStatus: 'unpaid'
      });
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Failed to create project:', error);
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddTask = async () => {
    if (!newTask.title || !selectedProjectId) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      await addTask(selectedProjectId, newTask);
      toast({
        title: "Success",
        description: `Task "${newTask.title}" has been added`,
      });

      setNewTask({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        assigneeId: '',
        dueDate: ''
      });
      setIsTaskDialogOpen(false);
      setSelectedProjectId(null);
    } catch (error) {
      console.error('Failed to add task:', error);
      toast({
        title: "Error",
        description: "Failed to add task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleToggleTaskStatus = async (projectId: string, taskId: string) => {
    // Find the current task to determine new status
    const currentProject = projects.find(p => p.id === projectId);
    const currentTask = currentProject?.tasks.find(t => t.id === taskId);
    
    if (!currentTask) return;
    
    const newStatus: TaskStatus = currentTask.status === 'todo' ? 'done' : 'todo';
    
    // Optimistically update the UI immediately
    setOptimisticTaskUpdates(prev => ({
      ...prev,
      [taskId]: newStatus
    }));
    
    // Also update the selectedProject state for immediate UI feedback
    if (selectedProject && selectedProject.id === projectId) {
      const updatedTasks = selectedProject.tasks.map((task: any) => 
        task.id === taskId ? { ...task, status: newStatus } : task
      );
      setSelectedProject({
        ...selectedProject,
        tasks: updatedTasks
      });
    }
    
    try {
      // Perform the actual database update
      await toggleTaskStatus(projectId, taskId);
      
      // Clear the optimistic update since the real update succeeded
      setOptimisticTaskUpdates(prev => {
        const updated = { ...prev };
        delete updated[taskId];
        return updated;
      });
    } catch (error) {
      console.error('Failed to toggle task status:', error);
      
      // Revert the optimistic update on error
      setOptimisticTaskUpdates(prev => {
        const updated = { ...prev };
        delete updated[taskId];
        return updated;
      });
      
      // Revert the selectedProject state
      if (selectedProject && selectedProject.id === projectId) {
        const revertedTasks = selectedProject.tasks.map((task: any) => 
          task.id === taskId ? { ...task, status: currentTask.status } : task
        );
        setSelectedProject({
          ...selectedProject,
          tasks: revertedTasks
        });
      }
      
      toast({
        title: "Error",
        description: "Failed to update task status. Please try again.",
        variant: "destructive",
      });
    }
  };
  // Helper function to get the effective task status (considering optimistic updates)
  const getEffectiveTaskStatus = (task: any): TaskStatus => {
    return optimisticTaskUpdates[task.id] || task.status;
  };

  const handleViewProject = async (project: any) => {
    // Load assignees for this project if not already loaded
    let currentAssignees = projectAssignees[project.id];
    if (!currentAssignees) {
      currentAssignees = await loadProjectAssignees(project.id);
    }
    
    // Calculate total assignee fees and profit
    const totalAssigneeFees = currentAssignees.reduce((sum, assignee) => sum + (assignee.assigneeFee || 0), 0);
    const profit = project.budget - totalAssigneeFees;
    
    // Determine payment statuses
    const allAssigneesPaid = currentAssignees.length > 0 && currentAssignees.every(a => a.isPaid);
    const someAssigneesPaid = currentAssignees.length > 0 && currentAssignees.some(a => a.isPaid);
    const assigneePaymentStatus = allAssigneesPaid ? 'paid' : (someAssigneesPaid ? 'partial' : 'unpaid');
    
    // Update the project with financial calculations
    const updatedProject = {
      ...project,
      totalAssigneeFees,
      profit,
      assigneePaymentStatus,
      // Default client payment status to unpaid if not set
      clientPaymentStatus: project.clientPaymentStatus || 'unpaid'
    };
    
    setSelectedProject(updatedProject);
    setIsViewDialogOpen(true);
  };

  const handleEditProject = (project: any) => {
    setSelectedProject(project);
    setNewProject({
      name: project.name,
      description: project.description,
      clientId: project.clientId,
      status: project.status,
      startDate: project.startDate,
      endDate: project.endDate,
      budget: project.budget,
      currency: project.currency || 'USD',
      assigneeFee: 0,
      assigneeId: '',
      assignees: project.assignees || [],
      totalAssigneeFees: project.totalAssigneeFees || 0,
      profit: project.profit || 0,
      clientPaymentStatus: project.clientPaymentStatus || 'unpaid',
      assigneePaymentStatus: project.assigneePaymentStatus || 'unpaid'
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateProject = async () => {
    if (!newProject.name || !newProject.clientId || !newProject.startDate || !newProject.endDate) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateProject(selectedProject.id, newProject);
      toast({
        title: "Success",
        description: `Project ${newProject.name} has been updated`,
      });

      // If this is a completion status update, refresh assignees to see financial updates
      if (newProject.status === 'completed' && selectedProject.status !== 'completed') {
        await loadProjectAssignees(selectedProject.id);
      }

      setNewProject({
        name: '',
        description: '',
        clientId: '',
        status: 'not-started',
        startDate: '',
        endDate: '',
        budget: 0,
        currency: 'USD',
        assigneeFee: 0,
        assigneeId: '',
        assignees: [],
        totalAssigneeFees: 0,
        profit: 0,
        clientPaymentStatus: 'unpaid',
        assigneePaymentStatus: 'unpaid'
      });
      setIsEditDialogOpen(false);
      setSelectedProject(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update project",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProject = async (project: any) => {
    if (window.confirm(`Are you sure you want to delete project "${project.name}"? This action cannot be undone.`)) {
      try {
        await deleteProject(project.id);
        toast({
          title: "Success",
          description: `Project "${project.name}" has been deleted`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete project",
          variant: "destructive",
        });
      }
    }
  };

  const getStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case 'not-started':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'on-hold':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Project Management</h1>
          <p className="text-muted-foreground">Track projects and manage tasks with progress monitoring</p>
        </div>
        <div className="flex items-center gap-2">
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

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogDescription>
                  Set up a new project with client assignment and timeline.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="name">Project Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter project name"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  />
                </div>
              
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Enter project description"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    rows={3}
                  />
                </div>
              
                <div className="space-y-2">
                  <Label htmlFor="client">Client *</Label>
                  <Select
                    value={newProject.clientId}
                    onValueChange={(value) => setNewProject({ ...newProject, clientId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={newProject.status}
                    onValueChange={(value: ProjectStatus) => setNewProject({ ...newProject, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not-started">Not Started</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="on-hold">On Hold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={newProject.startDate}
                    onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={newProject.endDate}
                    onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={newProject.currency}
                    onValueChange={(value: Currency) => setNewProject({ ...newProject, currency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="KES">KES (KSh)</SelectItem>
                      <SelectItem value="KWD">KWD (د.ك)</SelectItem>
                      <SelectItem value="AED">AED (د.إ)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="budget">Budget ({getCurrencySymbol(newProject.currency)})</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="Enter project budget"
                    value={newProject.budget || ''}
                    onChange={(e) => setNewProject({ ...newProject, budget: Number(e.target.value) })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="assignee">Initial Assignee</Label>
                  <Select
                    value={newProject.assigneeId}
                    onValueChange={(value) => setNewProject({ ...newProject, assigneeId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select assignee (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {users.filter(user => user.roles?.includes('tasker')).map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="assigneeFee">Assignee Fee ({getCurrencySymbol(newProject.currency)})</Label>
                  <Input
                    id="assigneeFee"
                    type="number"
                    placeholder="Enter assignee fee"
                    value={newProject.assigneeFee || ''}
                    onChange={(e) => setNewProject({ ...newProject, assigneeFee: Number(e.target.value) })}
                    disabled={!newProject.assigneeId || newProject.assigneeId === 'none'}
                  />
                </div>
            </div>
            
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddProject}>Create Project</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects by name, client, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Projects - Grid or List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const client = getClient(project.clientId);
            const progress = calculateProjectProgress(project.id);
            
            return (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                          {project.projectCode || '#-----'}
                        </span>
                      </div>
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Building2 className="h-4 w-4" />
                        {client?.name}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(project.status)}>
                      {project.status.replace('-', ' ').charAt(0).toUpperCase() + project.status.replace('-', ' ').slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(project.startDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span>{formatCurrency(project.budget, project.currency || 'USD')}</span>
                    </div>
                  </div>

                  {/* Assignee information */}
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {projectAssignees[project.id]?.length ? 
                        projectAssignees[project.id].map(a => {
                          const user = users.find(u => u.id === a.userId);
                          return user?.name || 'Unknown';
                        }).join(', ') : 
                        'Not Assigned'}
                    </span>
                  </div>

                  {project.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {project.description}
                    </p>
                  )}

                  {/* Task Overview */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Tasks ({project.tasks.length})</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedProjectId(project.id);
                          setIsTaskDialogOpen(true);
                        }}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add Task
                      </Button>
                    </div>
                    
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {project.tasks.slice(0, 3).map((task) => (
                        <div key={task.id} className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={getEffectiveTaskStatus(task) === 'done'}
                            onCheckedChange={() => handleToggleTaskStatus(project.id, task.id)}
                          />
                          <span className={getEffectiveTaskStatus(task) === 'done' ? 'line-through text-muted-foreground' : ''}>
                            {task.title}
                          </span>
                          <Badge className={getPriorityColor(task.priority)} variant="outline">
                            {task.priority}
                          </Badge>
                        </div>
                      ))}
                      {project.tasks.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{project.tasks.length - 3} more tasks
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleViewProject(project)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleEditProject(project)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteProject(project)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead>End</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((project) => {
                  const client = getClient(project.clientId);
                  const progress = calculateProjectProgress(project.id);
                  return (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-mono font-bold text-primary">
                            {project.projectCode || '#-----'}
                          </span>
                          <span>{project.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{client?.name || '-'}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status.replace('-', ' ').charAt(0).toUpperCase() + project.status.replace('-', ' ').slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {projectAssignees[project.id]?.length ? 
                          projectAssignees[project.id].map(a => {
                            const user = users.find(u => u.id === a.userId);
                            return user?.name || 'Unknown';
                          }).join(', ') : 
                          'Not Assigned'}
                      </TableCell>
                      <TableCell>{new Date(project.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(project.endDate).toLocaleDateString()}</TableCell>
                      <TableCell>{formatCurrency(project.budget, project.currency || 'USD')}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={progress} className="h-2 w-24" />
                          <span className="text-sm text-muted-foreground">{progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleViewProject(project)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditProject(project)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteProject(project)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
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
      {/* Add Task Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
            <DialogDescription>
              Create a new task for the selected project.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="taskTitle">Task Title *</Label>
              <Input
                id="taskTitle"
                placeholder="Enter task title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="taskDescription">Description</Label>
              <Textarea
                id="taskDescription"
                placeholder="Enter task description"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newTask.priority}
                  onValueChange={(value: 'low' | 'medium' | 'high') => setNewTask({ ...newTask, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assignee">Assignee</Label>
                <Select
                  value={newTask.assigneeId}
                  onValueChange={(value) => setNewTask({ ...newTask, assigneeId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.filter(user => user.roles?.includes('tasker')).map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddTask}>Add Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Project Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Project Details</DialogTitle>
            <DialogDescription>
              View complete project information including tasks, budget, and client details.
            </DialogDescription>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Project Name</Label>
                  <p className="text-sm text-muted-foreground">{selectedProject.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={getStatusColor(selectedProject.status)} variant="outline">
                    {selectedProject.status}
                  </Badge>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm text-muted-foreground">{selectedProject.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Start Date</Label>
                  <p className="text-sm text-muted-foreground">{selectedProject.startDate}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">End Date</Label>
                  <p className="text-sm text-muted-foreground">{selectedProject.endDate}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Budget</Label>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(selectedProject.budget, selectedProject.currency || 'USD')}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Client</Label>
                  <p className="text-sm text-muted-foreground">
                    {clients.find(c => c.id === selectedProject.clientId)?.name || 'Unknown'}
                  </p>
                </div>
              </div>
              
              {/* Project Financials */}
              <ProjectFinancialsSection 
                budget={selectedProject.budget}
                totalAssigneeFees={selectedProject.totalAssigneeFees || 0}
                profit={selectedProject.profit || 0}
                clientPaymentStatus={selectedProject.clientPaymentStatus || 'unpaid'}
                assigneePaymentStatus={selectedProject.assigneePaymentStatus || 'unpaid'}
                currency={selectedProject.currency || 'USD'}
              />
              
              {/* Project Assignees */}
              <ProjectAssigneeSection
                projectId={selectedProject.id}
                currency={selectedProject.currency || 'USD'}
                assignees={projectAssignees[selectedProject.id] || []}
                onAddAssignee={() => {
                  setSelectedProjectId(selectedProject.id);
                  setIsAssigneeDialogOpen(true);
                }}
              />
              
              {selectedProject.tasks && selectedProject.tasks.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-sm font-medium">Tasks ({selectedProject.tasks.length})</Label>
                    <div className="text-xs text-muted-foreground">
                      Progress: {selectedProject.progress || 0}%
                    </div>
                  </div>
                  <div className="space-y-3">
                    {selectedProject.tasks.map((task: any, index: number) => {
                      const effectiveStatus = getEffectiveTaskStatus(task);
                      const isCompleted = effectiveStatus === 'done';
                      
                      return (
                        <div key={task.id || index} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-all duration-200">
                          <Checkbox
                            checked={isCompleted}
                            onCheckedChange={() => handleToggleTaskStatus(selectedProject.id, task.id)}
                            className="mt-1"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={`text-sm font-medium transition-all duration-300 ease-in-out ${
                                isCompleted ? 'line-through text-muted-foreground' : ''
                              }`}>
                                {task.title}
                              </p>
                              <div className="flex items-center gap-2 ml-2">
                                <Badge variant="outline" className={getPriorityColor(task.priority)}>
                                  {task.priority}
                                </Badge>
                                <Badge variant="outline" className={`transition-all duration-300 ${
                                  isCompleted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {effectiveStatus}
                                </Badge>
                              </div>
                            </div>
                            {task.description && (
                              <p className={`text-xs text-muted-foreground mt-1 transition-all duration-300 ease-in-out ${
                                isCompleted ? 'line-through' : ''
                              }`}>
                                {task.description}
                              </p>
                            )}
                            {task.dueDate && (
                              <div className="flex items-center gap-1 mt-2">
                                <Calendar className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  Due: {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update project information including name, client, budget, and other details.
            </DialogDescription>
          </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name">Project Name</Label>
            <Input
              id="edit-name"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              placeholder="Enter project name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-client">Client</Label>
            <Select
              value={newProject.clientId}
              onValueChange={(value) => setNewProject({ ...newProject, clientId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="edit-description">Description</Label>
          <Textarea
            id="edit-description"
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            placeholder="Enter project description"
            rows={3}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-status">Status</Label>
            <Select
              value={newProject.status}
              onValueChange={(value) => setNewProject({ ...newProject, status: value as ProjectStatus })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not-started">Not Started</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="on-hold">On Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-currency">Currency</Label>
            <Select
              value={newProject.currency}
              onValueChange={(value) => setNewProject({ ...newProject, currency: value as Currency })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="KES">KES (KSh)</SelectItem>
                <SelectItem value="KWD">KWD (د.ك)</SelectItem>
                <SelectItem value="AED">AED (د.إ)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-startDate">Start Date</Label>
            <Input
              id="edit-startDate"
              type="date"
              value={newProject.startDate}
              onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-endDate">End Date</Label>
            <Input
              id="edit-endDate"
              type="date"
              value={newProject.endDate}
              onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
            />
          </div>
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="edit-budget">Budget ({getCurrencySymbol(newProject.currency)})</Label>
          <Input
            id="edit-budget"
            type="number"
            step="0.01"
            min="0"
            value={newProject.budget}
            onChange={(e) => setNewProject({ ...newProject, budget: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
          />
        </div>
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
          Cancel
        </Button>
        <Button onClick={handleUpdateProject}>Update Project</Button>
      </DialogFooter>
    </DialogContent>
      </Dialog>

      {/* Assignee Dialog */}
      {selectedProjectId && (
        <ProjectAssigneeForm
          isOpen={isAssigneeDialogOpen}
          onClose={() => setIsAssigneeDialogOpen(false)}
          projectId={selectedProjectId}
          currency={selectedProject?.currency || 'USD'}
          onAssigneeAdded={async () => {
            // Refresh assignees after adding
            if (selectedProjectId) {
              await loadProjectAssignees(selectedProjectId);
            }
          }}
        />
      )}
    </div>
  );
};

export default ProjectManagement;
