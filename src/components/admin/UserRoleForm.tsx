import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import type { UserRole } from '@/contexts/AuthContext';

interface UserRoleFormProps {
  initialRoles: UserRole[];
  onSave: (roles: UserRole[]) => Promise<void>;
}

const UserRoleForm: React.FC<UserRoleFormProps> = ({ initialRoles, onSave }) => {
  const [roles, setRoles] = useState<Record<UserRole, boolean>>({
    superadmin: initialRoles.includes('superadmin'),
    admin: initialRoles.includes('admin'),
    user: initialRoles.includes('user'),
    tasker: initialRoles.includes('tasker')
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleChange = (role: UserRole, checked: boolean) => {
    setRoles(prev => ({
      ...prev,
      [role]: checked
    }));
  };

  const handleSubmit = async () => {
    // Ensure at least one role is selected
    const selectedRoles = Object.entries(roles)
      .filter(([_, isSelected]) => isSelected)
      .map(([role]) => role as UserRole);

    if (selectedRoles.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one role",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await onSave(selectedRoles);
      
      toast({
        title: "Success",
        description: "User roles updated successfully",
      });
    } catch (error) {
      console.error('Error updating user roles:', error);
      toast({
        title: "Error",
        description: "Failed to update user roles",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>User Roles</Label>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="role-superadmin" 
              checked={roles.superadmin}
              onCheckedChange={(checked) => handleRoleChange('superadmin', !!checked)}
            />
            <Label htmlFor="role-superadmin">Super Admin</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="role-admin" 
              checked={roles.admin}
              onCheckedChange={(checked) => handleRoleChange('admin', !!checked)}
            />
            <Label htmlFor="role-admin">Admin</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="role-user" 
              checked={roles.user}
              onCheckedChange={(checked) => handleRoleChange('user', !!checked)}
            />
            <Label htmlFor="role-user">User</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="role-tasker" 
              checked={roles.tasker}
              onCheckedChange={(checked) => handleRoleChange('tasker', !!checked)}
            />
            <Label htmlFor="role-tasker">Tasker</Label>
          </div>
        </div>
      </div>
      
      <Button onClick={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save Roles'}
      </Button>
    </div>
  );
};

export default UserRoleForm;
