import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useCRM } from '@/contexts/CRMContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import { projectAssigneeService, assigneeInvoiceService } from '@/services/database-freelancer';
import type { Client, Project, ProjectAssignee, User, Currency, ProjectStatus } from '@/types';
import { ClientPaymentStatement, AssigneePaymentStatement } from '@/components/payments/PaymentStatement';

// UI Components
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';

// Icons
import {
  Building2,
  Users,
  FileText,
  CreditCard,
  Receipt,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Filter,
  Search,
  Calendar,
  DollarSign,
  User as UserIcon,
  PlusCircle,
} from 'lucide-react';

const PaymentsManagement = () => {
  const { toast } = useToast();
  const { clients, projects, getClient, addProject, updateProject } = useCRM();
  const { user } = useAuth();
  
  // State for project assignees
  const [projectAssignees, setProjectAssignees] = useState<Record<string, ProjectAssignee[]>>({});
  const [allAssignees, setAllAssignees] = useState<ProjectAssignee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // State for payment dialogs
  const [isClientPaymentDialogOpen, setIsClientPaymentDialogOpen] = useState(false);
  const [isAssigneePaymentDialogOpen, setIsAssigneePaymentDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedAssignee, setSelectedAssignee] = useState<ProjectAssignee | null>(null);
  
  // State for payment statements
  const [isClientStatementOpen, setIsClientStatementOpen] = useState(false);
  const [isAssigneeStatementOpen, setIsAssigneeStatementOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userAssignments, setUserAssignments] = useState<ProjectAssignee[]>([]);
  
  // State for new project modal
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjectClient, setNewProjectClient] = useState<Client | null>(null);
  const [newProject, setNewProject] = useState<{
    name: string;
    description: string;
    status: ProjectStatus;
    startDate: string;
    endDate: string;
    budget: number;
    currency: Currency;
  }>({    
    name: '',
    description: '',
    status: 'not-started',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
    budget: 0,
    currency: 'USD',
  });
  
  // State for filtering
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  
  // Date range filters
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // Load project assignees
  useEffect(() => {
    const loadAllAssignees = async () => {
      try {
        // Use the users from auth context instead of fetching
        // This assumes that users are already loaded in the auth context
        if (user) {
          // If we need all users, we should get them from a context or service
          // For now, we'll use a mock or placeholder if needed
          // In a real app, you would use a proper user service or context
          const allUsers = await projectAssigneeService.getAllUsers();
          setUsers(allUsers || []);
        }
        
        // Load assignees for each project
        for (const project of projects) {
          if (!projectAssignees[project.id]) {
            const assignees = await projectAssigneeService.getByProjectId(project.id);
            setProjectAssignees(prev => ({
              ...prev,
              [project.id]: assignees
            }));
          }
        }
        
        // Load all assignees for the assignee tab
        const allAssigneesData = await projectAssigneeService.getAll();
        setAllAssignees(allAssigneesData);
      } catch (error) {
        console.error('Failed to load assignees:', error);
        toast({
          title: 'Error',
          description: 'Failed to load payment data. Please try again.',
          variant: 'destructive',
        });
      }
    };
    
    loadAllAssignees();
  }, [projects, user]);
  
  // Filter projects based on client, status, and date range
  const filteredProjects = projects.filter(project => {
    const matchesClient = clientFilter === 'all' || project.clientId === clientFilter;
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (getClient(project.clientId)?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Date range filtering
    let matchesDateRange = true;
    if (startDate && project.startDate) {
      matchesDateRange = matchesDateRange && new Date(project.startDate) >= new Date(startDate);
    }
    if (endDate && project.endDate) {
      matchesDateRange = matchesDateRange && new Date(project.endDate) <= new Date(endDate);
    }
    
    return matchesClient && matchesStatus && matchesSearch && matchesDateRange;
  });
  
  // Filter assignees based on filters including date range
  const filteredAssignees = allAssignees.filter(assignee => {
    const matchesAssignee = assigneeFilter === 'all' || assignee.userId === assigneeFilter;
    const matchesPaymentStatus = paymentStatusFilter === 'all' || 
      (paymentStatusFilter === 'paid' && assignee.isPaid) || 
      (paymentStatusFilter === 'unpaid' && !assignee.isPaid);
    const matchesSearch = searchTerm === '' || 
      (assignee.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assignee.project?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Date range filtering
    let matchesDateRange = true;
    if (startDate && assignee.paymentDate) {
      matchesDateRange = matchesDateRange && new Date(assignee.paymentDate) >= new Date(startDate);
    }
    if (endDate && assignee.paymentDate) {
      matchesDateRange = matchesDateRange && new Date(assignee.paymentDate) <= new Date(endDate);
    }
    
    // For regular users, only show their assigned projects
    const isUserAssigned = user?.roles?.includes('superadmin') || user?.roles?.includes('admin') || 
      assignee.userId === user?.id;
    
    return matchesAssignee && matchesPaymentStatus && matchesSearch && matchesDateRange && isUserAssigned;
  });
  
  // Handle marking client payment as paid
  const handleMarkClientPaymentAsPaid = async (projectId: string, paymentDate: string) => {
    try {
      // Update project client payment status using CRM context
      await updateProject(projectId, {
        clientPaymentStatus: 'paid',
        // Store payment date in a custom field
        paymentDate: paymentDate
      });
      
      toast({
        title: 'Success',
        description: 'Client payment marked as paid.',
      });
      
      // Close the dialog
      setIsClientPaymentDialogOpen(false);
    } catch (error) {
      console.error('Failed to mark payment as paid:', error);
      toast({
        title: 'Error',
        description: 'Failed to update payment status.',
        variant: 'destructive',
      });
    }
  };
  
  // Handle marking assignee payment as paid
  const handleMarkAssigneePaymentAsPaid = async (assigneeId: string, paymentDate: string) => {
    try {
      await projectAssigneeService.markAsPaid(assigneeId, paymentDate);
      
      toast({
        title: 'Success',
        description: 'Assignee payment marked as paid.',
      });
      
      // Refresh assignee data
      const updatedAssignees = await projectAssigneeService.getByProjectId(selectedAssignee?.projectId || '');
      setProjectAssignees(prev => ({
        ...prev,
        [selectedAssignee?.projectId || '']: updatedAssignees
      }));
      
      // Also update all assignees list
      const allAssigneesData = await projectAssigneeService.getAll();
      setAllAssignees(allAssigneesData);
      
      setIsAssigneePaymentDialogOpen(false);
    } catch (error) {
      console.error('Failed to mark assignee payment as paid:', error);
      toast({
        title: 'Error',
        description: 'Failed to update assignee payment status.',
        variant: 'destructive',
      });
    }
  };
  
  // Generate payment statement for client
  const generateClientStatement = (clientId: string) => {
    const client = getClient(clientId);
    if (!client) {
      toast({
        title: 'Error',
        description: 'Client not found',
        variant: 'destructive',
      });
      return;
    }
    
    setSelectedClient(client);
    setIsClientStatementOpen(true);
  };
  
  // Open new project modal for a client
  const openNewProjectModal = (clientId: string) => {
    const client = getClient(clientId);
    if (!client) {
      toast({
        title: 'Error',
        description: 'Client not found',
        variant: 'destructive',
      });
      return;
    }
    
    setNewProjectClient(client);
    setIsNewProjectModalOpen(true);
  };
  
  // Handle creating a new project
  const handleCreateProject = async () => {
    if (!newProjectClient) return;
    
    try {
      // Add client ID to the project data
      const projectData = {
        ...newProject,
        clientId: newProjectClient.id,
        assignees: [],
        totalAssigneeFees: 0,
        profit: newProject.budget,
        clientPaymentStatus: 'unpaid' as const,
        assigneePaymentStatus: 'unpaid' as const,
      };
      
      // Create the project using CRM context
      await addProject(projectData);
      
      toast({
        title: 'Success',
        description: `Project "${newProject.name}" created for ${newProjectClient.name}`,
      });
      
      // Reset form and close modal
      setNewProject({
        name: '',
        description: '',
        status: 'not-started',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        budget: 0,
        currency: 'USD',
      });
      setIsNewProjectModalOpen(false);
    } catch (error) {
      console.error('Failed to create project:', error);
      toast({
        title: 'Error',
        description: 'Failed to create project. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Generate payment statement for assignee
  const generateAssigneeStatement = async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) {
      toast({
        title: 'Error',
        description: 'User not found',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      // Get all assignments for this user
      const assignments = await projectAssigneeService.getByUserId(userId);
      
      setSelectedUser(user);
      setUserAssignments(assignments);
      setIsAssigneeStatementOpen(true);
    } catch (error) {
      console.error('Failed to load assignee data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load assignee data',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Payments Management</h1>
      </div>
      
      <Tabs defaultValue="clients" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="clients">Client Payments</TabsTrigger>
          <TabsTrigger value="assignees">Assignee Payments</TabsTrigger>
        </TabsList>
        
        {/* Client Payments Tab */}
        <TabsContent value="clients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Client Payment Filters</CardTitle>
              <CardDescription>Filter client payments by various criteria</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client-filter">Client</Label>
                  <Select value={clientFilter} onValueChange={setClientFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Clients</SelectItem>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status-filter">Project Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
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
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search by name or client..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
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
                
                <div className="space-y-2 flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setClientFilter('all');
                      setStatusFilter('all');
                      setSearchTerm('');
                      setStartDate('');
                      setEndDate('');
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Client Projects & Payments</CardTitle>
              <CardDescription>
                View and manage payments for client projects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full">
                {clients.map((client) => {
                  const clientProjects = projects.filter(p => p.clientId === client.id);
                  if (clientProjects.length === 0) return null;
                  
                  return (
                    <AccordionItem key={client.id} value={client.id}>
                      <AccordionTrigger className="hover:bg-muted/50 px-4 rounded-md">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-5 w-5" />
                          <span>{client.name}</span>
                          <Badge variant="outline" className="ml-2">
                            {clientProjects.length} Projects
                          </Badge>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="ml-auto"
                            onClick={(e) => {
                              e.stopPropagation(); // Prevent accordion from toggling
                              openNewProjectModal(client.id);
                            }}
                          >
                            <PlusCircle className="h-4 w-4 mr-1" />
                            New Project
                          </Button>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Project</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Budget</TableHead>
                              <TableHead>Payment Status</TableHead>
                              <TableHead>Assignees</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {clientProjects.map((project) => {
                              const assignees = projectAssignees[project.id] || [];
                              
                              return (
                                <TableRow key={project.id}>
                                  <TableCell className="font-medium">{project.name}</TableCell>
                                  <TableCell>
                                    <Badge variant={project.status === 'completed' ? 'default' : 'outline'}>
                                      {project.status.replace('-', ' ')}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>{formatCurrency(project.budget, project.currency)}</TableCell>
                                  <TableCell>
                                    <Badge 
                                      variant={
                                        project.clientPaymentStatus === 'paid' ? 'default' : 
                                        project.clientPaymentStatus === 'partial' ? 'secondary' : 'destructive'
                                      }
                                    >
                                      {project.clientPaymentStatus}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    {assignees.length > 0 ? (
                                      <div className="flex flex-col gap-1">
                                        {assignees.map((assignee) => (
                                          <div key={assignee.id} className="flex items-center gap-1">
                                            <span className="text-sm">{assignee.user?.name || 'Unknown'}</span>
                                            <Badge variant={assignee.isPaid ? 'outline' : 'destructive'} className="text-xs">
                                              {assignee.isPaid ? 'Paid' : 'Unpaid'}
                                            </Badge>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-muted-foreground">No assignees</span>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => {
                                          setSelectedProject(project);
                                          setIsClientPaymentDialogOpen(true);
                                        }}
                                        disabled={project.clientPaymentStatus === 'paid'}
                                      >
                                        <CreditCard className="h-4 w-4 mr-1" />
                                        Mark Paid
                                      </Button>
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => generateClientStatement(client.id)}
                                      >
                                        <FileText className="h-4 w-4 mr-1" />
                                        Statement
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Assignee Payments Tab */}
        <TabsContent value="assignees" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Assignee Payment Filters</CardTitle>
              <CardDescription>Filter assignee payments by various criteria</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="assignee-filter">Assignee</Label>
                  <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select assignee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Assignees</SelectItem>
                      {users.filter(user => user.roles?.includes('tasker')).map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="payment-status-filter">Payment Status</Label>
                  <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="unpaid">Unpaid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="search-assignee">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search-assignee"
                      placeholder="Search by name or project..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="start-date-assignee">Start Date</Label>
                  <Input
                    id="start-date-assignee"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="end-date-assignee">End Date</Label>
                  <Input
                    id="end-date-assignee"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2 flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setAssigneeFilter('all');
                      setPaymentStatusFilter('all');
                      setSearchTerm('');
                      setStartDate('');
                      setEndDate('');
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Assignee Projects & Payments</CardTitle>
              <CardDescription>
                View and manage payments for project assignees
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignees.map((assignee) => {
                    const project = projects.find(p => p.id === assignee.projectId);
                    const client = project ? getClient(project.clientId) : null;
                    
                    return (
                      <TableRow key={assignee.id}>
                        <TableCell className="font-medium">
                          {assignee.user?.name || 'Unknown'}
                        </TableCell>
                        <TableCell>{project?.name || 'Unknown Project'}</TableCell>
                        <TableCell>{client?.name || 'Unknown Client'}</TableCell>
                        <TableCell>{formatCurrency(assignee.assigneeFee, project?.currency || 'USD')}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={assignee.isPaid ? 'default' : 'destructive'}
                          >
                            {assignee.isPaid ? 'Paid' : 'Unpaid'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {assignee.paymentDate ? new Date(assignee.paymentDate).toLocaleDateString() : 'Not paid'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedAssignee(assignee);
                                setIsAssigneePaymentDialogOpen(true);
                              }}
                              disabled={assignee.isPaid}
                            >
                              <CreditCard className="h-4 w-4 mr-1" />
                              Mark Paid
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => generateAssigneeStatement(assignee.userId)}
                            >
                              <FileText className="h-4 w-4 mr-1" />
                              Statement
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
        </TabsContent>
      </Tabs>
      
      {/* Client Payment Dialog */}
      <Dialog open={isClientPaymentDialogOpen} onOpenChange={setIsClientPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Client Payment as Paid</DialogTitle>
            <DialogDescription>
              Update the payment status for this project.
            </DialogDescription>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Project</Label>
                  <p className="font-medium">{selectedProject.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Client</Label>
                  <p className="font-medium">{getClient(selectedProject.clientId)?.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Budget</Label>
                  <p className="font-medium">{formatCurrency(selectedProject.budget, selectedProject.currency)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Current Status</Label>
                  <p className="font-medium">{selectedProject.clientPaymentStatus}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="payment-date">Payment Date</Label>
                <Input
                  id="payment-date"
                  type="date"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="payment-reference">Payment Reference (Optional)</Label>
                <Input
                  id="payment-reference"
                  placeholder="e.g., Transaction ID, Check Number"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsClientPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              const paymentDateInput = document.getElementById('payment-date') as HTMLInputElement;
              handleMarkClientPaymentAsPaid(selectedProject?.id || '', paymentDateInput.value || new Date().toISOString().split('T')[0]);
            }}>
              Mark as Paid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Assignee Payment Dialog */}
      <Dialog open={isAssigneePaymentDialogOpen} onOpenChange={setIsAssigneePaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Assignee Payment as Paid</DialogTitle>
            <DialogDescription>
              Update the payment status for this assignee.
            </DialogDescription>
          </DialogHeader>
          
          {selectedAssignee && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Assignee</Label>
                  <p className="font-medium">{selectedAssignee.user?.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Project</Label>
                  <p className="font-medium">
                    {projects.find(p => p.id === selectedAssignee.projectId)?.name}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Fee</Label>
                  <p className="font-medium">
                    {formatCurrency(
                      selectedAssignee.assigneeFee, 
                      projects.find(p => p.id === selectedAssignee.projectId)?.currency || 'USD'
                    )}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Current Status</Label>
                  <p className="font-medium">{selectedAssignee.isPaid ? 'Paid' : 'Unpaid'}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assignee-payment-date">Payment Date</Label>
                <Input
                  id="assignee-payment-date"
                  type="date"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assignee-payment-reference">Payment Reference (Optional)</Label>
                <Input
                  id="assignee-payment-reference"
                  placeholder="e.g., Transaction ID, Check Number"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssigneePaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              const paymentDateInput = document.getElementById('assignee-payment-date') as HTMLInputElement;
              handleMarkAssigneePaymentAsPaid(selectedAssignee?.id || '', paymentDateInput.value || new Date().toISOString().split('T')[0]);
            }}>
              Mark as Paid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Client Statement Dialog */}
      <Dialog 
        open={isClientStatementOpen} 
        onOpenChange={setIsClientStatementOpen}
        className="w-full max-w-4xl"
      >
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {selectedClient && (
            <ClientPaymentStatement
              client={selectedClient}
              projects={projects.filter(p => p.clientId === selectedClient.id)}
              projectAssignees={projectAssignees}
              users={users}
              onClose={() => setIsClientStatementOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Assignee Statement Dialog */}
      <Dialog 
        open={isAssigneeStatementOpen} 
        onOpenChange={setIsAssigneeStatementOpen}
        className="w-full max-w-4xl"
      >
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {selectedUser && (
            <AssigneePaymentStatement
              assignee={selectedUser}
              assignments={userAssignments}
              projects={projects}
              clients={clients}
              onClose={() => setIsAssigneeStatementOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* New Project Modal */}
      <Dialog open={isNewProjectModalOpen} onOpenChange={setIsNewProjectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              {newProjectClient ? `Create a new project for ${newProjectClient.name}` : 'Create a new project'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project Name</Label>
              <Input 
                id="project-name" 
                placeholder="Enter project name" 
                value={newProject.name}
                onChange={(e) => setNewProject(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="project-description">Description</Label>
              <Textarea 
                id="project-description" 
                placeholder="Enter project description" 
                value={newProject.description}
                onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project-status">Status</Label>
                <Select 
                  value={newProject.status} 
                  onValueChange={(value) => setNewProject(prev => ({ ...prev, status: value as ProjectStatus }))}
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
                <Label htmlFor="project-currency">Currency</Label>
                <Select 
                  value={newProject.currency} 
                  onValueChange={(value) => setNewProject(prev => ({ ...prev, currency: value as Currency }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="KES">KES (KSh)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project-start-date">Start Date</Label>
                <Input 
                  id="project-start-date" 
                  type="date" 
                  value={newProject.startDate}
                  onChange={(e) => setNewProject(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="project-end-date">End Date</Label>
                <Input 
                  id="project-end-date" 
                  type="date" 
                  value={newProject.endDate}
                  onChange={(e) => setNewProject(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="project-budget">Budget ({newProject.currency})</Label>
              <Input 
                id="project-budget" 
                type="number" 
                placeholder="0.00" 
                value={newProject.budget.toString()}
                onChange={(e) => setNewProject(prev => ({ ...prev, budget: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewProjectModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateProject} disabled={!newProject.name}>
              Create Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PaymentsManagement;
