import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/utils/currency';
import { DollarSign } from 'lucide-react';

interface ProjectFinancialsSectionProps {
  budget: number;
  totalAssigneeFees: number;
  profit: number;
  clientPaymentStatus: 'unpaid' | 'partial' | 'paid';
  assigneePaymentStatus: 'unpaid' | 'partial' | 'paid';
  currency: string;
}

const ProjectFinancialsSection: React.FC<ProjectFinancialsSectionProps> = ({
  budget,
  totalAssigneeFees = 0,
  profit = 0,
  clientPaymentStatus = 'unpaid',
  assigneePaymentStatus = 'unpaid',
  currency = 'USD'
}) => {
  // Calculate profit if not provided
  const calculatedProfit = profit || (budget - totalAssigneeFees);
  
  return (
    <div className="border rounded-md p-4 space-y-3">
      <h3 className="text-sm font-medium flex items-center gap-2">
        <DollarSign className="h-4 w-4" />
        Project Financials
      </h3>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label className="text-xs text-muted-foreground">Budget</Label>
          <p className="text-sm font-medium">
            {formatCurrency(budget, currency)}
          </p>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Assignee Fees</Label>
          <p className="text-sm font-medium">
            {formatCurrency(totalAssigneeFees, currency)}
          </p>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Profit</Label>
          <p className="text-sm font-medium text-green-600">
            {formatCurrency(calculatedProfit, currency)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs text-muted-foreground">Client Payment</Label>
          <Badge variant="outline" className={`
            ${clientPaymentStatus === 'paid' ? 'bg-green-100 text-green-800' : ''}
            ${clientPaymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' : ''}
            ${clientPaymentStatus === 'unpaid' ? 'bg-red-100 text-red-800' : ''}
          `}>
            {clientPaymentStatus}
          </Badge>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Assignee Payment</Label>
          <Badge variant="outline" className={`
            ${assigneePaymentStatus === 'paid' ? 'bg-green-100 text-green-800' : ''}
            ${assigneePaymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' : ''}
            ${assigneePaymentStatus === 'unpaid' ? 'bg-red-100 text-red-800' : ''}
          `}>
            {assigneePaymentStatus}
          </Badge>
        </div>
      </div>
    </div>
  );
};

export default ProjectFinancialsSection;
