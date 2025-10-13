import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { clientService, projectService, taskService, quoteService, invoiceService, receiptService } from '@/services/database';
import type { Client, Project, Task, TaskStatus, ClientLabel, ClientStatus, ProjectStatus, Currency } from '@/types';
import { generateUniqueProjectCode } from '@/utils/projectCode';

// Mapping functions between database and frontend types
const mapDbProjectStatusToFrontend = (dbStatus: string): ProjectStatus => {
  switch (dbStatus) {
    case 'active': return 'in-progress';
    case 'completed': return 'completed';
    case 'on_hold': return 'on-hold';
    case 'cancelled': return 'on-hold'; // Map cancelled to on-hold for frontend
    default: return 'not-started';
  }
};

const mapProjectStatusToDb = (status: string): string => {
  const statusMap: Record<string, string> = {
    'not-started': 'active',
    'in-progress': 'active',
    'completed': 'completed',
    'on-hold': 'on_hold',
    'cancelled': 'cancelled'
  };
  return statusMap[status] || 'active';
};

// Helper function to validate UUID format
const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

const mapFrontendProjectStatusToDb = (frontendStatus: ProjectStatus): 'active' | 'completed' | 'on_hold' | 'cancelled' => {
  switch (frontendStatus) {
    case 'in-progress': return 'active';
    case 'completed': return 'completed';
    case 'on-hold': return 'on_hold';
    case 'not-started': return 'active'; // Map not-started to active for database
    default: return 'active';
  }
};

// Database to frontend mapping functions
const mapClientFromDb = (dbClient: any): Client => {
  return {
    id: dbClient.id,
    name: dbClient.name,
    email: dbClient.email,
    phone: dbClient.phone || '',
    company: dbClient.company || '',
    address: dbClient.address || '',
    city: dbClient.city || '',
    state: dbClient.state || '',
    zipCode: dbClient.zip_code || '',
    country: dbClient.country || '',
    label: (dbClient.label as ClientLabel) || 'prospect',
    status: (dbClient.status as ClientStatus) || 'new',
    notes: dbClient.notes || '',
    createdAt: dbClient.created_at,
    updatedAt: dbClient.updated_at
  };
};

const mapProjectFromDb = (dbProject: any): Project => {
  return {
    id: dbProject.id,
    projectCode: dbProject.project_code || '#A0000',
    name: dbProject.name,
    description: dbProject.description || '',
    clientId: dbProject.client_id,
    status: mapDbProjectStatusToFrontend(dbProject.status),
    startDate: dbProject.start_date,
    endDate: dbProject.end_date,
    budget: dbProject.budget || 0,
    currency: (dbProject.currency || 'USD') as Currency,
    progress: dbProject.progress || 0,
    tasks: [], // Tasks are handled separately in the frontend
    assignees: [],
    totalAssigneeFees: 0,
    profit: 0,
    clientPaymentStatus: 'unpaid',
    assigneePaymentStatus: 'unpaid',
    createdAt: dbProject.created_at,
    updatedAt: dbProject.updated_at
  };
};

interface CRMContextType {
  // Clients
  clients: Client[];
  addClient: (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Client>;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  getClient: (id: string) => Client | undefined;
  
  // Projects
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'progress' | 'tasks'>) => Promise<Project>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
  getProjectsByClient: (clientId: string) => Project[];
  
