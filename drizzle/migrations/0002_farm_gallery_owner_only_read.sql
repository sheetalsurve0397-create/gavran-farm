DROP POLICY IF EXISTS "Farm gallery viewing" ON storage.objects;
CREATE POLICY "Farm gallery owner reads" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'farm-gallery' AND public.has_role(auth.uid(), 'admin'::public.app_role));