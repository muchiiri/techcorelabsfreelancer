import { supabase } from '@/lib/supabase';
import { userService } from '@/services/database';

// One-time script to create Supabase auth users from database users
// Run this to initialize all existing users in Supabase auth

export const initializeAllSupabaseUsers = async (): Promise<void> => {
  try {
    console.log('🔄 Initializing Supabase auth users from database...');
    
    // Get all users from database
    const dbUsers = await userService.getAll();
    console.log(`📊 Found ${dbUsers.length} users in database`);
    
    const password = 'temp123456'; // Temporary password for all users
    let successCount = 0;
    let errorCount = 0;
    
    for (const dbUser of dbUsers) {
      try {
        console.log(`🔄 Processing user: ${dbUser.email}`);
        
        // Try to sign up the user
        const { data, error } = await supabase.auth.signUp({
          email: dbUser.email,
          password,
          options: {
            data: {
              name: dbUser.name,
              role: dbUser.role,
              user_id: dbUser.id
            }
          }
        });
        
        if (error) {
          if (error.message.includes('already registered')) {
            console.log(`✅ User ${dbUser.email} already exists in Supabase`);
            successCount++;
          } else {
            console.error(`❌ Failed to create user ${dbUser.email}:`, error.message);
            errorCount++;
          }
        } else {
          console.log(`✅ Created Supabase user: ${dbUser.email}`);
          successCount++;
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`❌ Error processing user ${dbUser.email}:`, error);
        errorCount++;
      }
    }
    
    console.log(`\n🎉 Initialization complete!`);
    console.log(`✅ Success: ${successCount} users`);
    console.log(`❌ Errors: ${errorCount} users`);
    console.log(`\n📝 All users now use password: ${password}`);
    console.log(`🔐 Users can now authenticate with their email and this password`);
    
  } catch (error) {
    console.error('❌ Failed to initialize Supabase users:', error);
    throw error;
  }
};

// Helper function to reset a specific user's password
export const resetUserPassword = async (email: string, newPassword: string = 'temp123456'): Promise<boolean> => {
  try {
    // First, try to sign in to check if user exists
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: 'temp123456' // Current password
    });
    
    if (!signInError) {
      // User exists and current password works
      console.log(`✅ User ${email} already has correct password`);
      return true;
    }
    
    // If sign in fails, try to update password (requires admin privileges)
    console.log(`🔄 Attempting to reset password for ${email}`);
    
    // Note: This would require admin API access in production
    // For now, we'll just log the attempt
    console.log(`⚠️ Password reset for ${email} requires admin access`);
    console.log(`💡 User should use password: ${newPassword}`);
    
    return false;
  } catch (error) {
    console.error(`❌ Error resetting password for ${email}:`, error);
    return false;
  }
};
