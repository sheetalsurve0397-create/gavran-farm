-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Owner email allowlist (not reachable from the app)
CREATE TABLE public.owner_emails (email text PRIMARY KEY);
GRANT ALL ON public.owner_emails TO service_role;
ALTER TABLE public.owner_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.owner_emails (email) VALUES ('sheetalsurve0397@gmail.com');

CREATE OR REPLACE FUNCTION public.grant_owner_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL
     AND EXISTS (SELECT 1 FROM public.owner_emails WHERE lower(email) = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_owner_role
AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.grant_owner_role();

-- Reviews
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  place text NOT NULL CHECK (char_length(btrim(place)) BETWEEN 1 AND 80),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL CHECK (char_length(btrim(comment)) BETWEEN 1 AND 1000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone reads approved reviews" ON public.reviews FOR SELECT TO anon, authenticated
  USING (status = 'approved');
CREATE POLICY "Owner reads all reviews" ON public.reviews FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Anyone submits a pending review" ON public.reviews FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'pending');
CREATE POLICY "Owner updates reviews" ON public.reviews FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owner deletes reviews" ON public.reviews FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX reviews_status_created_idx ON public.reviews (status, created_at DESC);

-- Visitor counter
CREATE TABLE public.site_stats (
  id smallint PRIMARY KEY CHECK (id = 1),
  visitors bigint NOT NULL DEFAULT 0
);
GRANT ALL ON public.site_stats TO service_role;
ALTER TABLE public.site_stats ENABLE ROW LEVEL SECURITY;
INSERT INTO public.site_stats (id, visitors) VALUES (1, 0);

CREATE OR REPLACE FUNCTION public.record_visit()
RETURNS bigint LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.site_stats SET visitors = visitors + 1 WHERE id = 1 RETURNING visitors
$$;

CREATE OR REPLACE FUNCTION public.get_visitor_count()
RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT visitors FROM public.site_stats WHERE id = 1
$$;

REVOKE ALL ON FUNCTION public.record_visit() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_visitor_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_visit() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_visitor_count() TO anon, authenticated;