import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/utils/currency';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users,
  Search,
  Eye,
  ExternalLink,
  LayoutGrid,
  List,
  DollarSign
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

const AssigneesManagement = () => {
  const { users } = useAuth();
  const navigate = useNavigate();
  
  const [assignees, setAssignees] = useState<User[]>([]);
  const [assigneeStats, setAssigneeStats] = useState<Record<string, {
    projectCount: number;
    totalPaid: number;
    totalPending: number;
  }>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  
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
  
  // Load all assignees (users with tasker role)
  const loadAssignees = async () => {
    setLoading(true);
    try {
      // Filter users with tasker role
      const taskerUsers = users.filter(user => user.roles?.includes('tasker'));
      setAssignees(taskerUsers);
      
      // Load stats for each assignee
      const stats: Record<string, {
        projectCount: number;
        totalPaid: number;
        totalPending: number;
      }> = {};
      
      for (const user of taskerUsers) {
        try {
          const assigneeProjects = await projectAssigneeService.getByUserId(user.id);
          
          const totalPaid = assigneeProjects
            .filter(ap => ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          const totalPending = assigneeProjects
            .filter(ap => !ap.isPaid)
            .reduce((sum, ap) => sum + (ap.assigneeFee || 0), 0);
            
          stats[user.id] = {
            projectCount: assigneeProjects.length,
            totalPaid,
            totalPending
          };
        } catch (error) {
          console.error(`Error loading stats for assignee ${user.id}:`, error);
          stats[user.id] = {
            projectCount: 0,
            totalPaid: 0,
            totalPending: 0
          };
        }
      }
      
      setAssigneeStats(stats);
    } catch (error) {
      console.error('Error loading assignees:', error);
      toast({
        title: "Error",
        description: "Failed to load assignees",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    loadAssignees();
  }, []);
  
  // Filter assignees based on search term
  const filteredAssignees = assignees.filter(assignee => {
    const matchesSearch = 
      assignee.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignee.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
    return matchesSearch;
  });
  
  // Navigate to assignee view page
  const handleViewAssignee = (assignee: User) => {
    navigate(`/admin/assignees/${assignee.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Assignees Management</h1>
          <p className="text-muted-foreground">Manage project assignees and their payments</p>
        </div>
        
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
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignees - Grid or List View */}
      {loading ? (
        <Card>
          <CardContent className="py-10">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      ) : filteredAssignees.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <div className="text-center text-muted-foreground">
              No assignees found.
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignees.map((assignee) => (
            <Card key={assignee.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{assignee.name}</CardTitle>
                      <CardDescription className="text-sm truncate">{assignee.email}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Projects</p>
                    <p className="text-lg font-semibold">{assigneeStats[assignee.id]?.projectCount || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Paid</p>
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(assigneeStats[assignee.id]?.totalPaid || 0, 'USD')}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Pending</p>
                  <p className="text-lg font-semibold text-orange-600">
                    {formatCurrency(assigneeStats[assignee.id]?.totalPending || 0, 'USD')}
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  onClick={() => handleViewAssignee(assignee)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Assignees</CardTitle>
            <CardDescription>
              {filteredAssignees.length} {filteredAssignees.length === 1 ? 'assignee' : 'assignees'} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Projects</TableHead>
                  <TableHead>Total Paid</TableHead>
                  <TableHead>Total Pending</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssignees.map((assignee) => (
                  <TableRow key={assignee.id}>
                    <TableCell className="font-medium">{assignee.name}</TableCell>
                    <TableCell>{assignee.email}</TableCell>
                    <TableCell>{assigneeStats[assignee.id]?.projectCount || 0}</TableCell>
                    <TableCell>{formatCurrency(assigneeStats[assignee.id]?.totalPaid || 0, 'USD')}</TableCell>
                    <TableCell>{formatCurrency(assigneeStats[assignee.id]?.totalPending || 0, 'USD')}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleViewAssignee(assignee)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

    </div>
  );
};

export default AssigneesManagement;
