-- Migration: Add Customer Feedback Feature
-- Created: 2025-01-07
-- Description: Creates customer feedback table with status enum and related indexes/triggers

-- Create feedback status enum
CREATE TYPE feedback_status AS ENUM ('new', 'reviewed', 'addressed', 'archived');

-- Create customer feedback table
CREATE TABLE customer_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    email VARCHAR(255),
    overall_experience INTEGER NOT NULL CHECK (overall_experience >= 1 AND overall_experience <= 10),
    liked_most TEXT,
    services_used TEXT[] DEFAULT '{}',
    service_ratings JSONB DEFAULT '{}',
    improvement_area VARCHAR(255),
    status feedback_status DEFAULT 'new',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_customer_feedback_status ON customer_feedback(status);
CREATE INDEX idx_customer_feedback_created_at ON customer_feedback(created_at DESC);
CREATE INDEX idx_customer_feedback_email ON customer_feedback(email);

-- Create trigger function for automatic updated_at timestamp
CREATE OR REPLACE FUNCTION update_customer_feedback_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at on customer_feedback
CREATE TRIGGER trigger_update_customer_feedback_updated_at
    BEFORE UPDATE ON customer_feedback
    FOR EACH ROW
    EXECUTE FUNCTION update_customer_feedback_updated_at();

-- Add comments for documentation
COMMENT ON TABLE customer_feedback IS 'Stores customer feedback submissions with ratings and status tracking';
COMMENT ON COLUMN customer_feedback.overall_experience IS 'Overall experience rating from 1-10';
COMMENT ON COLUMN customer_feedback.services_used IS 'Array of services the customer used';
COMMENT ON COLUMN customer_feedback.service_ratings IS 'JSON object containing individual service ratings';
COMMENT ON COLUMN customer_feedback.status IS 'Current status of the feedback: new, reviewed, addressed, or archived';
