-- Verification script to check if all tables and data exist
-- Run this after the main migration to verify everything is working

-- Check if all tables exist
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE schemaname = 'public' 
    AND tablename IN ('users', 'clients', 'projects', 'quotes', 'invoices', 'receipts')
ORDER BY tablename;

-- Check if enums exist
SELECT 
    t.typname AS enum_name,
    string_agg(e.enumlabel, ', ' ORDER BY e.enumsortorder) AS enum_values
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname IN ('user_role', 'project_status', 'quote_status', 'invoice_status', 'payment_method')
GROUP BY t.typname
ORDER BY t.typname;

-- Check data counts
SELECT 'users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'clients' as table_name, COUNT(*) as record_count FROM clients
UNION ALL
SELECT 'projects' as table_name, COUNT(*) as record_count FROM projects
UNION ALL
SELECT 'quotes' as table_name, COUNT(*) as record_count FROM quotes
UNION ALL
SELECT 'invoices' as table_name, COUNT(*) as record_count FROM invoices
UNION ALL
SELECT 'receipts' as table_name, COUNT(*) as record_count FROM receipts
ORDER BY table_name;

-- Show sample data from each table
SELECT 'Sample Users:' as info;
SELECT email, name, role FROM users LIMIT 3;

SELECT 'Sample Clients:' as info;
SELECT name, email, company FROM clients LIMIT 3;

SELECT 'Sample Projects:' as info;
SELECT name, status, budget FROM projects LIMIT 3;
