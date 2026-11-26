-- ============================================================================
-- Madar Classroom LMS — Supabase PostgreSQL Schema
-- Run this script inside Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Linked to Supabase Auth users or standalone demo profiles)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name JSONB NOT NULL DEFAULT '{"ar": "", "en": ""}'::jsonb,
  initials JSONB NOT NULL DEFAULT '{"ar": "مد", "en": "MD"}'::jsonb,
  email TEXT UNIQUE NOT NULL,
  default_role TEXT NOT NULL DEFAULT 'student' CHECK (default_role IN ('teacher', 'student')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. COURSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL,
  section JSONB NOT NULL DEFAULT '{"ar": "", "en": ""}'::jsonb,
  subject JSONB NOT NULL DEFAULT '{"ar": "", "en": ""}'::jsonb,
  room JSONB NOT NULL DEFAULT '{"ar": "", "en": ""}'::jsonb,
  theme TEXT NOT NULL DEFAULT 'emerald' CHECK (theme IN ('emerald', 'indigo', 'amber', 'rose', 'slate')),
  meet_link TEXT,
  meet_visible BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  grading_mode TEXT NOT NULL DEFAULT 'total' CHECK (grading_mode IN ('total', 'weighted')),
  grading_scale TEXT NOT NULL DEFAULT 'numeric' CHECK (grading_scale IN ('numeric', 'letter', 'proficiency')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. COURSE MEMBERSHIPS (Teachers & Students)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, profile_id)
);

-- ----------------------------------------------------------------------------
-- 4. STUDENT GROUPS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  name JSONB NOT NULL,
  member_ids UUID[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. GRADING PERIODS & CATEGORIES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.grading_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  name JSONB NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.grading_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  name JSONB NOT NULL,
  weight NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (weight >= 0 AND weight <= 100)
);

-- ----------------------------------------------------------------------------
-- 6. TOPICS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  name JSONB NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. ANNOUNCEMENTS & COMMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('PUBLISHED', 'DRAFT', 'SCHEDULED')),
  scheduled_for TIMESTAMPTZ,
  assignee_ids UUID[],
  content JSONB NOT NULL,
  attachment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.announcement_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  announcement_id UUID NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name JSONB NOT NULL,
  content JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. COURSE WORK (Assignments, Quizzes, Questions, Materials)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_work (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  period_id UUID REFERENCES public.grading_periods(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.grading_categories(id) ON DELETE SET NULL,
  work_type TEXT NOT NULL CHECK (work_type IN ('assignment', 'quiz', 'question', 'material')),
  status TEXT NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('PUBLISHED', 'DRAFT', 'SCHEDULED')),
  scheduled_for TIMESTAMPTZ,
  assignee_ids UUID[],
  title JSONB NOT NULL,
  instructions JSONB NOT NULL DEFAULT '{"ar": "", "en": ""}'::jsonb,
  max_points NUMERIC(6,2) NOT NULL DEFAULT 0,
  due_date DATE,
  attachment TEXT,
  rubric JSONB NOT NULL DEFAULT '[]'::jsonb,
  quiz_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. SUBMISSIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_work_id UUID NOT NULL REFERENCES public.course_work(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  state TEXT NOT NULL DEFAULT 'ASSIGNED' CHECK (state IN ('ASSIGNED', 'TURNED_IN', 'RETURNED', 'MISSING', 'EXCUSED')),
  content TEXT DEFAULT '',
  grade NUMERIC(6,2),
  feedback TEXT DEFAULT '',
  rubric_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  quiz_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  submitted_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_work_id, student_id)
);

-- ----------------------------------------------------------------------------
-- 10. CLOUD DRIVE FILES (Metadata linked to Supabase Storage bucket)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.drive_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  folder TEXT NOT NULL DEFAULT 'lectures' CHECK (folder IN ('lectures', 'templates', 'submissions')),
  size_kb INT NOT NULL DEFAULT 1,
  storage_path TEXT,
  uploaded_by JSONB NOT NULL,
  copy_for_each BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 11. APP SNAPSHOT TABLE (For instant workspace sync with the Clean Architecture client)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.workspace_snapshots (
  workspace_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_memberships_course ON public.course_memberships(course_id);
CREATE INDEX IF NOT EXISTS idx_memberships_profile ON public.course_memberships(profile_id);
CREATE INDEX IF NOT EXISTS idx_course_work_course ON public.course_work(course_id);
CREATE INDEX IF NOT EXISTS idx_course_work_due_date ON public.course_work(due_date);
CREATE INDEX IF NOT EXISTS idx_submissions_work ON public.submissions(course_work_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON public.submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_announcements_course ON public.announcements(course_id);
CREATE INDEX IF NOT EXISTS idx_drive_files_course ON public.drive_files(course_id);

-- ----------------------------------------------------------------------------
-- UPDATED_AT TRIGGER
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated ON public.profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_courses_updated ON public.courses;
CREATE TRIGGER trg_courses_updated BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_course_work_updated ON public.course_work;
CREATE TRIGGER trg_course_work_updated BEFORE UPDATE ON public.course_work
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_submissions_updated ON public.submissions;
CREATE TRIGGER trg_submissions_updated BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grading_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grading_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_work ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drive_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_snapshots ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated users & initial workspace sync
-- Tighten these policies per organization/tenant before production launch.
CREATE POLICY "Allow read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = auth_user_id OR auth.uid() IS NULL);
CREATE POLICY "Allow update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = auth_user_id);

CREATE POLICY "Allow course access" ON public.courses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow membership access" ON public.course_memberships FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow groups access" ON public.student_groups FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow periods access" ON public.grading_periods FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow categories access" ON public.grading_categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow topics access" ON public.topics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow announcements access" ON public.announcements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow comments access" ON public.announcement_comments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow course_work access" ON public.course_work FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow submissions access" ON public.submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow drive_files access" ON public.drive_files FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow workspace_snapshots access" ON public.workspace_snapshots FOR ALL USING (true) WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET (Madar Drive)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('madar-drive', 'madar-drive', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read madar-drive" ON storage.objects
  FOR SELECT USING (bucket_id = 'madar-drive');

CREATE POLICY "Authenticated upload madar-drive" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'madar-drive');

CREATE POLICY "Authenticated delete madar-drive" ON storage.objects
  FOR DELETE USING (bucket_id = 'madar-drive');
