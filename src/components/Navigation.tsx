import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  Home,
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  CreditCard,
  ClipboardList,
  UserCheck,
  Settings,
  UserCircle,
  LogOut,
  Wallet,
  Receipt,
} from 'lucide-react';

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
        className={`min-[780px]:hidden absolute top-16 left-0 right-0 bg-background/95 backdrop-blur-lg border-b border-border/50 transform transition-all duration-300 ease-in-out max-h-[calc(100vh-4rem)] overflow-y-auto ${
          isMenuOpen 
            ? 'opacity-100 translate-y-0 pointer-events-auto' 
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="container mx-auto px-6 py-4 space-y-1">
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
          ) : user?.roles?.includes('tasker') ? (
            // Tasker navigation
            <>
              <div className="px-4 py-3 text-sm text-foreground/60 border-b border-border/50">
                Welcome, {user?.name}
              </div>
              
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <Home className="h-5 w-5" />
                Main Site
              </Link>
              
              <Link
                to="/tasker/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <LayoutDashboard className="h-5 w-5" />
                My Dashboard
              </Link>
              
              <Link
                to="/tasker/projects"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <FolderKanban className="h-5 w-5" />
                My Projects
              </Link>
              
              <Link
                to="/tasker/assignments"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <ClipboardList className="h-5 w-5" />
                My Assignments
              </Link>
              
              <Link
                to="/tasker/payments"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <Wallet className="h-5 w-5" />
                My Payments
              </Link>
              
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <UserCircle className="h-5 w-5" />
                My Profile
              </Link>
              
              <div className="border-t border-border/50 mt-2 pt-2">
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
              </div>
            </>
          ) : (
            // Admin/User CRM navigation
            <>
              <div className="px-4 py-3 text-sm text-foreground/60 border-b border-border/50">
                Welcome, {user?.name}
              </div>
              
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <Home className="h-5 w-5" />
                Main Site
              </Link>
              
              {(user?.roles?.includes('superadmin') || user?.roles?.includes('admin')) && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
                >
                  <LayoutDashboard className="h-5 w-5" />
                  Dashboard
                </Link>
              )}
              
              {user?.roles?.includes('superadmin') && (
                <Link
                  to="/admin/users"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
                >
                  <Users className="h-5 w-5" />
                  User Management
                </Link>
              )}
              
              <Link
                to="/admin/clients"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <Building2 className="h-5 w-5" />
                Clients
              </Link>
              
              <Link
                to="/admin/projects"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <FolderKanban className="h-5 w-5" />
                Projects
              </Link>
              
              {(user?.roles?.includes('superadmin') || user?.roles?.includes('admin')) && (
                <>
                  <Link
                    to="/admin/payments"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
                  >
                    <CreditCard className="h-5 w-5" />
                    Payments
                  </Link>
                  
                  <Link
                    to="/admin/assignee-invoices"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
                  >
                    <ClipboardList className="h-5 w-5" />
                    Assignments
                  </Link>
                  
                  <Link
                    to="/admin/assignees"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
                  >
                    <UserCheck className="h-5 w-5" />
                    Assignees
                  </Link>
                </>
              )}
              
              <Link
                to="/admin/settings"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <Settings className="h-5 w-5" />
                Settings
              </Link>
              
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 w-full text-left text-foreground/80 hover:text-foreground hover:bg-muted/50 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-2"
              >
                <UserCircle className="h-5 w-5" />
                My Profile
              </Link>
              
              <div className="border-t border-border/50 mt-2 pt-2">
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
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export { Navigation };