-- Create settings table if it doesn't exist
CREATE TABLE IF NOT EXISTS settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- Company settings
    name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    website VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100),
    logo TEXT,
    
    -- Invoice settings
    default_tax_rate DECIMAL(5,2) DEFAULT 10.00,
    default_payment_terms INTEGER DEFAULT 30,
    auto_send_reminders BOOLEAN DEFAULT TRUE,
    reminder_days_before INTEGER DEFAULT 7,
    late_fee_percentage DECIMAL(5,2) DEFAULT 5.00,
    currency VARCHAR(10) DEFAULT 'USD',
    invoice_prefix VARCHAR(10) DEFAULT 'INV',
    quote_prefix VARCHAR(10) DEFAULT 'QT',
    receipt_prefix VARCHAR(10) DEFAULT 'RPT',
    
    -- Email settings
    smtp_host VARCHAR(255),
    smtp_port INTEGER DEFAULT 587,
    smtp_user VARCHAR(255),
    smtp_password VARCHAR(255),
    from_email VARCHAR(255),
    from_name VARCHAR(255),
    enable_email_notifications BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create updated_at trigger if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if it exists
DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;

-- Create trigger
CREATE TRIGGER update_settings_updated_at
BEFORE UPDATE ON settings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Insert default settings if none exist
INSERT INTO settings (
    name, email, phone, website, address, city, state, zip_code, country,
    default_tax_rate, default_payment_terms, currency, invoice_prefix, quote_prefix, receipt_prefix,
    from_email, from_name
)
SELECT 
    'Techcore Labs', 'info@techcorelabs.com', '+1 (555) 123-4567', 'https://techcorelabs.com',
    '123 Tech Street', 'San Francisco', 'CA', '94105', 'United States',
    10.00, 30, 'USD', 'INV', 'QT', 'RPT',
    'noreply@techcorelabs.com', 'Techcore Labs'
WHERE NOT EXISTS (SELECT 1 FROM settings);

-- Enable RLS
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY settings_select_policy ON settings
    FOR SELECT USING (true);

CREATE POLICY settings_insert_policy ON settings
    FOR INSERT WITH CHECK (
        auth.role() = 'authenticated' AND 
        (SELECT count(*) FROM settings) = 0
    );

CREATE POLICY settings_update_policy ON settings
    FOR UPDATE USING (
        auth.role() = 'authenticated'
    );
