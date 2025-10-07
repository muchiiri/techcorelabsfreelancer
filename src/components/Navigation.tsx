import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  FileText,
  Receipt,
  CreditCard,
  Settings,
  LogOut,
  MessageSquare,
  Phone,
  Shield,
  Star,
} from 'lucide-react';

// CRM menu items with role-based access
const crmMenuItems = [
  {
    title: 'Dashboard',
    url: '/admin',
    icon: LayoutDashboard,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'User Management',
    url: '/admin/users',
    icon: Users,
    roles: ['superadmin']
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
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Invoices',
    url: '/admin/invoices',
    icon: CreditCard,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Receipts',
    url: '/admin/receipts',
    icon: Receipt,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Payments',
    url: '/admin/payments',
    icon: CreditCard,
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
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Feedback',
    url: '/admin/feedback',
    icon: Star,
    roles: ['superadmin', 'admin', 'user']
  },
  {
    title: 'Settings',
    url: '/admin/settings',
    icon: Settings,
    roles: ['superadmin', 'admin', 'user']
  }
];

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  // Filter menu items based on user roles
  const allowedCrmItems = crmMenuItems.filter(item => 
    user?.roles && item.roles.some(role => user.roles.includes(role as UserRole))
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo - Always on the left */}
        <div className="flex items-center gap-3">
          <img 
            src="/logo-nobg.png" 
            alt="Techcore Labs Logo" 
            className="h-10 w-auto object-contain"
          />
          <span className="text-lg font-bold">
            <span style={{ color: '#f97316' }}>Techcore</span>
            <span style={{ color: '#4fb9bc' }}> Labs</span>
          </span>
        </div>

        {/* Desktop Navigation - Clean and minimal */}
        <div className="hidden min-[780px]:flex items-center gap-4">
          {!isAuthenticated ? (
            // Public navigation for non-authenticated users
            <>
              <button
                onClick={() => scrollToSection('hero')}
                className="text-foreground/80 hover:text-foreground transition-colors relative group"
              >
                Home
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
              </button>
              <button
                onClick={() => scrollToSection('services')}
                className="text-foreground/80 hover:text-foreground transition-colors relative group"
              >
                Services
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
              </button>
              <button
                onClick={() => scrollToSection('process')}
                className="text-foreground/80 hover:text-foreground transition-colors relative group"
              >
                About
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-foreground/80 hover:text-foreground transition-colors relative group"
              >
                Contact
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 group-hover:w-full transition-all duration-300"></span>
              </button>
              <ThemeToggle />
            </>
          ) : (
            // CRM navigation for authenticated users - Only theme toggle and user info
            <>
              <span className="text-sm text-foreground/60">
                Welcome, {user?.name}
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-2 text-foreground/80 hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-muted/50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">Logout</span>
              </button>
              <ThemeToggle />
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="min-[780px]:hidden flex items-center gap-3">
          <button
            onClick={toggleMenu}
            className="relative w-6 h-6 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            <div className="relative w-5 h-5">
              {/* Top line */}
              <span 
                className={`block absolute h-0.5 w-5 bg-foreground transform transition-all duration-300 ease-in-out ${
                  isMenuOpen ? 'rotate-45 translate-y-0' : '-translate-y-1.5'
                }`}
              />
              {/* Middle line */}
              <span 
                className={`block absolute h-0.5 w-5 bg-foreground transform transition-all duration-300 ease-in-out ${
                  isMenuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              {/* Bottom line */}
              <span 
                className={`block absolute h-0.5 w-5 bg-foreground transform transition-all duration-300 ease-in-out ${
                  isMenuOpen ? '-rotate-45 translate-y-0' : 'translate-y-1.5'
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div 
        className={`min-[780px]:hidden absolute top-16 left-0 right-0 bg-background/95 backdrop-blur-lg border-b border-border/50 transform transition-all duration-300 ease-in-out ${
          isMenuOpen 
            ? 'opacity-100 translate-y-0 pointer-events-auto' 
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="container mx-auto px-6 py-4 space-y-4">
          {!isAuthenticated ? (
            // Public navigation for non-authenticated users
            <>
              <button
                onClick={() => scrollToSection('hero')}
                className="block w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('services')}
                className="block w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                Services
              </button>
              <button
                onClick={() => scrollToSection('process')}
                className="block w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                About
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="block w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                Contact
              </button>
            </>
          ) : (
            // CRM navigation for authenticated users - Now includes ALL menu items including KYC and Feedback
            <>
              {allowedCrmItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
                  >
                    <IconComponent className="h-5 w-5" />
                    {item.title}
                  </Link>
                );
              })}
              <button
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export { Navigation };