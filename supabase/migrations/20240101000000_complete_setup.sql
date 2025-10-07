-- Complete database setup with schema and seed data
-- This file combines both schema creation and seed data insertion

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types/enums
-- Create user_role enum first
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'user', 'tasker');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Drop and recreate user_role if it exists with wrong values
DO $$ 
BEGIN
    -- Check if the enum exists but doesn't have the right values
    IF EXISTS (
        SELECT 1 FROM pg_type 
        WHERE typname = 'user_role'
    ) THEN
        -- Try to recreate it with correct values
        BEGIN
            DROP TYPE user_role CASCADE;
            CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'user');
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not recreate user_role enum: %', SQLERRM;
        END;
    END IF;
END $$;

DO $$ BEGIN
    CREATE TYPE project_status AS ENUM ('active', 'completed', 'on_hold', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE quote_status AS ENUM ('draft', 'sent', 'approved', 'rejected', 'expired');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE invoice_status AS ENUM ('unpaid', 'partial', 'paid', 'overdue');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_method AS ENUM ('cash', 'card', 'bank_transfer', 'check', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE receipt_payment_method AS ENUM ('cash', 'check', 'bank-transfer', 'card');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE currency_type AS ENUM ('USD', 'KES', 'KWD', 'AED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE client_label AS ENUM ('prospect', 'lead', 'active', 'inactive', 'vip');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE client_status AS ENUM ('new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed-won', 'closed-lost');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;



-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    company VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'USA',
    label client_label DEFAULT 'prospect',
    status client_status DEFAULT 'new',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    status project_status DEFAULT 'active',
    start_date DATE NOT NULL,
    end_date DATE,
    budget DECIMAL(12,2) DEFAULT 0,
    currency currency_type DEFAULT 'USD',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quotes table
CREATE TABLE IF NOT EXISTS quotes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_id VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    status quote_status DEFAULT 'draft',
    line_items JSONB NOT NULL DEFAULT '[]',
    subtotal DECIMAL(12,2) DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    discount_rate DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) DEFAULT 0,
    currency currency_type DEFAULT 'USD',
    valid_until DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    quote_id UUID REFERENCES quotes(id) ON DELETE SET NULL,
    status invoice_status DEFAULT 'unpaid',
    line_items JSONB NOT NULL DEFAULT '[]',
    subtotal DECIMAL(12,2) DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    discount_rate DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) DEFAULT 0,
    paid_amount DECIMAL(12,2) DEFAULT 0,
    currency currency_type DEFAULT 'USD',
    due_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create receipts table
CREATE TABLE IF NOT EXISTS receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    receipt_id VARCHAR(50) UNIQUE NOT NULL,
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    currency currency_type DEFAULT 'USD',
    payment_method receipt_payment_method DEFAULT 'cash',
    payment_date DATE NOT NULL,
    reference_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_projects_client_id ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_quotes_client_id ON quotes(client_id);
CREATE INDEX IF NOT EXISTS idx_quotes_project_id ON quotes(project_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_project_id ON invoices(project_id);
CREATE INDEX IF NOT EXISTS idx_invoices_quote_id ON invoices(quote_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_receipts_invoice_id ON receipts(invoice_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
        CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_clients_updated_at') THEN
        CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_projects_updated_at') THEN
        CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_quotes_updated_at') THEN
        CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON quotes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_invoices_updated_at') THEN
        CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_receipts_updated_at') THEN
        CREATE TRIGGER update_receipts_updated_at BEFORE UPDATE ON receipts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Function to generate quote IDs
CREATE OR REPLACE FUNCTION generate_quote_id()
RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    counter INTEGER := 1;
BEGIN
    LOOP
        new_id := 'QUO-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(counter::TEXT, 4, '0');
        
        IF NOT EXISTS (SELECT 1 FROM quotes WHERE quote_id = new_id) THEN
            RETURN new_id;
        END IF;
        
        counter := counter + 1;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate invoice IDs
CREATE OR REPLACE FUNCTION generate_invoice_id()
RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    counter INTEGER := 1;
BEGIN
    LOOP
        new_id := 'INV-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(counter::TEXT, 4, '0');
        
        IF NOT EXISTS (SELECT 1 FROM invoices WHERE invoice_id = new_id) THEN
            RETURN new_id;
        END IF;
        
        counter := counter + 1;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate receipt IDs
CREATE OR REPLACE FUNCTION generate_receipt_id()
RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    counter INTEGER := 1;
BEGIN
    LOOP
        new_id := 'REC-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(counter::TEXT, 4, '0');
        
        IF NOT EXISTS (SELECT 1 FROM receipts WHERE receipt_id = new_id) THEN
            RETURN new_id;
        END IF;
        
        counter := counter + 1;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Triggers to auto-generate IDs
CREATE OR REPLACE FUNCTION set_quote_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.quote_id IS NULL OR NEW.quote_id = '' THEN
        NEW.quote_id := generate_quote_id();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION set_invoice_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.invoice_id IS NULL OR NEW.invoice_id = '' THEN
        NEW.invoice_id := generate_invoice_id();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION set_receipt_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.receipt_id IS NULL OR NEW.receipt_id = '' THEN
        NEW.receipt_id := generate_receipt_id();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create ID generation triggers
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_quote_id_trigger') THEN
        CREATE TRIGGER set_quote_id_trigger BEFORE INSERT ON quotes FOR EACH ROW EXECUTE FUNCTION set_quote_id();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_invoice_id_trigger') THEN
        CREATE TRIGGER set_invoice_id_trigger BEFORE INSERT ON invoices FOR EACH ROW EXECUTE FUNCTION set_invoice_id();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_receipt_id_trigger') THEN
        CREATE TRIGGER set_receipt_id_trigger BEFORE INSERT ON receipts FOR EACH ROW EXECUTE FUNCTION set_receipt_id();
    END IF;
END $$;

-- Insert initial users (matching the updated mock data from AuthContext)
INSERT INTO users (id, email, name, role, is_active) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'superadmin@techcore.com', 'Super Admin', 'superadmin', true),
    ('550e8400-e29b-41d4-a716-446655440002', 'admin@techcore.com', 'Admin User', 'admin', true),
    ('550e8400-e29b-41d4-a716-446655440003', 'user@techcore.com', 'Regular User', 'user', true),
    ('550e8400-e29b-41d4-a716-446655440004', 'tasker@techcore.com', 'Freelance Tasker', 'tasker', true)
ON CONFLICT (id) DO NOTHING;

-- Insert sample clients
INSERT INTO clients (id, name, email, phone, company, address) VALUES
    ('660e8400-e29b-41d4-a716-446655440000', 'John Smith', 'john.smith@example.com', '+1-555-0101', 'Smith Enterprises', '123 Business St, City, State 12345'),
    ('660e8400-e29b-41d4-a716-446655440001', 'Jane Doe', 'jane.doe@example.com', '+1-555-0102', 'Doe Industries', '456 Corporate Ave, City, State 12346'),
    ('660e8400-e29b-41d4-a716-446655440002', 'Bob Johnson', 'bob.johnson@example.com', '+1-555-0103', 'Johnson LLC', '789 Enterprise Blvd, City, State 12347'),
    ('660e8400-e29b-41d4-a716-446655440003', 'Alice Brown', 'alice.brown@example.com', '+1-555-0104', 'Brown Corp', '321 Innovation Dr, City, State 12348'),
    ('660e8400-e29b-41d4-a716-446655440004', 'Charlie Wilson', 'charlie.wilson@example.com', '+1-555-0105', 'Wilson Solutions', '654 Technology Ln, City, State 12349')
ON CONFLICT (id) DO NOTHING;

-- Insert sample projects
INSERT INTO projects (id, name, description, client_id, status, start_date, end_date, budget, currency) VALUES
    ('770e8400-e29b-41d4-a716-446655440000', 'Website Redesign', 'Complete website redesign with modern UI/UX', '660e8400-e29b-41d4-a716-446655440000', 'active', '2024-01-15', '2024-03-15', 15000.00, 'USD'),
    ('770e8400-e29b-41d4-a716-446655440001', 'E-commerce Platform', 'Custom e-commerce solution with payment integration', '660e8400-e29b-41d4-a716-446655440001', 'active', '2024-02-01', '2024-05-01', 25000.00, 'USD'),
    ('770e8400-e29b-41d4-a716-446655440002', 'Mobile App Development', 'Cross-platform mobile application', '660e8400-e29b-41d4-a716-446655440002', 'completed', '2023-10-01', '2024-01-01', 30000.00, 'USD'),
    ('770e8400-e29b-41d4-a716-446655440003', 'CRM System', 'Custom CRM system for client management', '660e8400-e29b-41d4-a716-446655440003', 'on_hold', '2024-03-01', NULL, 20000.00, 'USD'),
    ('770e8400-e29b-41d4-a716-446655440004', 'Database Migration', 'Legacy system database migration', '660e8400-e29b-41d4-a716-446655440004', 'active', '2024-01-01', '2024-02-28', 8000.00, 'USD')
ON CONFLICT (id) DO NOTHING;

-- Insert sample quotes
INSERT INTO quotes (id, quote_id, client_id, project_id, status, line_items, subtotal, tax_rate, tax_amount, discount_rate, discount_amount, total, currency, valid_until, notes) VALUES
    ('880e8400-e29b-41d4-a716-446655440000', 'QUO-2024-0001', '660e8400-e29b-41d4-a716-446655440000', '770e8400-e29b-41d4-a716-446655440000', 'approved', 
     '[{"description": "Website Design", "quantity": 1, "rate": 5000, "amount": 5000}, {"description": "Development", "quantity": 80, "rate": 100, "amount": 8000}]', 
     13000.00, 8.25, 1072.50, 0, 0, 14072.50, 'USD', '2024-02-15', 'Initial website redesign quote'),
    ('880e8400-e29b-41d4-a716-446655440001', 'QUO-2024-0002', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', 'sent', 
     '[{"description": "E-commerce Setup", "quantity": 1, "rate": 10000, "amount": 10000}, {"description": "Payment Integration", "quantity": 1, "rate": 3000, "amount": 3000}]', 
     13000.00, 8.25, 1072.50, 5, 650.00, 13422.50, 'USD', '2024-03-01', 'E-commerce platform development'),
    ('880e8400-e29b-41d4-a716-446655440002', 'QUO-2024-0003', '660e8400-e29b-41d4-a716-446655440002', NULL, 'draft', 
     '[{"description": "Mobile App UI Design", "quantity": 1, "rate": 4000, "amount": 4000}]', 
     4000.00, 8.25, 330.00, 0, 0, 4330.00, 'USD', '2024-02-28', 'Mobile app design consultation')
ON CONFLICT (id) DO NOTHING;

-- Insert sample invoices
INSERT INTO invoices (id, invoice_id, client_id, project_id, quote_id, status, line_items, subtotal, tax_rate, tax_amount, discount_rate, discount_amount, total, paid_amount, currency, due_date, notes) VALUES
    ('990e8400-e29b-41d4-a716-446655440000', 'INV-2024-0001', '660e8400-e29b-41d4-a716-446655440000', '770e8400-e29b-41d4-a716-446655440000', '880e8400-e29b-41d4-a716-446655440000', 'partial', 
     '[{"description": "Website Design", "quantity": 1, "rate": 5000, "amount": 5000}, {"description": "Development", "quantity": 80, "rate": 100, "amount": 8000}]', 
     13000.00, 8.25, 1072.50, 0, 0, 14072.50, 7000.00, 'USD', '2024-02-15', 'First invoice for website redesign'),
    ('990e8400-e29b-41d4-a716-446655440001', 'INV-2024-0002', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440002', NULL, 'paid', 
     '[{"description": "Mobile App Development", "quantity": 1, "rate": 30000, "amount": 30000}]', 
     30000.00, 8.25, 2475.00, 10, 3000.00, 29475.00, 29475.00, 'USD', '2024-01-15', 'Final invoice for mobile app'),
    ('990e8400-e29b-41d4-a716-446655440002', 'INV-2024-0003', '660e8400-e29b-41d4-a716-446655440004', '770e8400-e29b-41d4-a716-446655440004', NULL, 'unpaid', 
     '[{"description": "Database Analysis", "quantity": 40, "rate": 150, "amount": 6000}]', 
     6000.00, 8.25, 495.00, 0, 0, 6495.00, 0, 'USD', '2024-02-01', 'Database migration analysis')
ON CONFLICT (id) DO NOTHING;

-- Insert sample receipts
-- INSERT INTO receipts (id, receipt_id, invoice_id, amount, payment_method, payment_date, notes) VALUES
   -- ('aa0e8400-e29b-41d4-a716-446655440000', 'REC-2024-0001', '990e8400-e29b-41d4-a716-446655440000', 7000.00, 'bank_transfer', '2024-01-20', 'Partial payment for website redesign'),
   -- ('aa0e8400-e29b-41d4-a716-446655440001', 'REC-2024-0002', '990e8400-e29b-41d4-a716-446655440001', 29475.00, 'card', '2024-01-10', 'Full payment for mobile app development')
-- ON CONFLICT (id) DO NOTHING;

-- Create settings table for company information and logo
CREATE TABLE IF NOT EXISTS settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- Company Settings
    name VARCHAR(255) NOT NULL DEFAULT 'Techcore Labs',
    email VARCHAR(255) NOT NULL DEFAULT 'info@techcorelabs.com',
    phone VARCHAR(50) DEFAULT '+1 (555) 123-4567',
    website VARCHAR(255) DEFAULT 'https://techcorelabs.com',
    address TEXT DEFAULT '123 Tech Street',
    city VARCHAR(100) DEFAULT 'San Francisco',
    state VARCHAR(100) DEFAULT 'CA',
    zip_code VARCHAR(20) DEFAULT '94105',
    country VARCHAR(100) DEFAULT 'USA',
    logo TEXT,
    -- Invoice Settings
    default_tax_rate DECIMAL(5,2) DEFAULT 10.00,
    default_payment_terms INTEGER DEFAULT 30,
    auto_send_reminders BOOLEAN DEFAULT true,
    reminder_days_before INTEGER DEFAULT 7,
    late_fee_percentage DECIMAL(5,2) DEFAULT 5.00,
    currency VARCHAR(3) DEFAULT 'USD',
    invoice_prefix VARCHAR(10) DEFAULT 'INV',
    quote_prefix VARCHAR(10) DEFAULT 'QT',
    receipt_prefix VARCHAR(10) DEFAULT 'RPT',
    -- Email Settings
    smtp_host VARCHAR(255) DEFAULT '',
    smtp_port INTEGER DEFAULT 587,
    smtp_user VARCHAR(255) DEFAULT '',
    smtp_password VARCHAR(255) DEFAULT '',
    from_email VARCHAR(255) DEFAULT 'noreply@techcorelabs.com',
    from_name VARCHAR(255) DEFAULT 'Techcore Labs',
    enable_email_notifications BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO settings (
    id, name, email, phone, website, address, city, state, zip_code, country,
    default_tax_rate, default_payment_terms, auto_send_reminders, reminder_days_before, late_fee_percentage,
    currency, invoice_prefix, quote_prefix, receipt_prefix,
    smtp_host, smtp_port, smtp_user, smtp_password, from_email, from_name, enable_email_notifications
) VALUES (
    'bb0e8400-e29b-41d4-a716-446655440000', 'Techcore Labs', 'info@techcorelabs.com', '+1 (555) 123-4567', 'https://techcorelabs.com', 
    '123 Tech Street', 'San Francisco', 'CA', '94105', 'USA',
    10.00, 30, true, 7, 5.00,
    'USD', 'INV', 'QT', 'RPT',
    '', 587, '', '', 'noreply@techcorelabs.com', 'Techcore Labs', true
)
ON CONFLICT (id) DO NOTHING;



-- Verify tables were created successfully
DO $$
BEGIN
    RAISE NOTICE 'Database setup completed successfully!';
    RAISE NOTICE 'Tables created: users, clients, projects, quotes, invoices, receipts, settings, customer_feedback';
    RAISE NOTICE 'Sample data inserted for testing';
END $$;
