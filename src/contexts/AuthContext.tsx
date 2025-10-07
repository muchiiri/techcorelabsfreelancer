import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { userService } from '@/services/database';

export type UserRole = 'superadmin' | 'admin' | 'user' | 'tasker';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[]; // Changed from single role to array of roles
  isActive: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  addUser: (userData: Omit<User, 'id' | 'createdAt'>) => Promise<User>;
  updateUser: (userId: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  toggleUserStatus: (userId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for development
const mockUsers: User[] = [
  {
    id: '1',
    email: 'superadmin@techcore.com',
    name: 'Super Admin',
    roles: ['superadmin'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    email: 'admin@techcore.com',
    name: 'Admin User',
    roles: ['admin'],
    isActive: true,
    createdAt: '2024-01-02T00:00:00Z'
  },
  {
    id: '3',
    email: 'user@techcore.com',
    name: 'Regular User',
    roles: ['user'],
    isActive: true,
    createdAt: '2024-01-03T00:00:00Z'
  },
  {
    id: '4',
    email: 'tasker@techcore.com',
    name: 'Freelance Tasker',
    roles: ['tasker'],
    isActive: true,
    createdAt: '2024-01-04T00:00:00Z'
  },
  {
    id: '5',
    email: 'admintasker@techcore.com',
    name: 'Admin Tasker',
    roles: ['admin', 'tasker'],
    isActive: true,
    createdAt: '2024-01-05T00:00:00Z'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize authentication state and load users
    const initializeAuth = async () => {
      try {
        // First, check for stored user session
        const storedUser = localStorage.getItem('crm_user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        }

        // Then load users from database
        const dbUsers = await userService.getAll();
        if (dbUsers.length > 0) {
          // Convert database users to context format
          const contextUsers = dbUsers.map(dbUser => ({
            id: dbUser.id,
            name: dbUser.name,
            email: dbUser.email,
            roles: Array.isArray(dbUser.roles) ? dbUser.roles as UserRole[] : [dbUser.role as UserRole], // Support both old and new format
            isActive: dbUser.is_active,
            createdAt: dbUser.created_at
          }));
          setUsers(contextUsers);
          
          // Validate stored user against database users
          if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            const dbUser = contextUsers.find(u => u.id === parsedUser.id && u.isActive);
            if (!dbUser) {
              // Stored user is no longer valid, clear session
              setUser(null);
              localStorage.removeItem('crm_user');
            }
          }
        } else {
          // Fallback to mock users if database is empty
          setUsers(mockUsers);
          
          // Validate stored user against mock users
          if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            const mockUser = mockUsers.find(u => u.id === parsedUser.id && u.isActive);
            if (!mockUser) {
              // Stored user is no longer valid, clear session
              setUser(null);
              localStorage.removeItem('crm_user');
            }
          }
        }
      } catch (error) {
        console.error('Failed to initialize authentication:', error);
        // Fallback to mock users on error
        setUsers(mockUsers);
        
        // Still check for stored user even if database fails
        const storedUser = localStorage.getItem('crm_user');
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            const mockUser = mockUsers.find(u => u.id === parsedUser.id && u.isActive);
            if (mockUser) {
              setUser(parsedUser);
            } else {
              localStorage.removeItem('crm_user');
            }
          } catch (parseError) {
            console.error('Failed to parse stored user:', parseError);
            localStorage.removeItem('crm_user');
          }
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication - in real app, this would call an API
    const foundUser = users.find(u => u.email === email && u.isActive);
    
    if (foundUser && password === 'admin123') { // Mock password
      setUser(foundUser);
      localStorage.setItem('crm_user', JSON.stringify(foundUser));
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('crm_user');
  };

  const addUser = async (userData: Omit<User, 'id' | 'createdAt'>) => {
    try {
      // Create user in database
      const dbUser = await userService.create({
        name: userData.name,
        email: userData.email,
        roles: userData.roles, // Use roles array
        is_active: userData.isActive
      });
      
      // Add to local state
      const newUser: User = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        roles: Array.isArray(dbUser.roles) ? dbUser.roles as UserRole[] : [dbUser.role as UserRole], // Support both old and new format
        isActive: dbUser.is_active,
        createdAt: dbUser.created_at
      };
      setUsers(prev => [...prev, newUser]);
      return newUser;
    } catch (error) {
      console.error('Failed to create user:', error);
      throw error;
    }
  };

  const updateUser = async (userId: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>) => {
    try {
      // Update user in database
      const dbUser = await userService.update(userId, {
        name: updates.name,
        email: updates.email,
        roles: updates.roles, // Use roles array
        is_active: updates.isActive
      });
      
      // Update local state
      setUsers(prev => prev.map(user => 
        user.id === userId ? {
          ...user,
          name: dbUser.name,
          email: dbUser.email,
          roles: Array.isArray(dbUser.roles) ? dbUser.roles as UserRole[] : [dbUser.role as UserRole], // Support both old and new format
          isActive: dbUser.is_active
        } : user
      ));
    } catch (error) {
      console.error('Failed to update user:', error);
      throw error;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      // Delete user from database
      await userService.delete(userId);
      
      // Remove from local state
      setUsers(prev => prev.filter(user => user.id !== userId));
    } catch (error) {
      console.error('Failed to delete user:', error);
      throw error;
    }
  };

  const toggleUserStatus = async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (!user) return;
      
      // Update user status in database
      const dbUser = await userService.update(userId, {
        is_active: !user.isActive
      });
      
      // Update local state
      setUsers(prev => prev.map(u => 
        u.id === userId ? { ...u, isActive: dbUser.is_active } : u
      ));
    } catch (error) {
      console.error('Failed to toggle user status:', error);
      throw error;
    }
  };

  // Show loading state while initializing authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{
      user,
      users,
      isAuthenticated: !!user,
      login,
      logout,
      addUser,
      updateUser,
      deleteUser,
      toggleUserStatus
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};