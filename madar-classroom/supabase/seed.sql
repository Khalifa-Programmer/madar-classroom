-- ============================================================================
-- Madar Classroom LMS — Optional Seed Data for Supabase
-- Run AFTER supabase/schema.sql in Supabase SQL Editor
-- ============================================================================

INSERT INTO public.profiles (id, full_name, initials, email, default_role)
VALUES
  ('11111111-1111-4111-8111-111111111111', '{"ar": "د. طارق المنصور", "en": "Dr. Tariq Al-Mansour"}'::jsonb, '{"ar": "طم", "en": "TM"}'::jsonb, 'tariq.mansour@madar.edu', 'teacher'),
  ('22222222-2222-4222-8222-222222222222', '{"ar": "سارة العتيبي", "en": "Sara Al-Otaibi"}'::jsonb, '{"ar": "سع", "en": "SO"}'::jsonb, 'sara.otaibi@madar.edu', 'student'),
  ('33333333-3333-4333-8333-333333333333', '{"ar": "عمر الزهراني", "en": "Omar Al-Zahrani"}'::jsonb, '{"ar": "عز", "en": "OZ"}'::jsonb, 'omar.zahrani@madar.edu', 'student')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.courses (id, code, name, section, subject, room, theme, meet_link, grading_mode, grading_scale, created_by)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'MDR-409',
    '{"ar": "هندسة البرمجيات الحديثة", "en": "Modern Software Engineering"}'::jsonb,
    '{"ar": "الشعبة أ — فصل الخريف 2026", "en": "Section A — Fall 2026"}'::jsonb,
    '{"ar": "علوم الحاسب", "en": "Computer Science"}'::jsonb,
    '{"ar": "قاعة الابتكار 204", "en": "Innovation Hall 204"}'::jsonb,
    'emerald',
    'https://meet.madar.edu/mdr-409-live',
    'weighted',
    'letter',
    '11111111-1111-4111-8111-111111111111'
  )
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.course_memberships (course_id, profile_id, role, is_primary)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111', 'teacher', true),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '22222222-2222-4222-8222-222222222222', 'student', false),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '33333333-3333-4333-8333-333333333333', 'student', false)
ON CONFLICT (course_id, profile_id) DO NOTHING;
