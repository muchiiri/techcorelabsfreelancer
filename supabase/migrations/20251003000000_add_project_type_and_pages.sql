-- Add project_type enum and number_of_pages field to projects table

-- Create project_type enum
DO $$ BEGIN
    CREATE TYPE project_type AS ENUM (
        'website', 
        'exam', 
        'report', 
        'quiz', 
        'system', 
        'seo', 
        'hosting', 
        'emails'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add project_type and number_of_pages columns to projects table
ALTER TABLE projects 
    ADD COLUMN IF NOT EXISTS project_type project_type,
    ADD COLUMN IF NOT EXISTS number_of_pages INTEGER DEFAULT 0;

-- Create index for project_type for better query performance
CREATE INDEX IF NOT EXISTS idx_projects_project_type ON projects(project_type);

-- Update existing projects with random project types and page counts (for demo purposes)
DO $$ 
DECLARE
    project_record RECORD;
    project_types TEXT[] := ARRAY['website', 'exam', 'report', 'quiz', 'system', 'seo', 'hosting', 'emails'];
    random_type TEXT;
    random_pages INTEGER;
BEGIN
    FOR project_record IN SELECT id FROM projects LOOP
        -- Select a random project type
        random_type := project_types[floor(random() * array_length(project_types, 1) + 1)];
        
        -- Generate a random number of pages between 1 and 50
        random_pages := floor(random() * 50) + 1;
        
        -- Update the project
        UPDATE projects 
        SET 
            project_type = random_type::project_type,
            number_of_pages = random_pages
        WHERE id = project_record.id;
    END LOOP;
END $$;

-- Add verification message
DO $$ 
BEGIN
    RAISE NOTICE 'Project type and number of pages fields added successfully!';
    RAISE NOTICE '- project_type enum created with website, exam, report, quiz, system, seo, hosting, emails';
    RAISE NOTICE '- number_of_pages field added to projects table';
    RAISE NOTICE '- Existing projects updated with random types and page counts';
END $$;