  // Tasks
  addTask: (projectId: string, task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'projectId'>) => Promise<void>;
  updateTask: (projectId: string, taskId: string, task: Partial<Task>) => Promise<void>;
  deleteTask: (projectId: string, taskId: string) => Promise<void>;
  toggleTaskStatus: (projectId: string, taskId: string) => Promise<void>;
  calculateProjectProgress: (projectId: string) => number;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

// Mock data
const initialClients: Client[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@acmecorp.com',
    phone: '+1 (555) 123-4567',
    company: 'Acme Corporation',
    address: '123 Business Ave',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    country: 'USA',
    label: 'active',
    status: 'closed-won',
    notes: 'Key client for enterprise solutions',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@techstart.io',
    phone: '+1 (555) 987-6543',
    company: 'TechStart Inc',
    address: '456 Innovation Blvd',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
    country: 'USA',
    label: 'lead',
    status: 'proposal',
    notes: 'Interested in custom software development',
    createdAt: '2024-02-01T14:30:00Z',
    updatedAt: '2024-02-01T14:30:00Z'
  },
  {
    id: '3',
    name: 'Michael Brown',
    email: 'michael.brown@digitalsol.com',
    phone: '+1 (555) 456-7890',
    company: 'Digital Solutions Ltd',
    address: '789 Tech Park',
    city: 'Austin',
    state: 'TX',
    zipCode: '73301',
    country: 'USA',
    label: 'vip',
    status: 'negotiation',
    notes: 'Long-term partner, premium support required',
    createdAt: '2024-01-20T09:15:00Z',
    updatedAt: '2024-01-20T09:15:00Z'
  }
];

const initialProjects: Project[] = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Complete redesign of corporate website with modern UI/UX',
    clientId: '1',
    status: 'in-progress',
    startDate: '2024-01-15',
    endDate: '2024-03-15',
    budget: 25000,
    currency: 'USD',
    progress: 65,
    tasks: [
      {
        id: '1',
        projectId: '1',
        title: 'UI/UX Design',
        description: 'Create wireframes and mockups',
        status: 'done',
        priority: 'high',
        assigneeId: '1',
        dueDate: '2024-02-01',
        completedAt: '2024-01-28T16:00:00Z',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-28T16:00:00Z'
      },
      {
        id: '2',
        projectId: '1',
        title: 'Frontend Development',
        description: 'Implement responsive design',
        status: 'todo',
        priority: 'high',
        assigneeId: '2',
        dueDate: '2024-02-15',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z'
      },
      {
        id: '3',
        projectId: '1',
        title: 'Backend Integration',
        description: 'Connect with existing systems',
        status: 'todo',
        priority: 'medium',
        assigneeId: '1',
        dueDate: '2024-02-28',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z'
      }
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-28T16:00:00Z'
  },
  {
    id: '2',
    name: 'Mobile App Development',
    description: 'Native mobile app for iOS and Android',
    clientId: '2',
    status: 'not-started',
    startDate: '2024-03-01',
    endDate: '2024-06-01',
    budget: 50000,
    currency: 'USD',
    progress: 0,
    tasks: [],
    createdAt: '2024-02-01T14:30:00Z',
    updatedAt: '2024-02-01T14:30:00Z'
  }
];

