-- Techcorelabs Freelancer System Upgrade
-- Adds multi-role support, project assignees, financials, and assignee invoices

-- ============================================
-- 1. UPDATE USER ROLES TO SUPPORT MULTIPLE ROLES
-- ============================================

-- Add 'tasker' to user_role enum if needed
DO $$ BEGIN
    -- Check if the enum exists and has the right values
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e
        JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'user_role' AND e.enumlabel = 'tasker'
    ) THEN
        -- If tasker doesn't exist, try to add it
        BEGIN
            ALTER TYPE user_role ADD VALUE 'tasker';
        EXCEPTION
            -- If that fails, recreate the enum
            WHEN OTHERS THEN
                -- Drop the old enum and create new one with tasker role
                ALTER TYPE user_role RENAME TO user_role_old;
                CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'user', 'tasker');
        END;
    END IF;
EXCEPTION
    WHEN undefined_object THEN
        -- Create the enum if it doesn't exist
        CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'user', 'tasker');
END $$;

-- Update users table to support multiple roles (array)
-- First rename the role column to role_old to preserve data
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'role') THEN
        ALTER TABLE users RENAME COLUMN role TO role_old;
    END IF;
END $$;

-- Add the new roles array column
ALTER TABLE users ADD COLUMN IF NOT EXISTS roles user_role[] DEFAULT ARRAY['user']::user_role[];

-- Migrate existing data from role_old to roles
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'role_old') THEN
        UPDATE users SET roles = ARRAY[role_old]::user_role[] WHERE role_old IS NOT NULL;
        
        -- Make sure admin and superadmin users have correct roles
        UPDATE users SET roles = ARRAY['superadmin']::user_role[] WHERE role_old = 'superadmin';
        UPDATE users SET roles = ARRAY['admin']::user_role[] WHERE role_old = 'admin';
        
        -- Drop the old column after migration
        ALTER TABLE users DROP COLUMN role_old;
    END IF;
END $$;

-- Drop old type
DROP TYPE IF EXISTS user_role_old CASCADE;

-- ============================================
-- 2. CREATE PROJECT ASSIGNEES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS project_assignees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assignee_fee DECIMAL(12,2) DEFAULT 0,
    is_paid BOOLEAN DEFAULT false,
    payment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, user_id) -- Prevent duplicate assignments
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_project_assignees_project_id ON project_assignees(project_id);
CREATE INDEX IF NOT EXISTS idx_project_assignees_user_id ON project_assignees(user_id);
CREATE INDEX IF NOT EXISTS idx_project_assignees_is_paid ON project_assignees(is_paid);

-- ============================================
-- 3. ADD FINANCIAL FIELDS TO PROJECTS
-- ============================================

