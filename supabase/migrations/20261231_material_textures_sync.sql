-- =====================================================================
-- Non-destructive Material Textures Sync & Fast Portfolio Index
-- Target project: proj-real-03 (modern-oak-artisan-tile-kitchen)
-- Safe: only updates material_board of proj-real-03 and inserts missing
--       cms_media rows with ON CONFLICT (id) DO NOTHING.
-- =====================================================================

-- 1. Partial index for fast published portfolio ordering (non-blocking if small; zero data change)
CREATE INDEX IF NOT EXISTS idx_cms_projects_published_order
  ON public.cms_projects (sort_order ASC, updated_at DESC)
  WHERE status = 'published';

-- 2. Register the 6 real WebP material textures in cms_media (non-destructive)
INSERT INTO public.cms_media (
  id, filename, storage_path, public_url, mime_type, size_bytes, width, height, alt_text, caption, folder, uploaded_by
) VALUES
  (
    'mr-03-mat-1', 'mdf-pakchoob-9956.webp',
    'my-projects/real-03/materials/mdf-pakchoob-9956.webp',
    './my-projects/real-03/materials/mdf-pakchoob-9956.webp',
    'image/webp', 73042, 900, 600,
    'ام دی اف پاک چوب کد ۹۹۵۶',
    'تکسچر متریال — ام دی اف پاک چوب کد ۹۹۵۶',
    'materials', 'material-texture-sync'
  ),
  (
    'mr-03-mat-2', 'mdf-white-pakchoob.webp',
    'my-projects/real-03/materials/mdf-white-pakchoob.webp',
    './my-projects/real-03/materials/mdf-white-pakchoob.webp',
    'image/webp', 1444, 900, 600,
    'ام دی اف سفید پاک چوب',
    'تکسچر متریال — ام دی اف سفید پاک چوب',
    'materials', 'material-texture-sync'
  ),
  (
    'mr-03-mat-3', 'tile-patterned-backsplash.webp',
    'my-projects/real-03/materials/tile-patterned-backsplash.webp',
    './my-projects/real-03/materials/tile-patterned-backsplash.webp',
    'image/webp', 208710, 900, 600,
    'کاشی طرحدار بین کابینت',
    'تکسچر متریال — کاشی طرحدار بین کابینت',
    'materials', 'material-texture-sync'
  ),
  (
    'mr-03-mat-4', 'tile-brick-pattern.webp',
    'my-projects/real-03/materials/tile-brick-pattern.webp',
    './my-projects/real-03/materials/tile-brick-pattern.webp',
    'image/webp', 15294, 900, 600,
    'کاشی طرح آجر',
    'تکسچر متریال — کاشی طرح آجر',
    'materials', 'material-texture-sync'
  ),
  (
    'mr-03-mat-5', 'countertop-white-gloss.webp',
    'my-projects/real-03/materials/countertop-white-gloss.webp',
    './my-projects/real-03/materials/countertop-white-gloss.webp',
    'image/webp', 3012, 900, 600,
    'صفحه کابینت سفید براق',
    'تکسچر متریال — صفحه کابینت سفید براق',
    'materials', 'material-texture-sync'
  ),
  (
    'mr-03-mat-6', 'floor-ceramic.webp',
    'my-projects/real-03/materials/floor-ceramic.webp',
    './my-projects/real-03/materials/floor-ceramic.webp',
    'image/webp', 20770, 900, 600,
    'سرامیک کف',
    'تکسچر متریال — سرامیک کف',
    'materials', 'material-texture-sync'
  )
ON CONFLICT (id) DO NOTHING;

-- 3. Update ONLY material_board of proj-real-03 by primary key + slug guard
UPDATE public.cms_projects
SET
  material_board = '[
    {
      "name": "ام دی اف پاک چوب کد ۹۹۵۶",
      "category": "کابینت و چوب",
      "materialType": "ام دی اف طرح چوب بلوط · کد ۹۹۵۶",
      "finish": "مات رگه‌دار گرم",
      "hex": "#BA864E",
      "image": "./my-projects/real-03/materials/mdf-pakchoob-9956.webp",
      "note": "طاق قوسی، شلف‌های باز، پاخور و قاب یخچال"
    },
    {
      "name": "ام دی اف سفید پاک چوب",
      "category": "کابینت و چوب",
      "materialType": "ام دی اف فلت سفید",
      "finish": "سفید مات بدون دستگیره",
      "hex": "#F6F5F3",
      "image": "./my-projects/real-03/materials/mdf-white-pakchoob.webp",
      "note": "بدنه اصلی کابینت‌های زمینی و هوایی"
    },
    {
      "name": "کاشی طرحدار بین کابینت",
      "category": "دیوار",
      "materialType": "کاشی طرح سنتی / پچ‌ورک",
      "finish": "لعاب‌دار مات بافت‌دار",
      "hex": "#94826A",
      "image": "./my-projects/real-03/materials/tile-patterned-backsplash.webp",
      "note": "باند عمودی شاخص روی دیوار سینک"
    },
    {
      "name": "کاشی طرح آجر",
      "category": "دیوار",
      "materialType": "کاشی مترو سفید",
      "finish": "براق لعاب‌دار",
      "hex": "#DCD8D3",
      "image": "./my-projects/real-03/materials/tile-brick-pattern.webp",
      "note": "پوشش دیوارهای بین‌کابینتی پیرامون سینک و اجاق"
    },
    {
      "name": "صفحه کابینت سفید براق",
      "category": "سنگ",
      "materialType": "صفحه کابینت براق",
      "finish": "سفید براق ضد رطوبت",
      "hex": "#F4F4F4",
      "image": "./my-projects/real-03/materials/countertop-white-gloss.webp",
      "note": "صفحه اصلی کانتر و دور سینک"
    },
    {
      "name": "سرامیک کف",
      "category": "کف",
      "materialType": "سرامیک طرح مرمر سفید",
      "finish": "براق با رگه‌های خاکستری",
      "hex": "#E1DEDC",
      "image": "./my-projects/real-03/materials/floor-ceramic.webp",
      "note": "کفپوش یکپارچه فضای آشپزخانه"
    }
  ]'::jsonb,
  updated_by = 'material-texture-sync'
WHERE id = 'proj-real-03'
  AND slug = 'modern-oak-artisan-tile-kitchen';
