import React, { createContext, useContext, useState, useEffect } from 'react';
import { settingsService } from '../services/database';
import { useToast } from '@/hooks/use-toast';

interface CompanySettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  website: string;
  logo: string;
}

interface InvoiceSettings {
  defaultTaxRate: number;
  defaultPaymentTerms: number;
  autoSendReminders: boolean;
  reminderDaysBefore: number;
  lateFeePercentage: number;
  currency: string;
  invoicePrefix: string;
  quotePrefix: string;
  receiptPrefix: string;
}

interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  fromName: string;
  enableEmailNotifications: boolean;
}

interface SettingsContextType {
  companySettings: CompanySettings;
  invoiceSettings: InvoiceSettings;
  emailSettings: EmailSettings;
  updateCompanySettings: (settings: Partial<CompanySettings>) => Promise<void>;
  updateInvoiceSettings: (settings: Partial<InvoiceSettings>) => Promise<void>;
  updateEmailSettings: (settings: Partial<EmailSettings>) => Promise<void>;
  uploadLogo: (file: File) => Promise<void>;
  removeLogo: () => void;
  getLogoUrl: () => string | null;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

const defaultCompanySettings: CompanySettings = {
  name: 'Techcore Labs',
  email: 'info@techcorelabs.com',
  phone: '+1 (555) 123-4567',
  address: '123 Tech Street',
  city: 'San Francisco',
  state: 'CA',
  zipCode: '94105',
  country: 'United States',
  website: 'https://techcorelabs.com',
  logo: '',
};

const defaultInvoiceSettings: InvoiceSettings = {
  defaultTaxRate: 10,
  defaultPaymentTerms: 30,
  autoSendReminders: true,
  reminderDaysBefore: 7,
  lateFeePercentage: 5,
  currency: 'USD',
  invoicePrefix: 'INV',
  quotePrefix: 'QT',
  receiptPrefix: 'RPT',
};

const defaultEmailSettings: EmailSettings = {
  smtpHost: '',
  smtpPort: 587,
  smtpUser: '',
  smtpPassword: '',
  fromEmail: 'noreply@techcorelabs.com',
  fromName: 'Techcore Labs',
  enableEmailNotifications: true,
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const [companySettings, setCompanySettings] = useState<CompanySettings>(defaultCompanySettings);
  const [invoiceSettings, setInvoiceSettings] = useState<InvoiceSettings>(defaultInvoiceSettings);
  const [emailSettings, setEmailSettings] = useState<EmailSettings>(defaultEmailSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings from database on mount with localStorage fallback
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setIsLoading(true);
        const dbSettings = await settingsService.get();
        
        if (dbSettings) {
          // Map database settings to context state (ensure no null values)
          setCompanySettings({
            name: dbSettings.name || '',
            email: dbSettings.email || '',
            phone: dbSettings.phone || '',
            address: dbSettings.address || '',
            city: dbSettings.city || '',
            state: dbSettings.state || '',
            zipCode: dbSettings.zip_code || '',
            country: dbSettings.country || '',
            website: dbSettings.website || '',
            logo: dbSettings.logo || '',
          });
          
          setInvoiceSettings({
            defaultTaxRate: dbSettings.default_tax_rate || 0,
            defaultPaymentTerms: dbSettings.default_payment_terms || 30,
            autoSendReminders: dbSettings.auto_send_reminders ?? true,
            reminderDaysBefore: dbSettings.reminder_days_before || 7,
            lateFeePercentage: dbSettings.late_fee_percentage || 0,
            currency: dbSettings.currency || 'USD',
            invoicePrefix: dbSettings.invoice_prefix || 'INV',
            quotePrefix: dbSettings.quote_prefix || 'QT',
            receiptPrefix: dbSettings.receipt_prefix || 'RPT',
          });
          
          setEmailSettings({
            smtpHost: dbSettings.smtp_host || '',
            smtpPort: dbSettings.smtp_port || 587,
            smtpUser: dbSettings.smtp_user || '',
            smtpPassword: dbSettings.smtp_password || '',
            fromEmail: dbSettings.from_email || '',
            fromName: dbSettings.from_name || '',
            enableEmailNotifications: dbSettings.enable_email_notifications ?? true,
          });
        } else {
          // Fallback to localStorage if no database settings
          const savedCompanySettings = localStorage.getItem('companySettings');
          const savedInvoiceSettings = localStorage.getItem('invoiceSettings');
          const savedEmailSettings = localStorage.getItem('emailSettings');

          if (savedCompanySettings) {
            try {
              setCompanySettings(JSON.parse(savedCompanySettings));
            } catch (error) {
              console.error('Failed to parse company settings:', error);
            }
          }

          if (savedInvoiceSettings) {
            try {
              setInvoiceSettings(JSON.parse(savedInvoiceSettings));
            } catch (error) {
              console.error('Failed to parse invoice settings:', error);
            }
          }

          if (savedEmailSettings) {
            try {
              setEmailSettings(JSON.parse(savedEmailSettings));
            } catch (error) {
              console.error('Failed to parse email settings:', error);
            }
          }
        }
      } catch (error) {
        console.error('Failed to load settings from database:', error);
        toast({
          title: 'Error loading settings',
          description: 'Failed to load settings. Using defaults.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [toast]);

  const updateCompanySettings = async (settings: Partial<CompanySettings>) => {
    try {
      const updatedSettings = { ...companySettings, ...settings };
      setCompanySettings(updatedSettings);
      
      // Save to database
      await settingsService.updateCompanySettings({
        name: updatedSettings.name,
        email: updatedSettings.email,
        phone: updatedSettings.phone,
        address: updatedSettings.address,
        city: updatedSettings.city,
        state: updatedSettings.state,
        zip_code: updatedSettings.zipCode,
        country: updatedSettings.country,
        website: updatedSettings.website,
        logo: updatedSettings.logo,
      });
      
      // Also save to localStorage as backup
      localStorage.setItem('companySettings', JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Failed to save company settings:', error);
      toast({
        title: 'Save failed',
        description: 'Failed to save company settings',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const updateInvoiceSettings = async (settings: Partial<InvoiceSettings>) => {
    try {
      const updatedSettings = { ...invoiceSettings, ...settings };
      setInvoiceSettings(updatedSettings);
      
      // Save to database
      await settingsService.updateInvoiceSettings({
        default_tax_rate: updatedSettings.defaultTaxRate,
        default_payment_terms: updatedSettings.defaultPaymentTerms,
        auto_send_reminders: updatedSettings.autoSendReminders,
        reminder_days_before: updatedSettings.reminderDaysBefore,
        late_fee_percentage: updatedSettings.lateFeePercentage,
        currency: updatedSettings.currency,
        invoice_prefix: updatedSettings.invoicePrefix,
        quote_prefix: updatedSettings.quotePrefix,
        receipt_prefix: updatedSettings.receiptPrefix,
      });
      
      // Also save to localStorage as backup
      localStorage.setItem('invoiceSettings', JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Failed to save invoice settings:', error);
      toast({
        title: 'Save failed',
        description: 'Failed to save invoice settings',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const updateEmailSettings = async (settings: Partial<EmailSettings>) => {
    try {
      const updatedSettings = { ...emailSettings, ...settings };
      setEmailSettings(updatedSettings);
      
      // Save to database
      await settingsService.updateEmailSettings({
        smtp_host: updatedSettings.smtpHost,
        smtp_port: updatedSettings.smtpPort,
        smtp_user: updatedSettings.smtpUser,
        smtp_password: updatedSettings.smtpPassword,
        from_email: updatedSettings.fromEmail,
        from_name: updatedSettings.fromName,
        enable_email_notifications: updatedSettings.enableEmailNotifications,
      });
      
      // Also save to localStorage as backup
      localStorage.setItem('emailSettings', JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Failed to save email settings:', error);
      toast({
        title: 'Save failed',
        description: 'Failed to save email settings',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const uploadLogo = async (file: File): Promise<void> => {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select an image file.');
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Please select a file smaller than 5MB.');
      }

      // Upload to Supabase Storage
      const fileName = `logo-${Date.now()}-${file.name}`;
      const { data, error } = await settingsService.uploadLogo(file, fileName);
      
      if (error) throw error;
      
      if (data?.path) {
        // Get public URL for the uploaded logo
        const logoUrl = settingsService.getLogoUrl(data.path);
        
        // Update settings with the logo URL
        await updateCompanySettings({ logo: logoUrl });
      }
    } catch (error) {
      console.error('Failed to upload logo:', error);
      throw error;
    }
  };

  const removeLogo = async () => {
    try {
      // Extract file path from logo URL if it exists
      const logoUrl = companySettings.logo;
      if (logoUrl && logoUrl.includes('storage/v1/object/public/logos/')) {
        const filePath = logoUrl.split('storage/v1/object/public/logos/')[1];
        if (filePath) {
          // Delete from Supabase Storage
          await settingsService.deleteLogo(filePath);
        }
      }
      
      // Update settings to remove logo reference
      await updateCompanySettings({ logo: '' });
    } catch (error) {
      console.error('Failed to remove logo:', error);
      throw error;
    }
  };

  const getLogoUrl = (): string | null => {
    return companySettings.logo || null;
  };

  const value: SettingsContextType = {
    companySettings,
    invoiceSettings,
    emailSettings,
    updateCompanySettings,
    updateInvoiceSettings,
    updateEmailSettings,
    uploadLogo,
    removeLogo,
    getLogoUrl,
    isLoading,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