-- Add profit calculation field (will be calculated: budget - total assignee fees)
ALTER TABLE projects 
    ADD COLUMN IF NOT EXISTS total_assignee_fees DECIMAL(12,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS profit DECIMAL(12,2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS client_payment_status VARCHAR(50) DEFAULT 'unpaid',
    ADD COLUMN IF NOT EXISTS assignee_payment_status VARCHAR(50) DEFAULT 'unpaid';

-- ============================================
-- 4. CREATE ASSIGNEE INVOICES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS assignee_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id VARCHAR(50) UNIQUE NOT NULL,
    assignee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    currency currency_type DEFAULT 'USD',
    status VARCHAR(50) DEFAULT 'unpaid', -- unpaid, paid
    payment_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for assignee invoices
CREATE INDEX IF NOT EXISTS idx_assignee_invoices_assignee_id ON assignee_invoices(assignee_id);
CREATE INDEX IF NOT EXISTS idx_assignee_invoices_project_id ON assignee_invoices(project_id);
CREATE INDEX IF NOT EXISTS idx_assignee_invoices_status ON assignee_invoices(status);

-- ============================================
-- 5. CREATE PROJECT-INVOICE JUNCTION TABLE
-- ============================================

-- Allow client invoices to have multiple projects
CREATE TABLE IF NOT EXISTS invoice_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(invoice_id, project_id)
);

CREATE INDEX IF NOT EXISTS idx_invoice_projects_invoice_id ON invoice_projects(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_projects_project_id ON invoice_projects(project_id);

-- ============================================
-- 6. UPDATE TRIGGERS
-- ============================================

-- Trigger for project_assignees updated_at
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_project_assignees_updated_at') THEN
        CREATE TRIGGER update_project_assignees_updated_at 
        BEFORE UPDATE ON project_assignees 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Trigger for assignee_invoices updated_at
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_assignee_invoices_updated_at') THEN
        CREATE TRIGGER update_assignee_invoices_updated_at 
        BEFORE UPDATE ON assignee_invoices 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- ============================================
-- 7. FUNCTION TO GENERATE ASSIGNEE INVOICE IDs
-- ============================================

CREATE OR REPLACE FUNCTION generate_assignee_invoice_id()
RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    counter INTEGER := 1;
BEGIN
    LOOP
        new_id := 'AINV-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(counter::TEXT, 4, '0');
        
        IF NOT EXISTS (SELECT 1 FROM assignee_invoices WHERE invoice_id = new_id) THEN
            RETURN new_id;
        END IF;
        
        counter := counter + 1;
        
        IF counter > 9999 THEN
            RAISE EXCEPTION 'Unable to generate unique assignee invoice ID';
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 8. FUNCTION TO AUTO-CREATE ASSIGNEE INVOICES
-- ============================================

CREATE OR REPLACE FUNCTION auto_create_assignee_invoices()
RETURNS TRIGGER AS $$
DECLARE
    assignee_record RECORD;
BEGIN
    -- Only trigger when project is marked as 100% complete
    -- Check if status changed to 'completed' or if a completion field exists
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
        
        -- Create assignee invoice for each assignee on this project
        FOR assignee_record IN 
            SELECT * FROM project_assignees 
            WHERE project_id = NEW.id AND is_paid = false
        LOOP
            -- Create assignee invoice
            INSERT INTO assignee_invoices (
                invoice_id,
                assignee_id,
                project_id,
                amount,
                currency,
                status,
                notes
            ) VALUES (
                generate_assignee_invoice_id(),
                assignee_record.user_id,
                NEW.id,
                assignee_record.assignee_fee,
                NEW.currency,
                'unpaid',
                'Auto-generated invoice for project completion'
            );
        END LOOP;
        
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-creating assignee invoices
DO $$ 
BEGIN
    DROP TRIGGER IF EXISTS trigger_auto_create_assignee_invoices ON projects;
    CREATE TRIGGER trigger_auto_create_assignee_invoices
    AFTER UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION auto_create_assignee_invoices();
END $$;

-- ============================================
-- 9. FUNCTION TO UPDATE PROJECT FINANCIALS
-- ============================================

CREATE OR REPLACE FUNCTION update_project_financials()
RETURNS TRIGGER AS $$
DECLARE
    total_fees DECIMAL(12,2);
    project_budget DECIMAL(12,2);
BEGIN
    -- Calculate total assignee fees for the project
    SELECT COALESCE(SUM(assignee_fee), 0) INTO total_fees
    FROM project_assignees
    WHERE project_id = COALESCE(NEW.project_id, OLD.project_id);
    
    -- Get project budget
    SELECT budget INTO project_budget
    FROM projects
    WHERE id = COALESCE(NEW.project_id, OLD.project_id);
    
    -- Update project financials
    UPDATE projects
    SET 
        total_assignee_fees = total_fees,
        profit = project_budget - total_fees
    WHERE id = COALESCE(NEW.project_id, OLD.project_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updating project financials when assignees change
DO $$ 
BEGIN
    DROP TRIGGER IF EXISTS trigger_update_project_financials_insert ON project_assignees;
    CREATE TRIGGER trigger_update_project_financials_insert
    AFTER INSERT ON project_assignees
    FOR EACH ROW
    EXECUTE FUNCTION update_project_financials();
    
    DROP TRIGGER IF EXISTS trigger_update_project_financials_update ON project_assignees;
    CREATE TRIGGER trigger_update_project_financials_update
    AFTER UPDATE ON project_assignees
    FOR EACH ROW
    EXECUTE FUNCTION update_project_financials();
    
    DROP TRIGGER IF EXISTS trigger_update_project_financials_delete ON project_assignees;
    CREATE TRIGGER trigger_update_project_financials_delete
    AFTER DELETE ON project_assignees
    FOR EACH ROW
    EXECUTE FUNCTION update_project_financials();
END $$;

-- ============================================
-- 10. ADD BRANDING SETTINGS TO SETTINGS TABLE
-- ============================================

-- Ensure settings table has branding fields
DO $$ 
BEGIN
    -- Add branding fields if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'settings' AND column_name = 'system_name') THEN
        ALTER TABLE settings ADD COLUMN system_name VARCHAR(255) DEFAULT 'Techcorelabs Freelancer';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'settings' AND column_name = 'system_tagline') THEN
        ALTER TABLE settings ADD COLUMN system_tagline TEXT DEFAULT 'Freelancer Management System';
    END IF;
END $$;

-- ============================================
-- 11. VERIFICATION MESSAGES
-- ============================================

DO $$ 
BEGIN
    RAISE NOTICE 'Techcorelabs Freelancer upgrade completed successfully!';
    RAISE NOTICE '- Multi-role system enabled (users can be admin + tasker)';
    RAISE NOTICE '- Project assignees table created';
    RAISE NOTICE '- Assignee invoices system created';
    RAISE NOTICE '- Project financials tracking added';
    RAISE NOTICE '- Multi-project client invoices enabled';
    RAISE NOTICE '- Auto-invoice creation on 100%% completion enabled';
    RAISE NOTICE '- Branding settings added';
END $$;
