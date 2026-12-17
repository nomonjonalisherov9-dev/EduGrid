# EduGrid — Avtomatik Test Varianti Tuzuvchi (A/B/C/D aralashtirgich)

Maktab, litsey, OTM o‘qituvchilari va repetitorlar uchun test savollarini fanlar bo‘yicha saqlash, tezkor matndan yuklash (Smart Import) va bir necha soniyada A/B/C/D aralashtirilgan imtihon variantlari hamda javob kalitlarini yaratuvchi EdTech veb-platforma.

- **Muallif:** No'monjon Alisherov
- **Telegram kanal:** [@nomonjon_alisherov](https://t.me/nomonjon_alisherov)

## Texnologiyalar
- **React 18 + Vite**
- **Tailwind CSS** (Light & Dark Mode)
- **Framer Motion** (silliq animatsiyalar)
- **Lucide React** (ikonkalar)
- **Supabase (PostgreSQL)** — barcha fanlar, savollar va yaratilgan test to‘plamlari real bazada saqlanadi (`localStorage` faqat til va temani eslab qolish uchun ishlatiladi).

## Ishga tushirish

1. Paketlarni o‘rnating:
   ```bash
   npm install
   ```

2. `.env.example` faylidan `.env` yarating va Supabase loyihangiz kalitlarini kiriting:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key-here
   ```

3. `schema.sql` faylini Supabase Dashboard → **SQL Editor** bo‘limida ishga tushiring. Bu bir klikda barcha jadvallarni (`categories`, `questions`, `test_sets`), indekslarni, RLS ruxsatlarini va 6 ta boshlang‘ich fan hamda 18 ta namunaviy savolni yaratadi.

4. Loyihani ishga tushiring:
   ```bash
   npm run dev
   ```
