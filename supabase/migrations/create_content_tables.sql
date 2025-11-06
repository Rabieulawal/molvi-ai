/*
  # Molvi AI Initial Schema
  This migration creates the initial tables for the Molvi AI application,
  migrating the structure from the original MongoDB collections to Supabase.

  ## Tables Created:
  1. `fiqhs`: For Islamic rulings.
  2. `duas`: For supplications.
  3. `categories`: To organize YouTube videos.
  4. `youtube_videos`: To store video information.

  ## Security:
  - Row Level Security (RLS) is enabled on all tables.
  - Public users (`anon`) have read-only (`SELECT`) access.
  - Authenticated users (i.e., the admin) have full CRUD (`ALL`) access.
    The server will use the service_role key to perform these actions.
*/

-- Language ENUM Type
CREATE TYPE public.language_enum AS ENUM ('en', 'ur', 'ar');

-- 1. Fiqhs Table
CREATE TABLE IF NOT EXISTS public.fiqhs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    topic text NOT NULL,
    question text NOT NULL,
    answer text NOT NULL,
    language public.language_enum NOT NULL DEFAULT 'en',
    created_at timestamptz DEFAULT now()
);
COMMENT ON TABLE public.fiqhs IS 'Stores Islamic rulings (Fiqh).';

-- 2. Duas Table
CREATE TABLE IF NOT EXISTS public.duas (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    arabic text NOT NULL,
    transliteration text NOT NULL,
    translation text NOT NULL,
    language public.language_enum NOT NULL DEFAULT 'en',
    created_at timestamptz DEFAULT now()
);
COMMENT ON TABLE public.duas IS 'Stores supplications (Duas).';

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE,
    created_at timestamptz DEFAULT now()
);
COMMENT ON TABLE public.categories IS 'Categories for organizing YouTube videos.';

-- 4. YouTube Videos Table
CREATE TABLE IF NOT EXISTS public.youtube_videos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    video_id text NOT NULL UNIQUE,
    category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
    created_at timestamptz DEFAULT now()
);
COMMENT ON TABLE public.youtube_videos IS 'Stores information about YouTube videos.';
CREATE INDEX IF NOT EXISTS idx_youtube_videos_category_id ON public.youtube_videos(category_id);


-- 5. Enable RLS and Define Policies
-- Fiqhs
ALTER TABLE public.fiqhs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read fiqhs" ON public.fiqhs FOR SELECT TO anon USING (true);
CREATE POLICY "Admins can manage fiqhs" ON public.fiqhs FOR ALL TO authenticated USING (true);

-- Duas
ALTER TABLE public.duas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read duas" ON public.duas FOR SELECT TO anon USING (true);
CREATE POLICY "Admins can manage duas" ON public.duas FOR ALL TO authenticated USING (true);

-- Categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read categories" ON public.categories FOR SELECT TO anon USING (true);
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL TO authenticated USING (true);

-- YouTube Videos
ALTER TABLE public.youtube_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read youtube_videos" ON public.youtube_videos FOR SELECT TO anon USING (true);
CREATE POLICY "Admins can manage youtube_videos" ON public.youtube_videos FOR ALL TO authenticated USING (true);
