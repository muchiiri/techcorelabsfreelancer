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
  ExternalLink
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

      {/* Assignees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Assignees</CardTitle>
          <CardDescription>
            {filteredAssignees.length} {filteredAssignees.length === 1 ? 'assignee' : 'assignees'} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredAssignees.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No assignees found.
            </div>
          ) : (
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
          )}
        </CardContent>
      </Card>

    </div>
  );
};

export default AssigneesManagement;
