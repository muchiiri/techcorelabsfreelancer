import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { useCRM } from '@/contexts/CRMContext';
import { useDocuments } from '@/contexts/DocumentContext';
import { formatCurrency } from '@/utils/currency';
import { invoiceProjectService } from '@/services/database-freelancer';
import type { Project, Invoice } from '@/types';

interface AddProjectToInvoiceFormProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId?: string;
  onProjectAdded?: () => void;
}

const AddProjectToInvoiceForm: React.FC<AddProjectToInvoiceFormProps> = ({
  isOpen,
  onClose,
  invoiceId,
  onProjectAdded
}) => {
  const { projects } = useCRM();
  const { invoices } = useDocuments();
  
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(invoiceId || '');
  const [amount, setAmount] = useState<number>(0);
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  
  // Filter out projects that are already on invoices
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  
  // Load available projects (not already on invoices)
  useEffect(() => {
    const loadAvailableProjects = async () => {
      try {
        // Get all projects that are already on invoices
        const { data: invoicedProjects } = await invoiceProjectService.getAllInvoiceProjects();
        const invoicedProjectIds = new Set(invoicedProjects?.map(ip => ip.project_id) || []);
        
        // Filter out projects that are already on invoices
        const filtered = projects.filter(p => 
          !invoicedProjectIds.has(p.id) && 
          p.status === 'completed'
        );
        
        setAvailableProjects(filtered);
      } catch (error) {
        console.error('Error loading available projects:', error);
        toast({
          title: "Error",
          description: "Failed to load available projects",
          variant: "destructive",
        });
      }
    };
    
    if (isOpen) {
      loadAvailableProjects();
    }
  }, [isOpen, projects]);
  
  // When project is selected, pre-fill amount with project budget
  useEffect(() => {
    if (selectedProjectId) {
      const project = projects.find(p => p.id === selectedProjectId);
      if (project) {
        setAmount(project.budget);
        setDescription(`Project: ${project.name}`);
      }
    }
  }, [selectedProjectId, projects]);
  
  const handleAddProjectToInvoice = async () => {
    if (!selectedProjectId || !selectedInvoiceId) {
      toast({
        title: "Error",
        description: "Please select both a project and an invoice",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);
    
    try {
      await invoiceProjectService.create({
        invoice_id: selectedInvoiceId,
        project_id: selectedProjectId,
        amount: amount,
        description: description
      });
      
      toast({
        title: "Success",
        description: "Project added to invoice successfully",
      });
      
      // Reset form
      setSelectedProjectId('');
      setAmount(0);
      setDescription('');
      
      // Notify parent component
      if (onProjectAdded) {
        onProjectAdded();
      }
      
      onClose();
    } catch (error) {
      console.error('Error adding project to invoice:', error);
      toast({
        title: "Error",
        description: "Failed to add project to invoice",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Project to Invoice</DialogTitle>
          <DialogDescription>
            Select a completed project to add to an invoice.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="project">Project</Label>
            <Select
              value={selectedProjectId}
              onValueChange={setSelectedProjectId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {availableProjects.length === 0 ? (
                  <SelectItem value="none" disabled>No available projects</SelectItem>
                ) : (
                  availableProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name} ({formatCurrency(project.budget, project.currency || 'USD')})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          
          {!invoiceId && (
            <div className="grid gap-2">
              <Label htmlFor="invoice">Invoice</Label>
              <Select
                value={selectedInvoiceId}
                onValueChange={setSelectedInvoiceId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an invoice" />
                </SelectTrigger>
                <SelectContent>
                  {invoices.map((invoice) => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.invoiceId} - {formatCurrency(invoice.total, invoice.currency)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          <div className="grid gap-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={handleAddProjectToInvoice} 
            disabled={loading || !selectedProjectId || !selectedInvoiceId}
          >
            {loading ? 'Adding...' : 'Add Project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddProjectToInvoiceForm;
