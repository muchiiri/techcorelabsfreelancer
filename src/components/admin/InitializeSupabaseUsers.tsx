import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { initializeAllSupabaseUsers } from '@/utils/initialize-supabase-users';
import { toast } from 'sonner';

export const InitializeSupabaseUsers: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const handleInitialize = async () => {
    try {
      setIsInitializing(true);
      await initializeAllSupabaseUsers();
      setIsInitialized(true);
      toast.success('Supabase users initialized successfully!');
    } catch (error) {
      console.error('Failed to initialize Supabase users:', error);
      toast.error('Failed to initialize Supabase users');
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>🔐 Initialize Supabase Authentication</CardTitle>
        <CardDescription>
          Create Supabase auth users from your existing database users to fix authentication issues.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-medium text-yellow-800 mb-2">What this does:</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• Creates Supabase auth accounts for all database users</li>
            <li>• Sets temporary password "temp123456" for all users</li>
            <li>• Fixes 401 Unauthorized errors in KYC system</li>
            <li>• Enables proper authentication for database operations</li>
          </ul>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">After initialization:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• All users can log in with their email + "temp123456"</li>
            <li>• KYC system will work without authentication errors</li>
            <li>• Database operations will have proper user context</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={handleInitialize}
            disabled={isInitializing || isInitialized}
            className="flex-1"
          >
            {isInitializing ? '🔄 Initializing...' : isInitialized ? '✅ Initialized' : '🚀 Initialize Users'}
          </Button>
        </div>

        {isInitialized && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">✅ Initialization Complete!</p>
            <p className="text-sm text-green-700 mt-1">
              All users can now authenticate with password: <code className="bg-green-100 px-1 rounded">temp123456</code>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
