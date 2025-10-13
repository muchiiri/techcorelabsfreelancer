import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { createUserWithAuth } from '@/services/userAuthService';
import { copyToClipboard } from '@/utils/passwordGenerator';
import type { UserRole } from '@/contexts/AuthContext';
import { 
  Plus, 
  Copy, 
  CheckCircle, 
  Mail, 
  Lock, 
  Link as LinkIcon,
  AlertCircle,
  Shield,
  User as UserIcon,
  Crown
} from 'lucide-react';

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUserCreated: () => void;
}

const CreateUserDialog: React.FC<CreateUserDialogProps> = ({
  open,
  onOpenChange,
  onUserCreated
}) => {
  const [step, setStep] = useState<'form' | 'credentials'>('form');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    roles: ['user'] as UserRole[]
  });
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    magicLink: ''
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const roleOptions: { value: UserRole; label: string; icon: any; description: string }[] = [
    { 
      value: 'superadmin', 
      label: 'Super Admin', 
      icon: Crown,
      description: 'Full system access and user management'
    },
    { 
      value: 'admin', 
      label: 'Admin', 
      icon: Shield,
      description: 'Manage projects, clients, and content'
    },
    { 
      value: 'user', 
      label: 'User', 
      icon: UserIcon,
      description: 'Standard user access'
    },
    { 
      value: 'tasker', 
      label: 'Tasker', 
      icon: UserIcon,
      description: 'Freelancer/contractor access'
    }
  ];

  const handleRoleToggle = (role: UserRole) => {
    setFormData(prev => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter(r => r !== role)
        : [...prev.roles, role]
    }));
  };

  const handleCreateUser = async () => {
    if (!formData.name || !formData.email) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (formData.roles.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please select at least one role",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const result = await createUserWithAuth(formData);

      if (!result.success || !result.user) {
        toast({
          title: "Error",
          description: result.error || "Failed to create user",
          variant: "destructive",
        });
        return;
      }

      // Show credentials
      setCredentials({
        email: result.user.email,
        password: result.user.temporaryPassword,
        magicLink: result.user.magicLink
      });
      setStep('credentials');
      
      toast({
        title: "User Created",
        description: `${formData.name} has been successfully created`,
      });

      onUserCreated();
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (text: string, field: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedField(field);
      toast({
        title: "Copied!",
        description: `${field} copied to clipboard`,
      });
      setTimeout(() => setCopiedField(null), 2000);
    } else {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    setStep('form');
    setFormData({ name: '', email: '', roles: ['user'] });
    setCredentials({ email: '', password: '', magicLink: '' });
    setCopiedField(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {step === 'form' ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New User
              </DialogTitle>
              <DialogDescription>
                Create a new user account. A temporary password will be generated for first-time login.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="space-y-3">
                <Label>
                  User Roles <span className="text-red-500">*</span>
                </Label>
                <div className="space-y-2">
                  {roleOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <div
                        key={option.value}
                        className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-accent cursor-pointer"
                        onClick={() => handleRoleToggle(option.value)}
                      >
                        <Checkbox
                          id={option.value}
                          checked={formData.roles.includes(option.value)}
                          onCheckedChange={() => handleRoleToggle(option.value)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <label
                              htmlFor={option.value}
                              className="text-sm font-medium leading-none cursor-pointer"
                            >
                              {option.label}
                            </label>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {option.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertTitle className="text-blue-800">Important</AlertTitle>
                <AlertDescription className="text-blue-800 text-sm">
                  <ul className="list-disc list-inside space-y-1 mt-2">
                    <li>A temporary password will be automatically generated</li>
                    <li>A magic link will be created for easy first-time login</li>
                    <li>User will be prompted to change password on first login</li>
                    <li>You can share credentials via email or secure channel</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleCreateUser} disabled={isLoading}>
                {isLoading ? 'Creating User...' : 'Create User'}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                User Created Successfully
              </DialogTitle>
              <DialogDescription>
                Share these credentials with the new user. They will be required to change their password on first login.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertTitle className="text-green-800">Account Created</AlertTitle>
                <AlertDescription className="text-green-800 text-sm">
                  The user account has been created successfully. Please save or share these credentials securely.
                </AlertDescription>
              </Alert>

              {/* Email */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Address
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={credentials.email}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(credentials.email, 'Email')}
                  >
                    {copiedField === 'Email' ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Temporary Password */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Temporary Password
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={credentials.password}
                    readOnly
                    className="font-mono text-sm bg-yellow-50 border-yellow-200"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(credentials.password, 'Password')}
                  >
                    {copiedField === 'Password' ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  User must change this password on first login
                </p>
              </div>

              {/* Magic Link */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  Magic Login Link
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={credentials.magicLink}
                    readOnly
                    className="font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(credentials.magicLink, 'Magic Link')}
                  >
                    {copiedField === 'Magic Link' ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Send this link to the user for one-click login and password setup
                </p>
              </div>

              <Alert className="border-amber-200 bg-amber-50">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertTitle className="text-amber-800">Security Notice</AlertTitle>
                <AlertDescription className="text-amber-800 text-sm">
                  <ul className="list-disc list-inside space-y-1 mt-2">
                    <li>Save these credentials immediately - they won't be shown again</li>
                    <li>Share credentials through a secure channel</li>
                    <li>The magic link provides direct access to password reset</li>
                    <li>User will be forced to change password on first login</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter>
              <Button onClick={handleClose} className="w-full">
                Close & Continue
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateUserDialog;
