DROP POLICY IF EXISTS "Anyone requests early access" ON public.early_access_leads;
CREATE POLICY "Anyone requests early access" ON public.early_access_leads
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(name)) BETWEEN 1 AND 100
  AND phone ~ '^[0-9+ ]{10,14}$'
  AND char_length(village) <= 100
  AND plan IN ('monthly', 'yearly')
);