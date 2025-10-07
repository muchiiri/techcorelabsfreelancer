import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  FileText,
  Receipt,
  CreditCard,
  MessageSquare,
  Phone,
  MessageCircle,
  Shield,
  Settings,
  LogOut,
  Building,
  ExternalLink,
  Wallet,
  UserCog,
} from 'lucide-react';

const menuItems = [
  {
    title: 'Main Site',
    url: '/',
    icon: ExternalLink,
    roles: ['superadmin', 'admin', 'user'],
    external: true
  },
  {
    title: 'Dashboard',
    url: '/admin',
    icon: LayoutDashboard,
    roles: ['superadmin', 'admin', 'user', 'tasker']
  },
  {
    title: 'User Management',
    url: '/admin/users',
    icon: Users,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Clients',
    url: '/admin/clients',
    icon: Building2,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Projects',
    url: '/admin/projects',
    icon: FolderKanban,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Quotes',
    url: '/admin/quotes',
    icon: FileText,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Invoices',
    url: '/admin/invoices',
    icon: Receipt,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Receipts',
    url: '/admin/receipts',
    icon: CreditCard,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Payments',
    url: '/admin/payments',
    icon: Wallet,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Assignee Invoices',
    url: '/admin/assignee-invoices',
    icon: FileText,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Assignees',
    url: '/admin/assignees',
    icon: Users,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Messages',
    url: '/admin/messages',
    icon: MessageSquare,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Calls',
    url: '/admin/calls',
    icon: Phone,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'KYC',
    url: '/admin/kyc',
    icon: Shield,
    roles: ['superadmin', 'admin']
  },
  {
    title: 'Feedback',
    url: '/admin/feedback',
    icon: MessageCircle,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Settings',
    url: '/admin/settings',
    icon: Settings,
    roles: ['superadmin', 'admin', 'user', 'tasker']
  },
  // Tasker specific menu items
  {
    title: 'My Projects',
    url: '/tasker/dashboard',
    icon: FolderKanban,
    roles: ['tasker']
  },
  {
    title: 'My Invoices',
    url: '/tasker/invoices',
    icon: Receipt,
    roles: ['tasker']
  },
  {
    title: 'My Profile',
    url: '/profile',
    icon: UserCog,
    roles: ['superadmin', 'admin', 'user', 'tasker']
  }
];

const AdminSidebar = () => {
  const { user, logout } = useAuth();
  const { companySettings, getLogoUrl } = useSettings();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const logoUrl = getLogoUrl();

  if (!user) return null;

  // Check if user has any of the required roles for each menu item
  const allowedItems = menuItems.filter(item => 
    item.roles.some(role => user.roles?.includes(role))
  );

  const isActive = (path: string) => location.pathname === path;

  const getNavClassName = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/50';

  return (
    <Sidebar className={collapsed ? 'w-16' : 'w-64'} collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-4 py-3">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt={companySettings.name} 
              className="h-8 w-8 object-contain rounded"
            />
          ) : (
            <Building className="h-8 w-8 text-primary" />
          )}
          {!collapsed && (
            <div>
              <h2 className="font-bold text-lg">{companySettings.name}</h2>
              <p className="text-xs text-muted-foreground capitalize">{user.roles?.join(', ')}</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {allowedItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    {item.external ? (
                      <a href={item.url} className={getNavClassName({ isActive: false })} target="_blank" rel="noopener noreferrer">
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </a>
                    ) : (
                      <NavLink to={item.url} className={getNavClassName}>
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <div className="p-4">
          {!collapsed && (
            <div className="mb-3">
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          )}
          <Button
            variant="outline"
            size={collapsed ? 'icon' : 'sm'}
            onClick={logout}
            className="w-full"
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span>Logout</span>}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;