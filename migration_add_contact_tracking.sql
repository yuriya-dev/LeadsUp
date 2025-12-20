-- Migration Script: Add Contact Tracking Fields to Leads Table
-- Date: 2025-01-15
-- Description: Adds terakhir_kontak and jam_terakhir_kontak fields for tracking when sales contacts leads

-- Add terakhir_kontak (last contact date) field
ALTER TABLE leads 
ADD COLUMN IF NOT EXISTS terakhir_kontak DATE;

-- Add jam_terakhir_kontak (last contact time) field
ALTER TABLE leads 
ADD COLUMN IF NOT EXISTS jam_terakhir_kontak TIME;

-- Add comments to document the fields
COMMENT ON COLUMN leads.terakhir_kontak IS 'Date when sales last contacted this lead (YYYY-MM-DD)';
COMMENT ON COLUMN leads.jam_terakhir_kontak IS 'Time when sales last contacted this lead (HH:MM:SS)';

-- Create index for better query performance on contact date
CREATE INDEX IF NOT EXISTS idx_leads_terakhir_kontak ON leads(terakhir_kontak);

-- Verify the migration
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'leads' 
AND column_name IN ('terakhir_kontak', 'jam_terakhir_kontak')
ORDER BY column_name;

-- Expected output:
-- column_name          | data_type | is_nullable | column_default
-- ---------------------|-----------|-------------|----------------
-- jam_terakhir_kontak  | time      | YES         | NULL
-- terakhir_kontak      | date      | YES         | NULL

-- Verify existing leads have NULL values (as expected)
SELECT 
    COUNT(*) as total_leads,
    COUNT(terakhir_kontak) as leads_with_contact_date,
    COUNT(jam_terakhir_kontak) as leads_with_contact_time
FROM leads;

-- Test query: Find leads that have been contacted
SELECT 
    id,
    nama,
    status_kontak,
    terakhir_kontak,
    jam_terakhir_kontak,
    created_at
FROM leads
WHERE terakhir_kontak IS NOT NULL
ORDER BY terakhir_kontak DESC, jam_terakhir_kontak DESC
LIMIT 10;

-- Test query: Find leads never contacted (should be all existing leads initially)
SELECT 
    COUNT(*) as never_contacted_count
FROM leads
WHERE terakhir_kontak IS NULL;

-- Migration complete!
-- Note: All existing leads will have NULL values for the new fields, which is correct.
-- These fields will be populated when sales agents take action on leads.
