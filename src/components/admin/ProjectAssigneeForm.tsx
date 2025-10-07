import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { formatCurrency, getCurrencySymbol } from '@/utils/currency';
import { Currency } from '@/types';
import { projectAssigneeService } from '@/services/database-freelancer';

interface ProjectAssigneeFormProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  currency: Currency;
  onAssigneeAdded: () => void;
}

const ProjectAssigneeForm: React.FC<ProjectAssigneeFormProps> = ({
  isOpen,
  onClose,
  projectId,
  currency,
  onAssigneeAdded
}) => {
  const { users } = useAuth();
  const [assignee, setAssignee] = useState({
    userId: '',
    assigneeFee: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter users to only show those with 'tasker' role
  const taskers = users.filter(user => 
    user.roles.includes('tasker') && user.isActive
  );

  const handleSubmit = async () => {
    if (!assignee.userId) {
      toast({
        title: "Error",
        description: "Please select an assignee",
        variant: "destructive",
      });
      return;
    }

    if (assignee.assigneeFee <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid fee amount",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await projectAssigneeService.create({
        project_id: projectId,
        user_id: assignee.userId,
        assignee_fee: assignee.assigneeFee,
        is_paid: false
      });

      toast({
        title: "Success",
        description: "Assignee added successfully",
      });

      // Reset form and close dialog
      setAssignee({
        userId: '',
        assigneeFee: 0,
      });
      onAssigneeAdded();
      onClose();
    } catch (error) {
      console.error('Failed to add assignee:', error);
      toast({
        title: "Error",
        description: "Failed to add assignee. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Project Assignee</DialogTitle>
          <DialogDescription>
            Assign a tasker to this project and set their fee.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="assignee">Assignee</Label>
            <Select
              value={assignee.userId}
              onValueChange={(value) => setAssignee({ ...assignee, userId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select assignee" />
              </SelectTrigger>
              <SelectContent>
                {taskers.length > 0 ? (
                  taskers.map((tasker) => (
                    <SelectItem key={tasker.id} value={tasker.id}>
                      {tasker.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No taskers available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assigneeFee">Assignee Fee ({getCurrencySymbol(currency)})</Label>
            <Input
              id="assigneeFee"
              type="number"
              step="0.01"
              min="0"
              value={assignee.assigneeFee || ''}
              onChange={(e) => setAssignee({ ...assignee, assigneeFee: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Assignee'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectAssigneeForm;
