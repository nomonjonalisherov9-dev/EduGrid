-- ============================================================
-- EduGrid — Avtomatik Test Varianti Tuzuvchi (A/B/C/D aralashtirgich)
-- Muallif: No'monjon Alisherov (@nomonjon_alisherov)
-- Supabase SQL Editor'da ushbu skriptni to'liq ishga tushiring.
-- ============================================================

-- 1. UUID kengaytmasi
create extension if not exists "pgcrypto";

-- 2. Kategoriyalar (Fanlar) jadvali
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_uz text not null,
  name_ru text not null,
  name_en text not null,
  color text not null default '#4F46E5',
  icon text not null default 'BookOpen',
  created_at timestamptz not null default now()
);

-- 3. Savollar jadvali
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  created_at timestamptz not null default now()
);

-- 4. Yaratilgan test to'plamlari (Variantlar va javob kalitlari) jadvali
create table if not exists public.test_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  institution text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  variant_count integer not null default 2 check (variant_count >= 1 and variant_count <= 26),
  questions_per_variant integer not null default 10 check (questions_per_variant >= 1),
  shuffle_questions boolean not null default true,
  shuffle_options boolean not null default true,
  variants_data jsonb not null default '[]'::jsonb,
  answer_keys jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Indekslar (tezkor qidiruv va filtrlash uchun)
create index if not exists idx_questions_category_id on public.questions(category_id);
create index if not exists idx_questions_difficulty on public.questions(difficulty);
create index if not exists idx_questions_created_at on public.questions(created_at desc);
create index if not exists idx_test_sets_created_at on public.test_sets(created_at desc);

-- 6. Row Level Security (RLS) sozlamalari
-- Darhol foydalanish uchun ochiq ruxsatlar berilgan.
-- Keyinchalik autentifikatsiya qo'shsangiz, policy'larni auth.uid() bo'yicha cheklashingiz mumkin.
alter table public.categories enable row level security;
alter table public.questions enable row level security;
alter table public.test_sets enable row level security;

drop policy if exists "Allow public access to categories" on public.categories;
create policy "Allow public access to categories"
  on public.categories for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to questions" on public.questions;
create policy "Allow public access to questions"
  on public.questions for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to test_sets" on public.test_sets;
create policy "Allow public access to test_sets"
  on public.test_sets for all
  using (true)
  with check (true);

-- 7. Boshlang'ich namunaviy fanlar (Kategoriyalar)
insert into public.categories (slug, name_uz, name_ru, name_en, color, icon) values
  ('mathematics', 'Matematika', 'Математика', 'Mathematics', '#4F46E5', 'Calculator'),
  ('english', 'Ingliz tili', 'Английский язык', 'English', '#0D9488', 'Languages'),
  ('informatics', 'Informatika', 'Информатика', 'Computer Science', '#6366F1', 'Cpu'),
  ('physics', 'Fizika', 'Физика', 'Physics', '#F59E0B', 'Atom'),
  ('history', 'Tarix', 'История', 'History', '#EC4899', 'Landmark'),
  ('biology', 'Biologiya', 'Биология', 'Biology', '#10B981', 'Dna')
on conflict (slug) do nothing;

-- 8. Boshlang'ich namunaviy savollar (faqat savollar jadvali bo'sh bo'lganda qo'shiladi)
do $$
declare
  v_math uuid;
  v_eng uuid;
  v_info uuid;
  v_phys uuid;
  v_hist uuid;
  v_bio uuid;
  v_count integer;
