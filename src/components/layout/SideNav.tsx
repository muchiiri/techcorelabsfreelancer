import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Users,
  Building,
  FolderKanban,
  FileText,
  Receipt,
  Settings,
  LogOut,
  Mail,
  Phone,
  FileInvoice,
  Wallet,
  UserCog
} from 'lucide-react';

interface SideNavProps {
  className?: string;
}

export function SideNav({ className }: SideNavProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  
  // Check if user has specific role
  const hasRole = (role: string) => {
    return user?.roles?.includes(role);
  };
  
  // Check if user has any of the specified roles
  const hasAnyRole = (roles: string[]) => {
    return roles.some(role => hasRole(role));
  };
  
  const isAdmin = hasAnyRole(['admin', 'superadmin']);
  const isTasker = hasRole('tasker');

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className={cn("pb-12", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            TechCore Labs
          </h2>
          <div className="space-y-1">
            <Link href="/dashboard" passHref>
              <Button
                variant={router.pathname === '/dashboard' ? 'secondary' : 'ghost'}
                className="w-full justify-start"
              >
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            
            {/* Admin Navigation */}
            {isAdmin && (
              <>
                <Link href="/admin/users" passHref>
                  <Button
                    variant={router.pathname === '/admin/users' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Users
                  </Button>
                </Link>
                
                <Link href="/admin/clients" passHref>
                  <Button
                    variant={router.pathname === '/admin/clients' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Building className="mr-2 h-4 w-4" />
                    Clients
                  </Button>
                </Link>
                
                <Link href="/admin/projects" passHref>
                  <Button
                    variant={router.pathname === '/admin/projects' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <FolderKanban className="mr-2 h-4 w-4" />
                    Projects
                  </Button>
                </Link>
                
                <Link href="/admin/quotes" passHref>
                  <Button
                    variant={router.pathname === '/admin/quotes' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Quotes
                  </Button>
                </Link>
                
                <Link href="/admin/invoices" passHref>
                  <Button
                    variant={router.pathname === '/admin/invoices' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <FileInvoice className="mr-2 h-4 w-4" />
                    Invoices
                  </Button>
                </Link>
                
                <Link href="/admin/receipts" passHref>
                  <Button
                    variant={router.pathname === '/admin/receipts' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Receipt className="mr-2 h-4 w-4" />
                    Receipts
                  </Button>
                </Link>
                
                <Link href="/admin/assignee-invoices" passHref>
                  <Button
                    variant={router.pathname === '/admin/assignee-invoices' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Wallet className="mr-2 h-4 w-4" />
                    Assignee Invoices
                  </Button>
                </Link>
                
                <Link href="/admin/messages" passHref>
                  <Button
                    variant={router.pathname === '/admin/messages' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Messages
                  </Button>
                </Link>
                
                <Link href="/admin/calls" passHref>
                  <Button
                    variant={router.pathname === '/admin/calls' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Calls
                  </Button>
                </Link>
              </>
            )}
            
            {/* Tasker Navigation */}
            {isTasker && (
              <>
                <Link href="/tasker/dashboard" passHref>
                  <Button
                    variant={router.pathname === '/tasker/dashboard' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <FolderKanban className="mr-2 h-4 w-4" />
                    My Projects
                  </Button>
                </Link>
                
                <Link href="/tasker/invoices" passHref>
                  <Button
                    variant={router.pathname === '/tasker/invoices' ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                  >
                    <FileInvoice className="mr-2 h-4 w-4" />
                    My Invoices
                  </Button>
                </Link>
              </>
            )}
            
            {/* Settings (Admin only) */}
            {isAdmin && (
              <Link href="/admin/settings" passHref>
                <Button
                  variant={router.pathname === '/admin/settings' ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Button>
              </Link>
            )}
            
            {/* User Profile (All users) */}
            <Link href="/profile" passHref>
              <Button
                variant={router.pathname === '/profile' ? 'secondary' : 'ghost'}
                className="w-full justify-start"
              >
                <UserCog className="mr-2 h-4 w-4" />
                My Profile
              </Button>
            </Link>
            
            {/* Logout Button */}
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SideNav;
