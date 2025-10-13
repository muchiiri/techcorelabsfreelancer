import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import ChangePassword from '@/components/profile/ChangePassword';
import { User, Key, Shield, AlertCircle } from 'lucide-react';

const UserProfile = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('profile');
  const isFirstLogin = searchParams.get('firstLogin') === 'true';

  useEffect(() => {
    // If it's first login, automatically switch to security tab
    const tab = searchParams.get('tab');
    if (tab === 'security' || isFirstLogin) {
      setActiveTab('security');
    }
  }, [searchParams, isFirstLogin]);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Please log in to view your profile.</p>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">View and update your account information</p>
      </div>

      {/* Profile Header */}
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-lg bg-primary/10 text-primary">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className="text-muted-foreground">{user.email}</p>
          <div className="flex gap-2 mt-1">
            {user.roles.map((role, index) => (
              <div key={index} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                {role}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* First Login Alert */}
      {isFirstLogin && (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800">Action Required: Change Your Password</AlertTitle>
          <AlertDescription className="text-amber-800">
            You're using a temporary password. For security reasons, please change it now before accessing the system.
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security">
            <Key className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Your account details and contact information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="text-base font-medium">{user.name}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-base font-medium">{user.email}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Roles</p>
                  <div className="flex gap-2 mt-2">
                    {user.roles.map((role, index) => (
                      <div key={index} className="bg-primary/10 text-primary text-sm px-3 py-1 rounded-full font-medium">
                        {role}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-muted-foreground">Account Status</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`h-2 w-2 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <p className="text-base font-medium">{user.isActive ? 'Active' : 'Inactive'}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-muted-foreground">Member Since</p>
                  <p className="text-base font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <ChangePassword isFirstLogin={isFirstLogin} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserProfile;
