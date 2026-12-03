CREATE TABLE public.farm_data (
  user_id uuid PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farm_data TO authenticated;
GRANT ALL ON public.farm_data TO service_role;
ALTER TABLE public.farm_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmer reads own data" ON public.farm_data FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Farmer inserts own data" ON public.farm_data FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Farmer updates own data" ON public.farm_data FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Farmer deletes own data" ON public.farm_data FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.early_access_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 20),
  village text NOT NULL DEFAULT '' CHECK (char_length(village) <= 100),
  plan text NOT NULL CHECK (plan IN ('monthly','yearly')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.early_access_leads TO anon, authenticated;
GRANT SELECT, DELETE ON public.early_access_leads TO authenticated;
GRANT ALL ON public.early_access_leads TO service_role;
ALTER TABLE public.early_access_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone requests early access" ON public.early_access_leads FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Owner reads leads" ON public.early_access_leads FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owner deletes leads" ON public.early_access_leads FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));