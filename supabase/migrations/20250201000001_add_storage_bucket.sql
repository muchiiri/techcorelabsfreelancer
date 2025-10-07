-- Create storage bucket for logos if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('logos', 'logos', true, 5242880, '{image/png,image/jpeg,image/gif,image/webp,image/svg+xml}')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policies for the logos bucket
-- Policy for public read access
CREATE POLICY "Logos Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'logos');

-- Policy for authenticated users to upload/update
CREATE POLICY "Authenticated Users Can Upload Logos"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated'
);

-- Policy for authenticated users to update their own uploads
CREATE POLICY "Authenticated Users Can Update Own Logos"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated'
);

-- Policy for authenticated users to delete their own uploads
CREATE POLICY "Authenticated Users Can Delete Own Logos"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'logos' AND
    auth.role() = 'authenticated'
);
