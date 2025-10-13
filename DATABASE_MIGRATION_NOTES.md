# Database Migration Notes

## User First Login Feature

### Required Database Changes

To support the user onboarding and password setup flow, you need to add a `first_login` column to the `users` table.

#### SQL Migration

```sql
-- Add first_login column to users table
ALTER TABLE users 
ADD COLUMN first_login BOOLEAN DEFAULT false;

-- Update existing users to have first_login = false
UPDATE users SET first_login = false WHERE first_login IS NULL;
```

#### Column Details

- **Column Name:** `first_login`
- **Type:** `BOOLEAN`
- **Default:** `false`
- **Nullable:** Yes (but should default to false)
- **Purpose:** Track if user needs to set up their initial password

### How It Works

#### User Creation Flow:
1. Admin creates user through User Management
2. User record is created in database with `first_login = true`
3. Password reset email is automatically sent to user's email
4. Admin receives a backup "Password Setup Link" to share

#### User First Login Flow:
1. User clicks link from email OR goes to "Forgot Password" page
2. User sets their password through reset password flow
3. User logs in with new password
4. System detects `first_login = true`
5. User is redirected to `/profile?tab=security&firstLogin=true`
6. User is prompted to change password again (optional, for extra security)
7. After password change, `first_login` is set to `false`
8. User is redirected to their dashboard

### Supabase Dashboard Steps

1. Go to your Supabase project
2. Navigate to **SQL Editor**
3. Create a new query
4. Paste the SQL migration above
5. Run the query
6. Verify the column was added by checking the **Table Editor** → `users` table

### Supabase Email Configuration

For the password reset emails to work, ensure:

1. **Email Auth is enabled:**
   - Go to Authentication → Providers
   - Ensure "Email" is enabled

2. **Email Templates (Optional):**
   - Go to Authentication → Email Templates
   - Customize "Reset Password" template
   - Add company branding

3. **SMTP Configuration (Optional):**
   - By default, Supabase sends emails from their domain
   - For production, configure custom SMTP in Authentication → Settings

### Notes

- Existing users will have `first_login = false` by default
- New users created through the admin panel will have `first_login = true`
- Users cannot log in until they set their password via the email link
- The flag is automatically cleared after the first password change
- If email doesn't arrive, admin can share the backup setup link
