import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/utils/currency';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ArrowLeft,
  CheckCircle,
  XCircle,
  Trash2,
} from 'lucide-react';
import { projectAssigneeService } from '@/services/database-freelancer';
import type { ProjectAssignee, User, Project } from '@/types';

// Define project types
const PROJECT_TYPES = [
  'website',
  'exam',
  'report',
  'quiz',
  'system',
  'seo',
  'hosting',
  'emails'
];

const AssigneeView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { users } = useAuth();
  
  const [assignee, setAssignee] = useState<User | null>(null);
  const [assigneeProjects, setAssigneeProjects] = useState<ProjectAssignee[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    projectCount: 0,
    totalPaid: 0,
    totalPending: 0
  });
  
  // Load assignee data
  useEffect(() => {
    const loadAssigneeData = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        // Find user by ID
        const user = users.find(u => u.id === id);
        if (!user) {
          toast({
            title: "Error",
            description: "Assignee not found",
            variant: "destructive",
          });
          navigate('/admin/assignees');
          return;
        }
        
        setAssignee(user);
        
        try {
          // Load assignee projects
          const projects = await projectAssigneeService.getByUserId(id);
          setAssigneeProjects(projects);
          
          // Calculate stats
          const totalPaid = projects
            .filter(ap => ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          const totalPending = projects
            .filter(ap => !ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          setStats({
            projectCount: projects.length,
            totalPaid,
            totalPending
          });
        } catch (projectError) {
          console.error('Error loading assignee projects:', projectError);
          
          // Provide fallback data if project loading fails
          toast({
            title: "Warning",
            description: "Some project data could not be loaded",
            variant: "default",
          });
          
          // Set empty projects array as fallback
          setAssigneeProjects([]);
          setStats({
            projectCount: 0,
            totalPaid: 0,
            totalPending: 0
          });
        }
      } catch (error) {
        console.error('Error loading assignee data:', error);
        toast({
          title: "Error",
          description: "Failed to load assignee data",
          variant: "destructive",
        });
        navigate('/admin/assignees');
      } finally {
        setLoading(false);
      }
    };
    
    loadAssigneeData();
  }, [id, users, navigate]);
  
  // Handle unassign from project
  const handleUnassignFromProject = async (assigneeId: string | undefined, projectId: string | undefined) => {
    // Validate inputs
    if (!assigneeId || !projectId) {
      toast({
        title: "Error",
        description: "Missing assignee or project information",
        variant: "destructive",
      });
      return;
    }
    
    if (window.confirm('Are you sure you want to unassign this user from the project?')) {
      try {
        // First find the project assignee directly from the current data
        const existingAssignee = assigneeProjects.find(ap => 
          ap.projectId === projectId && ap.userId === assigneeId);
          
        if (existingAssignee && existingAssignee.id) {
          // If we have the ID in our current data, use it directly
          await projectAssigneeService.delete(existingAssignee.id);
          
          toast({
            title: "Success",
            description: "Assignee unassigned from project",
          });
          
          // Update local state by filtering out the removed assignment
          const updatedProjects = assigneeProjects.filter(ap => ap.id !== existingAssignee.id);
          setAssigneeProjects(updatedProjects);
          
          // Recalculate stats
          const totalPaid = updatedProjects
            .filter(ap => ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          const totalPending = updatedProjects
            .filter(ap => !ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          setStats({
            projectCount: updatedProjects.length,
            totalPaid,
            totalPending
          });
        } else {
          // Fallback to querying the database
          console.log('Fetching project assignee from database...');
          const assigneeProjects = await projectAssigneeService.getByProjectId(projectId);
          const assigneeRecord = assigneeProjects.find(ap => ap.userId === assigneeId);
          
          if (!assigneeRecord || !assigneeRecord.id) {
            toast({
              title: "Error",
              description: "Could not find the assignment record",
              variant: "destructive",
            });
            return;
          }
          
          await projectAssigneeService.delete(assigneeRecord.id);
          
          toast({
            title: "Success",
            description: "Assignee unassigned from project",
          });
          
          // Refresh assignee projects
          if (id) {
            const projects = await projectAssigneeService.getByUserId(id);
            setAssigneeProjects(projects);
            
            // Recalculate stats
            const totalPaid = projects
              .filter(ap => ap.isPaid)
              .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
              
            const totalPending = projects
              .filter(ap => !ap.isPaid)
              .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
              
            setStats({
              projectCount: projects.length,
              totalPaid,
              totalPending
            });
          }
        }
      } catch (error) {
        console.error('Error unassigning from project:', error);
        toast({
          title: "Error",
          description: "Failed to unassign from project",
          variant: "destructive",
        });
      }
    }
  };
  
  // Handle toggle payment status
  const handleTogglePaymentStatus = async (assigneeProject: ProjectAssignee) => {
    // Validate input
    if (!assigneeProject || !assigneeProject.id) {
      toast({
        title: "Error",
        description: "Missing project assignment information",
        variant: "destructive",
      });
      return;
    }
    
    try {
      const newStatus = !assigneeProject.isPaid;
      const paymentDate = newStatus ? new Date().toISOString().split('T')[0] : undefined;
      
      await projectAssigneeService.update(assigneeProject.id, {
        is_paid: newStatus,
        payment_date: paymentDate
      });
      
      toast({
        title: "Success",
        description: `Payment status updated to ${newStatus ? 'Paid' : 'Unpaid'}`,
      });
      
      // Update the local state directly
      const updatedProjects = assigneeProjects.map(ap => {
        if (ap.id === assigneeProject.id) {
          return {
            ...ap,
            isPaid: newStatus,
            paymentDate: paymentDate
          };
        }
        return ap;
      });
      
      setAssigneeProjects(updatedProjects);
      
      // Recalculate stats
      const totalPaid = updatedProjects
        .filter(ap => ap.isPaid)
        .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
        
      const totalPending = updatedProjects
        .filter(ap => !ap.isPaid)
        .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
        
      setStats({
        projectCount: updatedProjects.length,
        totalPaid,
        totalPending
      });
    } catch (error) {
      console.error('Error updating payment status:', error);
      toast({
        title: "Error",
        description: "Failed to update payment status",
        variant: "destructive",
      });
      
      // If there was an error, refresh the data from the server
      if (id) {
        try {
          const projects = await projectAssigneeService.getByUserId(id);
          setAssigneeProjects(projects);
          
          // Recalculate stats
          const totalPaid = projects
            .filter(ap => ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          const totalPending = projects
            .filter(ap => !ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          setStats({
            projectCount: projects.length,
            totalPaid,
            totalPending
          });
        } catch (refreshError) {
          console.error('Error refreshing data:', refreshError);
        }
      }
    }
  };
  
  // Get project type (use project.projectType if available, otherwise use a placeholder)
  const getProjectType = (project: any): string => {
    // Always return a valid project type from the available types
    if (project?.projectType && PROJECT_TYPES.includes(project.projectType)) {
      return project.projectType;
    }
    
    // If we have a project name, try to guess the type based on keywords
    if (project?.name) {
      const name = project.name.toLowerCase();
      if (name.includes('website')) return 'website';
      if (name.includes('exam')) return 'exam';
      if (name.includes('report')) return 'report';
      if (name.includes('quiz')) return 'quiz';
      if (name.includes('system')) return 'system';
      if (name.includes('seo')) return 'seo';
      if (name.includes('host')) return 'hosting';
      if (name.includes('email')) return 'emails';
    }
    
    // Default to website
    return 'website';
  };
  
  // Get number of pages (use project.numberOfPages if available, otherwise estimate)
  const getNumberOfPages = (project: any): number => {
    // If we have the actual value, use it
    if (project?.numberOfPages && typeof project.numberOfPages === 'number') {
      return project.numberOfPages;
    }
    
    // If we have a project type, estimate based on type
    if (project?.projectType) {
      switch (project.projectType) {
        case 'website': return 5;
        case 'report': return 10;
        case 'exam': return 3;
        case 'quiz': return 2;
        case 'system': return 15;
        default: return 1;
      }
    }
    
    // Default to 1 page
    return 1;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!assignee) {
    return (
      <div className="space-y-6">
        <div className="flex items-center">
          <Button variant="outline" onClick={() => navigate('/admin/assignees')} className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Assignees
          </Button>
          <h1 className="text-3xl font-bold">Assignee Not Found</h1>
        </div>
        <p className="text-muted-foreground">The requested assignee could not be found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <Button variant="outline" onClick={() => navigate('/admin/assignees')} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Assignees
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{assignee.name}</h1>
          <p className="text-muted-foreground">{assignee.email}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.projectCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(stats.totalPaid, 'USD')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-600">
              {formatCurrency(stats.totalPending, 'USD')}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Assignee Details</CardTitle>
          <CardDescription>
            View complete assignee information, projects, and payment statements.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="projects" className="w-full">
            <TabsList className="grid grid-cols-2">
              <TabsTrigger value="projects">Projects</TabsTrigger>
              <TabsTrigger value="statements">Payment Statements</TabsTrigger>
            </TabsList>
            
            <TabsContent value="projects" className="space-y-4 pt-4">
              <h3 className="text-lg font-medium">Assigned Projects</h3>
              
              {assigneeProjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No projects assigned to this user.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Fee</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assigneeProjects.map((ap) => (
                      <TableRow key={ap.id}>
                        <TableCell className="font-medium">{ap.project?.name || 'Unknown Project'}</TableCell>
                        <TableCell className="max-w-[300px] truncate">{ap.project?.description || 'No description'}</TableCell>
                        <TableCell>
                          <Badge className={
                            ap.project?.status === 'completed' ? 'bg-green-100 text-green-800' :
                            ap.project?.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                            ap.project?.status === 'on-hold' ? 'bg-amber-100 text-amber-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {ap.project?.status === 'in-progress' ? 'In Progress' :
                             ap.project?.status === 'on-hold' ? 'On Hold' :
                             ap.project?.status || 'Unknown'}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatCurrency(ap.assigneeFee, 'USD')}</TableCell>
                        <TableCell>
                          <Badge className={ap.isPaid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>
                            {ap.isPaid ? 'Paid' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleUnassignFromProject(ap.userId || '', ap.projectId || '')}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
            
            <TabsContent value="statements" className="space-y-4 pt-4">
              <h3 className="text-lg font-medium">Payment Statements</h3>
              
              {assigneeProjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No payment statements available.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Project Type</TableHead>
                      <TableHead>No. of Pages</TableHead>
                      <TableHead>Project Status</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assigneeProjects.map((ap) => (
                      <TableRow key={ap.id}>
                        <TableCell className="font-medium">{ap.project?.name || 'Unknown Project'}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{ap.project?.description || 'No description'}</TableCell>
                        <TableCell>{getProjectType(ap.project)}</TableCell>
                        <TableCell>{getNumberOfPages(ap.project)}</TableCell>
                        <TableCell>
                          <Badge className={
                            ap.project?.status === 'completed' ? 'bg-green-100 text-green-800' :
                            ap.project?.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                            ap.project?.status === 'on-hold' ? 'bg-amber-100 text-amber-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {ap.project?.status === 'in-progress' ? 'In Progress' :
                             ap.project?.status === 'on-hold' ? 'On Hold' :
                             ap.project?.status || 'Unknown'}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatCurrency(ap.assigneeFee, 'USD')}</TableCell>
                        <TableCell>
                          <Badge className={ap.isPaid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>
                            {ap.isPaid ? 'Paid' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleTogglePaymentStatus(ap)}
                          >
                            {ap.isPaid ? (
                              <XCircle className="h-4 w-4 mr-1 text-destructive" />
                            ) : (
                              <CheckCircle className="h-4 w-4 mr-1 text-green-600" />
                            )}
                            {ap.isPaid ? 'Mark Unpaid' : 'Mark Paid'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssigneeView;
