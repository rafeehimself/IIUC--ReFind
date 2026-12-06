-- ==========================================
-- IIUC ReFind - Complete Supabase SQL Setup
-- ==========================================

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name text,
  student_id text,
  department text DEFAULT 'CSE',
  phone text,
  avatar_url text,
  role text DEFAULT 'student',
  created_at timestamptz DEFAULT now()
);

-- 2. ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type text CHECK (type IN ('lost', 'found')) NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  location text NOT NULL,
  date_occurred date,
  description text,
  contact_info text,
  image_url text,
  status text DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at timestamptz DEFAULT now()
);

-- 3. CLAIMS TABLE
CREATE TABLE IF NOT EXISTS public.claims (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id uuid REFERENCES public.items(id) ON DELETE CASCADE NOT NULL,
  claimant_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  proof_description text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz DEFAULT now()
);

-- 4. AUTO STUDENT ID TRIGGER (Extracts prefix from email)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, student_id, department, phone)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    UPPER(COALESCE(new.raw_user_meta_data->>'student_id', split_part(new.email, '@', 1))),
    COALESCE(new.raw_user_meta_data->>'department', 'CSE'),
    COALESCE(new.raw_user_meta_data->>'phone', 'Not Provided')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 5. ADMIN HELPER FUNCTION (Prevents RLS Infinite Recursion)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- 6. ROW-LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- Items Policies
CREATE POLICY "Items are viewable by everyone" ON public.items FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert items" ON public.items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own items" ON public.items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own items" ON public.items FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all items" ON public.items FOR ALL USING (public.is_admin());

-- Claims Policies
CREATE POLICY "Users can view relevant claims" ON public.claims FOR SELECT USING (
  auth.uid() = claimant_id OR
  EXISTS (SELECT 1 FROM public.items WHERE id = item_id AND user_id = auth.uid())
);
CREATE POLICY "Authenticated users can submit claims" ON public.claims FOR INSERT WITH CHECK (auth.uid() = claimant_id);
CREATE POLICY "Item owners can update claims" ON public.claims FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.items WHERE id = item_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can manage all claims" ON public.claims FOR ALL USING (public.is_admin());
