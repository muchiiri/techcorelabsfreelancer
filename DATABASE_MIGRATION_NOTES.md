# Database Migration Notes

## User First Login Feature

### Required Database Changes

To support the first-time login and password change flow, you need to add a `first_login` column to the `users` table.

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
- **Purpose:** Track if user needs to change their temporary password

### Usage

When a new user is created:
1. `first_login` is set to `true` in both the database and Supabase Auth metadata
2. On login, the system checks this flag
3. If `true`, user is redirected to `/profile?tab=security&firstLogin=true`
4. After successful password change, `first_login` is set to `false`
5. User is then redirected to their appropriate dashboard

### Supabase Dashboard Steps

1. Go to your Supabase project
2. Navigate to **SQL Editor**
3. Create a new query
4. Paste the SQL migration above
5. Run the query
6. Verify the column was added by checking the **Table Editor** → `users` table

### Notes

- Existing users will have `first_login = false` by default
- New users created through the admin panel will have `first_login = true`
- The flag is automatically cleared after the first password change