begin
  select count(*) into v_count from public.questions;
  if v_count > 0 then
    return;
  end if;

  select id into v_math from public.categories where slug = 'mathematics';
  select id into v_eng from public.categories where slug = 'english';
  select id into v_info from public.categories where slug = 'informatics';
  select id into v_phys from public.categories where slug = 'physics';
  select id into v_hist from public.categories where slug = 'history';
  select id into v_bio from public.categories where slug = 'biology';

  insert into public.questions (category_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option) values
    -- Matematika
    (v_math, 'easy', '3x + 7 = 22 tenglamaning ildizini toping.', 'x = 5', 'x = 4', 'x = 6', 'x = 7', 'A'),
    (v_math, 'medium', 'Tomonlari 6 sm va 8 sm bo''lgan to''g''ri burchakli uchburchakning gipotenuzasi nechaga teng?', '12 sm', '10 sm', '14 sm', '9 sm', 'B'),
    (v_math, 'hard', 'log₂(32) + log₃(27) ifodaning qiymatini hisoblang.', '6', '7', '8', '9', 'C'),

    -- Ingliz tili
    (v_eng, 'easy', 'Choose the correct form: "She ___ to school every morning."', 'go', 'goes', 'going', 'gone', 'B'),
    (v_eng, 'medium', 'Which sentence is in the Present Perfect tense?', 'I watched a movie yesterday.', 'I am watching a movie now.', 'I have already watched this movie.', 'I will watch a movie tomorrow.', 'C'),
    (v_eng, 'hard', 'If I ___ about the meeting earlier, I would have attended it.', 'knew', 'know', 'have known', 'had known', 'D'),

    -- Informatika
    (v_info, 'easy', 'Ikkilik sanoq tizimidagi 1010 soni o''nlik tizimda nechaga teng?', '10', '8', '12', '14', 'A'),
    (v_info, 'medium', 'Binary Search (ikkilik qidiruv) algoritmining eng yomon holatdagi vaqt murakkabligi qanday?', 'O(n)', 'O(log n)', 'O(n log n)', 'O(1)', 'B'),
    (v_info, 'hard', 'SQL so''rovida ma''lumotlarni guruhlash va guruhlar bo''yicha shart qo''yish uchun qaysi kalit so''zlar ishlatiladi?', 'ORDER BY va WHERE', 'SELECT va DISTINCT', 'GROUP BY va HAVING', 'JOIN va LIMIT', 'C'),

    -- Fizika
    (v_phys, 'easy', 'Xalqaro birliklar tizimida (SI) kuchning o''lchov birligi nima?', 'Joul (J)', 'Vatt (W)', 'Nyuton (N)', 'Paskal (Pa)', 'C'),
    (v_phys, 'medium', 'Om qonuniga ko''ra zanjir qismidagi tok kuchi qanday formula bilan aniqlanadi?', 'I = U / R', 'I = U * R', 'I = R / U', 'I = U + R', 'A'),
    (v_phys, 'hard', 'Vakuumda yorug''lik tezligi taxminan nechaga teng?', '3 × 10⁶ m/s', '3 × 10⁸ m/s', '1.5 × 10⁸ m/s', '3 × 10⁵ m/s', 'B'),

    -- Tarix
    (v_hist, 'easy', 'Amir Temur qaysi yilda Movarounnahr taxtiga o''tirgan?', '1360-yil', '1370-yil', '1380-yil', '1395-yil', 'B'),
    (v_hist, 'medium', 'O''zbekiston Respublikasi Mustaqilligi qaysi sanada e''lon qilingan?', '1991-yil 31-avgust', '1990-yil 20-iyun', '1992-yil 8-dekabr', '1991-yil 1-oktyabr', 'A'),
    (v_hist, 'hard', 'Mirzo Ulug''bek rasadxonasi qaysi shaharda bunyod etilgan?', 'Buxoro', 'Xiva', 'Shahrisabz', 'Samarqand', 'D'),

    -- Biologiya
    (v_bio, 'easy', 'O''simliklarda fotosintez jarayoni hujayraning qaysi organoidida sodir bo''ladi?', 'Mitoxondriya', 'Xloroplast', 'Ribosoma', 'Lizosoma', 'B'),
    (v_bio, 'medium', 'Inson yuragi nechta kameradan iborat?', '2 ta', '3 ta', '4 ta', '5 ta', 'C'),
    (v_bio, 'hard', 'DNK molekulasida adenin (A) nukleotidiga komplementar bo''lgan nukleotid qaysi?', 'Timin (T)', 'Sitozin (S)', 'Guanin (G)', 'Uratsil (U)', 'A');
end $$;
