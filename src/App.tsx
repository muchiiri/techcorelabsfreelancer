import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { CRMProvider } from "@/contexts/CRMContext";
import { DocumentProvider } from "@/contexts/DocumentContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { ContactProvider } from "@/contexts/ContactContext";
import { KYCProvider } from "@/contexts/KYCContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/admin/Login";
import ForgotPassword from "./pages/admin/ForgotPassword";
import ResetPassword from "./pages/admin/ResetPassword";
import Dashboard from "./pages/admin/Dashboard";
import DashboardTest from "./pages/admin/DashboardTest";
import DashboardSimple from "./pages/admin/DashboardSimple";
import UserManagement from "./pages/admin/UserManagementNew";
import ClientManagement from "./pages/admin/ClientManagement";
import ProjectManagement from "./pages/admin/ProjectManagement";
import QuoteManagement from "./pages/admin/QuoteManagement";
import InvoiceManagement from "./pages/admin/InvoiceManagement";
import ReceiptManagement from "./pages/admin/ReceiptManagement";
import Assignments from "./pages/admin/Assignments";
import AssigneesManagement from "./pages/admin/AssigneesManagement";
import AssigneeView from "./pages/admin/AssigneeView";
import KYCManagement from "./pages/admin/KYCManagement";
import Messages from "./pages/admin/Messages";
import Calls from "./pages/admin/Calls";
import PaymentsManagement from "./pages/admin/PaymentsManagement";
import Settings from "./pages/admin/Settings";
import KYCForm from "./pages/KYCForm";
import AdminLayout from "./layouts/AdminLayout";
import FeedbackForm from "./components/feedback/FeedbackForm";
import FeedbackManagement from "./components/admin/FeedbackManagement";
import TaskerDashboard from "./pages/tasker/TaskerDashboard";
import TaskerProjects from "./pages/tasker/TaskerProjects";
import TaskerAssignments from "./pages/tasker/TaskerAssignments";
import TaskerPayments from "./pages/tasker/TaskerPayments";
import UserProfile from "./pages/UserProfileTemp";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="techcore-ui-theme">
      <SettingsProvider>
        <AuthProvider>
          <CRMProvider>
            <DocumentProvider>
              <ContactProvider>
                <KYCProvider>
            <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/admin/login" element={<Login />} />
                <Route path="/admin/forgot-password" element={<ForgotPassword />} />
                <Route path="/admin/reset-password" element={<ResetPassword />} />
                <Route path="/admin/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />
                <Route path="/admin/dashboard-test" element={<AdminLayout><DashboardTest /></AdminLayout>} />
                <Route path="/admin/dashboard-simple" element={<AdminLayout><DashboardSimple /></AdminLayout>} />
                <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                <Route path="/admin/clients" element={<AdminLayout><ClientManagement /></AdminLayout>} />
                <Route path="/admin/projects" element={<AdminLayout><ProjectManagement /></AdminLayout>} />
                <Route path="/admin/quotes" element={<AdminLayout><QuoteManagement /></AdminLayout>} />
                <Route path="/admin/invoices" element={<AdminLayout><InvoiceManagement /></AdminLayout>} />
                <Route path="/admin/receipts" element={<AdminLayout><ReceiptManagement /></AdminLayout>} />
                <Route path="/admin/payments" element={<AdminLayout><PaymentsManagement /></AdminLayout>} />
                <Route path="/admin/assignee-invoices" element={<AdminLayout><Assignments /></AdminLayout>} />
                <Route path="/admin/assignees" element={<AdminLayout><AssigneesManagement /></AdminLayout>} />
                <Route path="/admin/assignees/:id" element={<AdminLayout><AssigneeView /></AdminLayout>} />
                <Route path="/admin/messages" element={<AdminLayout><Messages /></AdminLayout>} />
                <Route path="/admin/calls" element={<AdminLayout><Calls /></AdminLayout>} />
                <Route path="/admin/kyc" element={<AdminLayout><KYCManagement /></AdminLayout>} />
                <Route path="/admin/feedback" element={<AdminLayout><FeedbackManagement /></AdminLayout>} />
                <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />
                <Route path="/tasker/dashboard" element={<AdminLayout><TaskerDashboard /></AdminLayout>} />
                <Route path="/tasker/projects" element={<AdminLayout><TaskerProjects /></AdminLayout>} />
                <Route path="/tasker/assignments" element={<AdminLayout><TaskerAssignments /></AdminLayout>} />
                <Route path="/tasker/payments" element={<AdminLayout><TaskerPayments /></AdminLayout>} />
                <Route path="/profile" element={<AdminLayout><UserProfile /></AdminLayout>} />
                <Route path="/feedback" element={<FeedbackForm />} />
                <Route path="/kyc/:token" element={<KYCForm />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
            </TooltipProvider>
                </KYCProvider>
              </ContactProvider>
            </DocumentProvider>
          </CRMProvider>
        </AuthProvider>
      </SettingsProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
