import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { Eye, EyeOff, Building2, ArrowLeft, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const { getLogoUrl, companySettings } = useSettings();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Try to authenticate with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        // Check if user hasn't set up their password yet
        if (authError.message.includes('Invalid login credentials')) {
          // Check if user exists in database but hasn't set password
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('email, first_login')
            .eq('email', email)
            .single();

          if (!userError && userData && userData.first_login) {
            toast({
              title: "Password Not Set",
              description: "Please check your email or use 'Forgot Password' to set your password",
              variant: "destructive",
            });
            setIsLoading(false);
            return;
          }
        }

        // Try fallback to mock login for development
        const user = await login(email, password);
        if (user) {
          toast({
            title: "Login successful",
            description: "Welcome to Techcore CRM",
          });
          
          // Redirect based on user role
          if (user.roles?.includes('tasker')) {
            navigate('/tasker/dashboard');
          } else {
            navigate('/admin/dashboard');
          }
        } else {
          toast({
            title: "Login failed",
            description: "Invalid email or password",
            variant: "destructive",
          });
        }
        setIsLoading(false);
        return;
      }

      // Successfully authenticated with Supabase
      if (authData.user) {
        // Fetch user data from database
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (userError || !userData) {
          toast({
            title: "Error",
            description: "Unable to load user profile",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        // Create user object for context
        const user = {
          id: userData.id,
          email: userData.email,
          name: userData.name,
          roles: userData.roles || ['user'],
          isActive: userData.is_active,
          createdAt: userData.created_at
        };

        // Store in localStorage for context
        localStorage.setItem('crm_user', JSON.stringify(user));

        // Check if first login
        if (userData.first_login) {
          toast({
            title: "Welcome!",
            description: "Please change your password for security",
            duration: 5000,
          });
          navigate('/profile?tab=security&firstLogin=true');
        } else {
          // Regular login
          toast({
            title: "Login successful",
            description: "Welcome back to Techcore CRM",
          });
          
          // Redirect based on user role
          if (user.roles?.includes('tasker')) {
            navigate('/tasker/dashboard');
          } else {
            navigate('/admin/dashboard');
          }
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Error",
        description: "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            {getLogoUrl() ? (
              <img 
                src={getLogoUrl()!} 
                alt="Company Logo" 
                className="h-16 w-auto max-w-[200px] object-contain"
              />
            ) : (
              <Building2 className="h-12 w-12 text-primary" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            {companySettings.name || 'Techcore CRM'}
          </h1>
          <p className="text-muted-foreground mt-2">Sign in to your account</p>
        </div>

        {/* Back to Main Site Link */}
        <div className="mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Main Site
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access the CRM system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@techcore.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/admin/forgot-password')}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  Forgot your password?
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;