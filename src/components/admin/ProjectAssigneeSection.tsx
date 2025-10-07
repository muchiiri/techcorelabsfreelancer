import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/utils/currency';
import { Users, PlusCircle } from 'lucide-react';
import type { ProjectAssignee } from '@/types';

interface ProjectAssigneeSectionProps {
  projectId: string;
  currency: string;
  assignees: ProjectAssignee[];
  onAddAssignee: () => void;
}

const ProjectAssigneeSection: React.FC<ProjectAssigneeSectionProps> = ({
  projectId,
  currency,
  assignees,
  onAddAssignee
}) => {
  return (
    <div className="border rounded-md p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium flex items-center gap-2">
          <Users className="h-4 w-4" />
          Project Assignees
        </h3>
        <Button 
          variant="outline" 
          size="sm"
          onClick={onAddAssignee}
        >
          <PlusCircle className="h-3 w-3 mr-1" />
          Add Assignee
        </Button>
      </div>
      
      {assignees?.length > 0 ? (
        <div className="space-y-2">
          {assignees.map((assignee: any) => (
            <div key={assignee.id} className="flex items-center justify-between p-2 border rounded-md">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{assignee.users?.name || 'Unknown'}</p>
                  <p className="text-xs text-muted-foreground">{formatCurrency(assignee.assignee_fee, currency || 'USD')}</p>
                </div>
              </div>
              <Badge variant="outline" className={assignee.is_paid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                {assignee.is_paid ? 'Paid' : 'Unpaid'}
              </Badge>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No assignees for this project</p>
      )}
    </div>
  );
};

export default ProjectAssigneeSection;
