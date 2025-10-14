import { supabase } from '@/lib/supabase';
import { generateTemporaryPassword } from '@/utils/passwordGenerator';
import type { UserRole } from '@/contexts/AuthContext';

export interface CreateUserResult {
  success: boolean;
  user?: {
    id: string;
    email: string;
    temporaryPassword: string;
    resetLink: string;
  };
  error?: string;
}

export interface CreateUserData {
  email: string;
  name: string;
  roles: UserRole[];
}

/**
 * Create a new user in database (without Supabase Auth)
 * User will need to use "Forgot Password" flow to set their password
 */
export const createUserWithAuth = async (
  userData: CreateUserData
): Promise<CreateUserResult> => {
  try {
    // Generate temporary password (for display purposes)
    const temporaryPassword = generateTemporaryPassword();
    
    // Generate a unique ID for the user
    const userId = crypto.randomUUID();

    // Create user record in users table
    const { data: newUser, error: dbError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email: userData.email,
        name: userData.name,
        roles: userData.roles,
        is_active: true,
        first_login: true
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database creation error:', dbError);
      
      // Check if email already exists
      if (dbError.code === '23505') {
        return {
          success: false,
          error: 'A user with this email already exists'
        };
      }
      
      return {
        success: false,
        error: 'Failed to create user record in database'
      };
    }

    // Generate reset password link
    const resetLink = `${window.location.origin}/admin/forgot-password?email=${encodeURIComponent(userData.email)}`;

    // Now create the auth user using the forgot password flow
    // This will send them an email to set their password
    console.log('📧 Attempting to send password setup email to:', userData.email);
    
    const { data: resetData, error: resetError } = await supabase.auth.resetPasswordForEmail(
      userData.email,
      {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      }
    );

    if (resetError) {
      console.error('❌ Password reset email error:', resetError);
      // Don't fail the user creation, just log the warning
      // User can still use forgot password manually
    } else {
      console.log('✅ Password reset email request sent (check Supabase logs for actual delivery)');
      console.log('⚠️ Note: API success does not guarantee email was delivered');
    }

    return {
      success: true,
      user: {
        id: newUser.id,
        email: userData.email,
        temporaryPassword,
        resetLink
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
 * Send password reset email for existing user
 */
export const sendPasswordResetEmail = async (email: string): Promise<boolean> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });

    if (error) {
      console.error('Error sending password reset email:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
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
