-- Migration: Make email field optional in clients table
-- Date: 2025-08-08

-- Update clients table to make email field nullable
ALTER TABLE clients ALTER COLUMN email DROP NOT NULL;

-- Add comment to document the change
COMMENT ON COLUMN clients.email IS 'Client email address (optional)';

-- Update any existing NULL values to empty string for backward compatibility
UPDATE clients SET email = '' WHERE email IS NULL;
