-- KYC System Migration
-- This migration adds the KYC (Know Your Customer) system for collecting detailed client information

-- Create KYC status enum
DO $$ BEGIN
    CREATE TYPE kyc_status AS ENUM ('pending', 'submitted', 'reviewed', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create domain preference enum
DO $$ BEGIN
    CREATE TYPE domain_extension AS ENUM ('com', 'org', 'co.ke', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create hosting preference enum
DO $$ BEGIN
    CREATE TYPE hosting_preference AS ENUM ('self_hosted', 'techcore_hosted');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create KYC requests table (for admin to generate links)
CREATE TABLE IF NOT EXISTS kyc_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    generated_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL, -- Unique token for the public form link
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    status kyc_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create KYC submissions table (stores the actual form data)
CREATE TABLE IF NOT EXISTS kyc_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kyc_request_id UUID NOT NULL REFERENCES kyc_requests(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    
    -- Contact & Address Information
    business_name VARCHAR(255) NOT NULL,
    primary_contact_person VARCHAR(255) NOT NULL,
    designation_role VARCHAR(255),
    email_address VARCHAR(255),
    phone_number VARCHAR(50),
    physical_address TEXT,
    postal_address TEXT,
    social_media_handles JSONB, -- Store as JSON: {"tiktok": "handle", "instagram": "handle"}
    
    -- Background Information
    background_description TEXT,
    
    -- Services/Projects
    services_offered JSONB, -- Array of services: ["service1", "service2", "service3"]
    
    -- Achievements & Statistics
    achievements_statistics TEXT,
    
    -- Branding Materials (file paths/URLs)
    logo_url VARCHAR(500),
    photos_urls JSONB, -- Array of photo URLs
    branded_materials JSONB, -- Array of material URLs/descriptions
    
    -- Content & Stories
    has_content_stories BOOLEAN DEFAULT false,
    content_links JSONB, -- Array of links to content
    
    -- Mission, Vision, Values
    mission_statement TEXT,
    vision_statement TEXT,
    core_values JSONB, -- Array of core values
    
    -- Domain Preferences
    preferred_domain_name VARCHAR(255),
    preferred_domain_extension domain_extension DEFAULT 'com',
    domain_extension_other VARCHAR(50), -- If 'other' is selected
    
    -- Hosting Details
    hosting_preference hosting_preference DEFAULT 'techcore_hosted',
    hosting_credentials JSONB, -- Store login credentials if self-hosted
    
    -- Point of Contact
    poc_full_name VARCHAR(255),
    poc_phone_email VARCHAR(255),
    poc_position_role VARCHAR(255),
    
    -- Website Management
    has_management_team BOOLEAN DEFAULT false,
    management_team_details JSONB, -- Array of team member details
    wants_maintenance_package BOOLEAN DEFAULT false,
    
    -- Colors & Theme
    primary_color VARCHAR(50),
    secondary_color VARCHAR(50),
    accent_color VARCHAR(50),
    background_color VARCHAR(50),
    visual_theme VARCHAR(255), -- e.g., "modern", "classic", "minimalist", "vibrant"
    
    -- Website Objectives
    objectives JSONB, -- Array of selected objectives
    
    -- Additional Notes
    additional_notes TEXT,
    special_features JSONB, -- Array of requested features
    
    -- Submission metadata
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_kyc_requests_client_id ON kyc_requests(client_id);
CREATE INDEX IF NOT EXISTS idx_kyc_requests_token ON kyc_requests(token);
CREATE INDEX IF NOT EXISTS idx_kyc_requests_status ON kyc_requests(status);
CREATE INDEX IF NOT EXISTS idx_kyc_requests_expires_at ON kyc_requests(expires_at);

CREATE INDEX IF NOT EXISTS idx_kyc_submissions_kyc_request_id ON kyc_submissions(kyc_request_id);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_client_id ON kyc_submissions(client_id);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_submitted_at ON kyc_submissions(submitted_at);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_kyc_requests_updated_at
    BEFORE UPDATE ON kyc_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kyc_submissions_updated_at
    BEFORE UPDATE ON kyc_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Add RLS (Row Level Security) policies
ALTER TABLE kyc_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_submissions ENABLE ROW LEVEL SECURITY;

-- Policy for kyc_requests: Users can only see requests they generated or are admins
CREATE POLICY "Users can view their own KYC requests" ON kyc_requests
    FOR SELECT USING (
        generated_by = auth.uid() OR 
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND ('superadmin' = ANY(users.roles) OR 'admin' = ANY(users.roles))
        )
    );

CREATE POLICY "Users can create KYC requests" ON kyc_requests
    FOR INSERT WITH CHECK (generated_by = auth.uid());

CREATE POLICY "Users can update their own KYC requests" ON kyc_requests
    FOR UPDATE USING (
        generated_by = auth.uid() OR 
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND ('superadmin' = ANY(users.roles) OR 'admin' = ANY(users.roles))
        )
    );

-- Policy for kyc_submissions: Public can insert (for form submission), authenticated users can view
CREATE POLICY "Anyone can submit KYC forms" ON kyc_submissions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can view KYC submissions" ON kyc_submissions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND ('superadmin' = ANY(users.roles) OR 'admin' = ANY(users.roles) OR 'user' = ANY(users.roles))
        )
    );

CREATE POLICY "Admins can update KYC submissions" ON kyc_submissions
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND ('superadmin' = ANY(users.roles) OR 'admin' = ANY(users.roles))
        )
    );

-- Add comments for documentation
COMMENT ON TABLE kyc_requests IS 'Stores KYC form requests generated by admin users for specific clients';
COMMENT ON TABLE kyc_submissions IS 'Stores the actual KYC form submissions from clients';
COMMENT ON COLUMN kyc_requests.token IS 'Unique token used in the public form URL';
COMMENT ON COLUMN kyc_requests.expires_at IS 'When the KYC form link expires (default 30 days)';
COMMENT ON COLUMN kyc_submissions.social_media_handles IS 'JSON object storing social media platform handles';
COMMENT ON COLUMN kyc_submissions.services_offered IS 'JSON array of services/projects offered';
COMMENT ON COLUMN kyc_submissions.core_values IS 'JSON array of core values';
COMMENT ON COLUMN kyc_submissions.objectives IS 'JSON array of website objectives';
COMMENT ON COLUMN kyc_submissions.special_features IS 'JSON array of requested special features';
