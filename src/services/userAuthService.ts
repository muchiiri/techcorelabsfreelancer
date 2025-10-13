import { supabase } from '@/lib/supabase';
import { generateTemporaryPassword } from '@/utils/passwordGenerator';
import type { UserRole } from '@/contexts/AuthContext';

export interface CreateUserResult {
  success: boolean;
  user?: {
    id: string;
    email: string;
    temporaryPassword: string;
    magicLink: string;
  };
  error?: string;
}

export interface CreateUserData {
  email: string;
  name: string;
  roles: UserRole[];
}

/**
 * Create a new user with Supabase Auth and custom user record
 */
export const createUserWithAuth = async (
  userData: CreateUserData
): Promise<CreateUserResult> => {
  try {
    // Generate temporary password
    const temporaryPassword = generateTemporaryPassword();

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: temporaryPassword,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        name: userData.name,
        first_login: true,
        roles: userData.roles
      }
    });

    if (authError) {
      console.error('Auth creation error:', authError);
      return {
        success: false,
        error: authError.message
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: 'Failed to create user in authentication system'
      };
    }

    // Create user record in users table
    const { error: dbError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: userData.email,
        name: userData.name,
        roles: userData.roles,
        is_active: true,
        first_login: true
      });

    if (dbError) {
      console.error('Database creation error:', dbError);
      // Try to clean up auth user if database insert fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      return {
        success: false,
        error: 'Failed to create user record in database'
      };
    }

    // Generate magic link for password reset
    const { data: magicLinkData, error: magicLinkError } = 
      await supabase.auth.admin.generateLink({
        type: 'magiclink',
        email: userData.email,
        options: {
          redirectTo: `${window.location.origin}/admin/reset-password`
        }
      });

    const magicLink = magicLinkData?.properties?.action_link || 
                      `${window.location.origin}/admin/login`;

    return {
      success: true,
      user: {
        id: authData.user.id,
        email: userData.email,
        temporaryPassword,
        magicLink
      }
    };
  } catch (error) {
    console.error('Error creating user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
};

/**
 * Generate a magic link for existing user
 */
export const generateUserMagicLink = async (email: string): Promise<string | null> => {
  try {
    const { data, error } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email: email,
      options: {
        redirectTo: `${window.location.origin}/admin/reset-password`
      }
    });

    if (error) {
      console.error('Error generating magic link:', error);
      return null;
    }

    return data?.properties?.action_link || null;
  } catch (error) {
    console.error('Error generating magic link:', error);
    return null;
  }
};

/**
 * Mark user's first login as complete
 */
export const completeFirstLogin = async (userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('users')
      .update({ first_login: false })
      .eq('id', userId);

    if (error) {
      console.error('Error updating first login:', error);
      return false;
    }

    // Also update user metadata
    await supabase.auth.updateUser({
      data: { first_login: false }
    });

    return true;
  } catch (error) {
    console.error('Error completing first login:', error);
    return false;
  }
};
