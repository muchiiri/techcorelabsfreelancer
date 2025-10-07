-- Insert initial users (matching the mock data from AuthContext)
INSERT INTO users (id, email, name, roles, is_active) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'superadmin@techcore.com', 'Super Admin', ARRAY['superadmin']::user_role[], true),
    ('550e8400-e29b-41d4-a716-446655440002', 'admin@techcore.com', 'Admin User', ARRAY['admin']::user_role[], true),
    ('550e8400-e29b-41d4-a716-446655440003', 'user@techcore.com', 'Regular User', ARRAY['user']::user_role[], true),
    ('550e8400-e29b-41d4-a716-446655440004', 'tasker@techcore.com', 'Freelance Tasker', ARRAY['tasker']::user_role[], true),
    ('550e8400-e29b-41d4-a716-446655440005', 'admintasker@techcore.com', 'Admin Tasker', ARRAY['admin', 'tasker']::user_role[], true)
ON CONFLICT (email) DO NOTHING;

-- Insert sample clients
INSERT INTO clients (id, name, email, phone, company, address) VALUES
    ('660e8400-e29b-41d4-a716-446655440000', 'John Smith', 'john.smith@example.com', '+1-555-0101', 'Smith Enterprises', '123 Business St, City, State 12345'),
    ('660e8400-e29b-41d4-a716-446655440001', 'Jane Doe', 'jane.doe@example.com', '+1-555-0102', 'Doe Industries', '456 Corporate Ave, City, State 12346'),
    ('660e8400-e29b-41d4-a716-446655440002', 'Bob Johnson', 'bob.johnson@example.com', '+1-555-0103', 'Johnson LLC', '789 Enterprise Blvd, City, State 12347'),
    ('660e8400-e29b-41d4-a716-446655440003', 'Alice Brown', 'alice.brown@example.com', '+1-555-0104', 'Brown Corp', '321 Innovation Dr, City, State 12348'),
    ('660e8400-e29b-41d4-a716-446655440004', 'Charlie Wilson', 'charlie.wilson@example.com', '+1-555-0105', 'Wilson Solutions', '654 Technology Ln, City, State 12349')
ON CONFLICT (id) DO NOTHING;

-- Insert sample projects
INSERT INTO projects (id, name, description, client_id, status, start_date, end_date, budget) VALUES
    ('770e8400-e29b-41d4-a716-446655440000', 'Website Redesign', 'Complete website redesign with modern UI/UX', '660e8400-e29b-41d4-a716-446655440000', 'active', '2024-01-15', '2024-03-15', 15000.00),
    ('770e8400-e29b-41d4-a716-446655440001', 'E-commerce Platform', 'Custom e-commerce solution with payment integration', '660e8400-e29b-41d4-a716-446655440001', 'active', '2024-02-01', '2024-05-01', 25000.00),
    ('770e8400-e29b-41d4-a716-446655440002', 'Mobile App Development', 'Cross-platform mobile application', '660e8400-e29b-41d4-a716-446655440002', 'completed', '2023-10-01', '2024-01-01', 30000.00),
    ('770e8400-e29b-41d4-a716-446655440003', 'CRM System', 'Custom CRM system for client management', '660e8400-e29b-41d4-a716-446655440003', 'on_hold', '2024-03-01', NULL, 20000.00),
    ('770e8400-e29b-41d4-a716-446655440004', 'Database Migration', 'Legacy system database migration', '660e8400-e29b-41d4-a716-446655440004', 'active', '2024-01-01', '2024-02-28', 8000.00)
ON CONFLICT (id) DO NOTHING;

-- Insert sample quotes
INSERT INTO quotes (id, quote_id, client_id, project_id, status, line_items, subtotal, tax_rate, tax_amount, discount_rate, discount_amount, total, valid_until, notes) VALUES
    ('880e8400-e29b-41d4-a716-446655440000', 'QUO-2024-0001', '660e8400-e29b-41d4-a716-446655440000', '770e8400-e29b-41d4-a716-446655440000', 'approved', 
     '[{"description": "Website Design", "quantity": 1, "rate": 5000, "amount": 5000}, {"description": "Development", "quantity": 80, "rate": 100, "amount": 8000}]', 
     13000.00, 8.25, 1072.50, 0, 0, 14072.50, '2024-02-15', 'Initial website redesign quote'),
    ('880e8400-e29b-41d4-a716-446655440001', 'QUO-2024-0002', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', 'sent', 
     '[{"description": "E-commerce Setup", "quantity": 1, "rate": 10000, "amount": 10000}, {"description": "Payment Integration", "quantity": 1, "rate": 3000, "amount": 3000}]', 
     13000.00, 8.25, 1072.50, 5, 650.00, 13422.50, '2024-03-01', 'E-commerce platform development'),
    ('880e8400-e29b-41d4-a716-446655440002', 'QUO-2024-0003', '660e8400-e29b-41d4-a716-446655440002', NULL, 'draft', 
     '[{"description": "Mobile App UI Design", "quantity": 1, "rate": 4000, "amount": 4000}]', 
     4000.00, 8.25, 330.00, 0, 0, 4330.00, '2024-02-28', 'Mobile app design consultation')
ON CONFLICT (id) DO NOTHING;

-- Insert sample invoices
INSERT INTO invoices (id, invoice_id, client_id, project_id, quote_id, status, line_items, subtotal, tax_rate, tax_amount, discount_rate, discount_amount, total, paid_amount, due_date, notes) VALUES
    ('990e8400-e29b-41d4-a716-446655440000', 'INV-2024-0001', '660e8400-e29b-41d4-a716-446655440000', '770e8400-e29b-41d4-a716-446655440000', '880e8400-e29b-41d4-a716-446655440000', 'partial', 
     '[{"description": "Website Design", "quantity": 1, "rate": 5000, "amount": 5000}, {"description": "Development", "quantity": 80, "rate": 100, "amount": 8000}]', 
     13000.00, 8.25, 1072.50, 0, 0, 14072.50, 7000.00, '2024-02-15', 'First invoice for website redesign'),
    ('990e8400-e29b-41d4-a716-446655440001', 'INV-2024-0002', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440002', NULL, 'paid', 
     '[{"description": "Mobile App Development", "quantity": 1, "rate": 30000, "amount": 30000}]', 
     30000.00, 8.25, 2475.00, 10, 3000.00, 29475.00, 29475.00, '2024-01-15', 'Final invoice for mobile app'),
    ('990e8400-e29b-41d4-a716-446655440002', 'INV-2024-0003', '660e8400-e29b-41d4-a716-446655440004', '770e8400-e29b-41d4-a716-446655440004', NULL, 'unpaid', 
     '[{"description": "Database Analysis", "quantity": 40, "rate": 150, "amount": 6000}]', 
     6000.00, 8.25, 495.00, 0, 0, 6495.00, 0, '2024-02-01', 'Database migration analysis')
ON CONFLICT (id) DO NOTHING;

-- Insert sample receipts
INSERT INTO receipts (id, receipt_id, invoice_id, amount, payment_method, payment_date, notes) VALUES
    ('aa0e8400-e29b-41d4-a716-446655440000', 'REC-2024-0001', '990e8400-e29b-41d4-a716-446655440000', 7000.00, 'bank_transfer', '2024-01-20', 'Partial payment for website redesign'),
    ('aa0e8400-e29b-41d4-a716-446655440001', 'REC-2024-0002', '990e8400-e29b-41d4-a716-446655440001', 29475.00, 'card', '2024-01-10', 'Full payment for mobile app development')
ON CONFLICT (id) DO NOTHING;