export const CRMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const addClient = async (clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // Create client in database
      const dbClient = await clientService.create({
        name: clientData.name,
        email: clientData.email,
        phone: clientData.phone || null,
        company: clientData.company || null,
        address: clientData.address || null,
        city: clientData.city || null,
        state: clientData.state || null,
        zip_code: clientData.zipCode || null,
        country: clientData.country || null,
        label: clientData.label || 'prospect',
        status: clientData.status || 'new',
        notes: clientData.notes || null
      });
      
      // Add to local state
      const newClient: Client = {
        ...clientData,
        id: dbClient.id,
        createdAt: dbClient.created_at,
        updatedAt: dbClient.updated_at
      };
      setClients(prev => [...prev, newClient]);
      return newClient;
    } catch (error) {
      console.error('Failed to create client:', error);
      throw error;
    }
  };

  const updateClient = async (id: string, clientData: Partial<Client>) => {
    try {
      // Update client in database
      const dbClient = await clientService.update(id, {
        name: clientData.name,
        email: clientData.email,
        phone: clientData.phone || null,
        company: clientData.company || null,
        address: clientData.address || null,
        city: clientData.city || null,
        state: clientData.state || null,
        zip_code: clientData.zipCode || null,
        country: clientData.country || null,
        label: clientData.label,
        status: clientData.status,
        notes: clientData.notes || null
      });
      
      // Update local state
      setClients(prev => prev.map(client => 
        client.id === id 
          ? { ...client, ...clientData, updatedAt: dbClient.updated_at }
          : client
      ));
    } catch (error) {
      console.error('Failed to update client:', error);
      throw error;
    }
  };

  const deleteClient = async (id: string) => {
    try {
      // Delete client from database
      await clientService.delete(id);
      
      // Update local state
      setClients(prev => prev.filter(client => client.id !== id));
      // Also delete related projects
      setProjects(prev => prev.filter(project => project.clientId !== id));
    } catch (error) {
      console.error('Failed to delete client:', error);
      throw error;
    }
  };

  const getClient = (id: string) => {
    return clients.find(client => client.id === id);
  };

  const calculateProjectProgress = (projectId: string): number => {
    const project = projects.find(p => p.id === projectId);
    if (!project || project.tasks.length === 0) return 0;
    
    const completedTasks = project.tasks.filter(task => task.status === 'done').length;
    return Math.round((completedTasks / project.tasks.length) * 100);
  };

  const addProject = async (projectData: Omit<Project, 'id' | 'projectCode' | 'createdAt' | 'updatedAt' | 'progress' | 'tasks'>) => {
    try {
      // Generate unique project code
      const existingCodes = projects.map(p => p.projectCode);
      const projectCode = generateUniqueProjectCode(existingCodes);
      
      // Create project in database
      const dbProject = await projectService.create({
        name: projectData.name,
        description: projectData.description || null,
        client_id: projectData.clientId,
        status: mapProjectStatusToDb(projectData.status),
        start_date: projectData.startDate,
        end_date: projectData.endDate || null,
        budget: projectData.budget,
        currency: projectData.currency,
        project_code: projectCode
      });
      
      // Add to local state
      const newProject: Project = {
        ...projectData,
        id: dbProject.id,
        projectCode: projectCode,
        progress: 0,
        tasks: [],
        createdAt: dbProject.created_at,
        updatedAt: dbProject.updated_at
      };
      setProjects(prev => [...prev, newProject]);
      return newProject;
    } catch (error) {
      console.error('Failed to create project:', error);
      throw error;
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
      // Validate UUID format
      if (!isValidUUID(id)) {
        throw new Error(`Invalid UUID format: ${id}`);
      }

      // Update project in database
      const dbProject = await projectService.update(id, {
        name: updates.name,
        description: updates.description,
        client_id: updates.clientId,
        status: mapProjectStatusToDb(updates.status),
        start_date: updates.startDate,
        end_date: updates.endDate,
        budget: updates.budget,
        currency: updates.currency,
        client_payment_status: updates.clientPaymentStatus,
        assignee_payment_status: updates.assigneePaymentStatus,
        total_assignee_fees: updates.totalAssigneeFees,
        profit: updates.profit
      });
      
      // Update local state
      setProjects(prev => prev.map(project => 
        project.id === id ? { ...project, ...updates, clientPaymentStatus: updates.clientPaymentStatus, assigneePaymentStatus: updates.assigneePaymentStatus, totalAssigneeFees: updates.totalAssigneeFees, profit: updates.profit } : project
      ));
      
      return dbProject;
    } catch (error) {
      console.error('Failed to update project:', error);
      throw error;
    }
  };

  const deleteProject = async (id: string) => {
    try {
      // Validate UUID format
      if (!isValidUUID(id)) {
        throw new Error(`Invalid UUID format: ${id}`);
      }

      // Delete project from database
      await projectService.delete(id);
      
      // Update local state
      setProjects(prev => prev.filter(project => project.id !== id));
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  };

  const getProject = (id: string) => {
    return projects.find(project => project.id === id);
  };

  const getProjectsByClient = (clientId: string) => {
    return projects.filter(project => project.clientId === clientId);
  };

  const addTask = async (projectId: string, taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'projectId'>) => {
    try {
      // Create task in database
      const newTask = await taskService.create({
        ...taskData,
        projectId
      });

      // Update local state
      setProjects(prev => prev.map(project => {
        if (project.id === projectId) {
          const updatedTasks = [...project.tasks, newTask];
          const newProgress = updatedTasks.length > 0 
            ? Math.round((updatedTasks.filter(t => t.status === 'done').length / updatedTasks.length) * 100)
            : 0;
          
          return {
            ...project,
            tasks: updatedTasks,
            progress: newProgress,
            updatedAt: new Date().toISOString()
          };
        }
        return project;
      }));
    } catch (error) {
      console.error('Failed to add task:', error);
      throw error;
    }
  };

  const updateTask = async (projectId: string, taskId: string, taskData: Partial<Task>) => {
    try {
      // Update task in database
      const updatedTask = await taskService.update(taskId, taskData);

      // Update local state
      setProjects(prev => prev.map(project => {
        if (project.id === projectId) {
          const updatedTasks = project.tasks.map(task =>
            task.id === taskId ? updatedTask : task
          );
          const newProgress = updatedTasks.length > 0 
            ? Math.round((updatedTasks.filter(t => t.status === 'done').length / updatedTasks.length) * 100)
            : 0;

          return {
            ...project,
            tasks: updatedTasks,
            progress: newProgress,
            updatedAt: new Date().toISOString()
          };
        }
        return project;
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
      throw error;
    }
  };

  const deleteTask = async (projectId: string, taskId: string) => {
    try {
      // Delete task from database
      await taskService.delete(taskId);

      // Update local state
      setProjects(prev => prev.map(project => {
        if (project.id === projectId) {
          const updatedTasks = project.tasks.filter(task => task.id !== taskId);
          const newProgress = updatedTasks.length > 0 
            ? Math.round((updatedTasks.filter(t => t.status === 'done').length / updatedTasks.length) * 100)
            : 0;

          return {
            ...project,
            tasks: updatedTasks,
            progress: newProgress,
            updatedAt: new Date().toISOString()
          };
        }
        return project;
      }));
    } catch (error) {
      console.error('Failed to delete task:', error);
      throw error;
    }
  };

  const toggleTaskStatus = async (projectId: string, taskId: string) => {
    try {
      // Toggle task status in database
      const updatedTask = await taskService.toggleStatus(taskId);

      // Update local state
      setProjects(prev => prev.map(project => {
        if (project.id === projectId) {
          const updatedTasks = project.tasks.map(task => 
            task.id === taskId ? updatedTask : task
          );

          const newProgress = updatedTasks.length > 0 
            ? Math.round((updatedTasks.filter(t => t.status === 'done').length / updatedTasks.length) * 100)
            : 0;

          return {
            ...project,
            tasks: updatedTasks,
            progress: newProgress,
            updatedAt: new Date().toISOString()
          };
        }
        return project;
      }));
    } catch (error) {
      console.error('Failed to toggle task status:', error);
      throw error;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch from database
        const dbClients = await clientService.getAll();
        const mappedClients = dbClients.map(mapClientFromDb);
        setClients(mappedClients);
        
        const dbProjects = await projectService.getAll();
        const mappedProjects = await Promise.all(
          dbProjects.map(async (dbProject) => {
            try {
              // Load tasks for each project
              const projectTasks = await taskService.getByProjectId(dbProject.id);
              return {
                ...mapProjectFromDb(dbProject),
                tasks: projectTasks
              };
            } catch (taskError) {
              console.error(`Failed to load tasks for project ${dbProject.id}:`, taskError);
              // Return project without tasks if task loading fails
              return mapProjectFromDb(dbProject);
            }
          })
        );
        setProjects(mappedProjects);
      } catch (error) {
        console.error('Failed to load CRM data:', error);
        // Fallback to initial data if database fails
        setClients(initialClients);
        setProjects(initialProjects);
      }
    };
    
    loadData();
  }, []);

  return (
    <CRMContext.Provider value={{
      clients,
      addClient,
      updateClient,
      deleteClient,
      getClient,
      projects,
      addProject,
      updateProject,
      deleteProject,
      getProject,
      getProjectsByClient,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskStatus,
      calculateProjectProgress
    }}>
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (context === undefined) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
};