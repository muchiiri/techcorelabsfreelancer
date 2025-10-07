import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useSettings } from '@/contexts/SettingsContext';
import { Save, Building, Mail, Phone, MapPin, Upload, X } from 'lucide-react';

const Settings: React.FC = () => {
  const { toast } = useToast();
  const { 
    companySettings, 
    invoiceSettings, 
    emailSettings, 
    updateCompanySettings, 
    updateInvoiceSettings, 
    updateEmailSettings,
    uploadLogo,
    removeLogo,
    getLogoUrl,
    isLoading
  } = useSettings();

  const handleSaveCompanySettings = async () => {
    try {
      // Settings are already saved via updateCompanySettings calls in onChange handlers
      // This button provides explicit save confirmation
      toast({
        title: 'Settings saved',
        description: 'Company settings have been updated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Save failed',
        description: 'Failed to save company settings. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveInvoiceSettings = async () => {
    try {
      // Settings are already saved via updateInvoiceSettings calls in onChange handlers
      // This button provides explicit save confirmation
      toast({
        title: 'Settings saved',
        description: 'Invoice settings have been updated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Save failed',
        description: 'Failed to save invoice settings. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveEmailSettings = async () => {
    try {
      // Settings are already saved via updateEmailSettings calls in onChange handlers
      // This button provides explicit save confirmation
      toast({
        title: 'Settings saved',
        description: 'Email settings have been updated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Save failed',
        description: 'Failed to save email settings. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        await uploadLogo(file);
        toast({
          title: 'Logo uploaded',
          description: 'Logo has been uploaded successfully.',
        });
      } catch (error) {
        toast({
          title: 'Upload failed',
          description: error instanceof Error ? error.message : 'Failed to upload logo.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleRemoveLogo = async () => {
    try {
      await removeLogo();
      toast({
        title: 'Logo removed',
        description: 'Company logo has been removed.',
      });
    } catch (error) {
      toast({
        title: 'Remove failed',
        description: 'Failed to remove logo. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your system configuration and preferences</p>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your system configuration and preferences</p>
      </div>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Company Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                value={companySettings.name}
                onChange={(e) => updateCompanySettings({ name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-email">Email</Label>
              <Input
                id="company-email"
                type="email"
                value={companySettings.email}
                onChange={(e) => updateCompanySettings({ email: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-phone">Phone</Label>
              <Input
                id="company-phone"
                value={companySettings.phone}
                onChange={(e) => updateCompanySettings({ phone: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-website">Website</Label>
              <Input
                id="company-website"
                value={companySettings.website}
                onChange={(e) => updateCompanySettings({ website: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-address">Address</Label>
              <Input
                id="company-address"
                value={companySettings.address}
                onChange={(e) => updateCompanySettings({ address: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-city">City</Label>
              <Input
                id="company-city"
                value={companySettings.city}
                onChange={(e) => updateCompanySettings({ city: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-state">State</Label>
              <Input
                id="company-state"
                value={companySettings.state}
                onChange={(e) => updateCompanySettings({ state: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-zip">ZIP Code</Label>
              <Input
                id="company-zip"
                value={companySettings.zipCode}
                onChange={(e) => updateCompanySettings({ zipCode: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="company-country">Country</Label>
              <Input
                id="company-country"
                value={companySettings.country}
                onChange={(e) => updateCompanySettings({ country: e.target.value })}
              />
            </div>
          </div>

          {/* Logo Upload Section */}
          <Separator />
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Company Logo</h3>
            <p className="text-sm text-muted-foreground">
              Upload your company logo to appear on PDF documents like quotes and invoices.
            </p>
            
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <Label htmlFor="logo-upload" className="cursor-pointer">
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
                    {getLogoUrl() ? (
                      <div className="space-y-2">
                        <img 
                          src={getLogoUrl()!} 
                          alt="Company Logo Preview" 
                          className="max-h-32 mx-auto object-contain"
                        />
                        <p className="text-sm text-muted-foreground">Click to change logo</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Click to upload logo or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG, GIF up to 5MB
                        </p>
                      </div>
                    )}
                  </div>
                  <Input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </Label>
              </div>
              
              {getLogoUrl() && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveLogo}
                  className="mt-6"
                >
                  <X className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              )}
            </div>
          </div>

          <Button onClick={handleSaveCompanySettings} className="w-full md:w-auto">
            <Save className="h-4 w-4 mr-2" />
            Save Company Settings
          </Button>
        </CardContent>
      </Card>

      {/* Invoice Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice & Billing Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="default-tax-rate">Default Tax Rate (%)</Label>
              <Input
                id="default-tax-rate"
                type="number"
                value={invoiceSettings.defaultTaxRate}
                onChange={(e) => updateInvoiceSettings({ defaultTaxRate: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label htmlFor="payment-terms">Default Payment Terms (days)</Label>
              <Input
                id="payment-terms"
                type="number"
                value={invoiceSettings.defaultPaymentTerms}
                onChange={(e) => updateInvoiceSettings({ defaultPaymentTerms: parseInt(e.target.value) || 30 })}
              />
            </div>
            <div>
              <Label htmlFor="late-fee">Late Fee Percentage (%)</Label>
              <Input
                id="late-fee"
                type="number"
                value={invoiceSettings.lateFeePercentage}
                onChange={(e) => updateInvoiceSettings({ lateFeePercentage: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label htmlFor="invoice-prefix">Invoice Prefix</Label>
              <Input
                id="invoice-prefix"
                value={invoiceSettings.invoicePrefix}
                onChange={(e) => updateInvoiceSettings({ invoicePrefix: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="quote-prefix">Quote Prefix</Label>
              <Input
                id="quote-prefix"
                value={invoiceSettings.quotePrefix}
                onChange={(e) => updateInvoiceSettings({ quotePrefix: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="receipt-prefix">Receipt Prefix</Label>
              <Input
                id="receipt-prefix"
                value={invoiceSettings.receiptPrefix}
                onChange={(e) => updateInvoiceSettings({ receiptPrefix: e.target.value })}
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="auto-reminders"
              checked={invoiceSettings.autoSendReminders}
              onCheckedChange={(checked) => updateInvoiceSettings({ autoSendReminders: checked })}
            />
            <Label htmlFor="auto-reminders">Auto-send payment reminders</Label>
          </div>

          {invoiceSettings.autoSendReminders && (
            <div>
              <Label htmlFor="reminder-days">Send reminder days before due date</Label>
              <Input
                id="reminder-days"
                type="number"
                value={invoiceSettings.reminderDaysBefore}
                onChange={(e) => updateInvoiceSettings({ reminderDaysBefore: parseInt(e.target.value) || 7 })}
                className="w-32"
              />
            </div>
          )}

          <Button onClick={handleSaveInvoiceSettings} className="w-full md:w-auto">
            <Save className="h-4 w-4 mr-2" />
            Save Invoice Settings
          </Button>
        </CardContent>
      </Card>

      {/* Email Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2 mb-4">
            <Switch
              id="email-notifications"
              checked={emailSettings.enableEmailNotifications}
              onCheckedChange={(checked) => updateEmailSettings({ enableEmailNotifications: checked })}
            />
            <Label htmlFor="email-notifications">Enable email notifications</Label>
          </div>

          {emailSettings.enableEmailNotifications && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtp-host">SMTP Host</Label>
                  <Input
                    id="smtp-host"
                    value={emailSettings.smtpHost}
                    onChange={(e) => updateEmailSettings({ smtpHost: e.target.value })}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtp-port">SMTP Port</Label>
                  <Input
                    id="smtp-port"
                    type="number"
                    value={emailSettings.smtpPort}
                    onChange={(e) => updateEmailSettings({ smtpPort: parseInt(e.target.value) || 587 })}
                  />
                </div>
                <div>
                  <Label htmlFor="smtp-user">SMTP Username</Label>
                  <Input
                    id="smtp-user"
                    value={emailSettings.smtpUser}
                    onChange={(e) => updateEmailSettings({ smtpUser: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="smtp-password">SMTP Password</Label>
                  <Input
                    id="smtp-password"
                    type="password"
                    value={emailSettings.smtpPassword}
                    onChange={(e) => updateEmailSettings({ smtpPassword: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="from-email">From Email</Label>
                  <Input
                    id="from-email"
                    type="email"
                    value={emailSettings.fromEmail}
                    onChange={(e) => updateEmailSettings({ fromEmail: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="from-name">From Name</Label>
                  <Input
                    id="from-name"
                    value={emailSettings.fromName}
                    onChange={(e) => updateEmailSettings({ fromName: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          <Button onClick={handleSaveEmailSettings} className="w-full md:w-auto">
            <Save className="h-4 w-4 mr-2" />
            Save Email Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;