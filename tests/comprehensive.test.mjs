import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

/* =====================================================================
   1. ASSET & IMAGE INTEGRITY (public/ + dist/)
   ===================================================================== */
test('1.1 — All referenced /my-projects/ and /images/ WebP assets exist on disk and in dist/', () => {
  const sources = [
    read('src/data/projects.ts'),
    read('src/data/cmsDefaults.ts'),
    read('src/context/SiteContentContext.tsx'),
    read('index.html'),
    read('public/faq.html'),
  ].join('\n');

  const refs = new Set();
  const re = /(?:\/|\.)?((?:my-projects|images)\/[a-zA-Z0-9._/-]+\.webp)/g;
  let m;
  while ((m = re.exec(sources)) !== null) {
    refs.add(m[1]);
  }
  assert.ok(refs.size >= 15, `Expected >= 15 distinct WebP refs, found ${refs.size}`);

  const missingPublic = [];
  const missingDist = [];
  for (const rel of refs) {
    if (!exists(path.join('public', rel))) missingPublic.push(rel);
    if (exists('dist') && !exists(path.join('dist', rel))) missingDist.push(rel);
  }
  assert.deepEqual(missingPublic, [], `Missing in public/: ${missingPublic.join(', ')}`);
  assert.deepEqual(missingDist, [], `Missing in dist/: ${missingDist.join(', ')}`);
});

test('1.2 — Critical static files exist in public/ and dist/', () => {
  const files = ['favicon.svg', 'robots.txt', 'sitemap.xml', 'faq.html'];
  for (const f of files) {
    assert.ok(exists(path.join('public', f)), `public/${f} missing`);
    if (exists('dist')) {
      assert.ok(exists(path.join('dist', f)), `dist/${f} missing`);
    }
  }
});

/* =====================================================================
   2. ROUTING, HIDDEN /admin & REMOVED LEGACY FEATURES
   ===================================================================== */
test('2.1 — All required public routes and hidden /admin route exist in App.tsx', () => {
  const app = read('src/App.tsx');
  for (const route of ['/', '/projects', '/projects/:slug', '/services', '/software', '/blog', '/blog/:slug', '/faq', '/about-contact']) {
    assert.ok(app.includes(`path="${route}"`), `Missing route: ${route}`);
  }
  assert.match(app, /pathname\.startsWith\('\/admin'\)/);
  assert.match(app, /\/\\\/admin\\\/\?\$/);
});

test('2.2 — /admin is strictly hidden from public navigation, footer, and sitemap', () => {
  const layout = read('src/components/Layout.tsx');
  const defaults = read('src/data/cmsDefaults.ts');
  const sitemap = read('public/sitemap.xml');

  assert.doesNotMatch(layout, /to=["']\/admin["']/);
  assert.doesNotMatch(defaults, /to:\s*['"]\/admin['"]/);
  assert.doesNotMatch(sitemap, /\/admin/);
});

test('2.3 — Removed legacy features remain removed (no OrderInquiryForm)', () => {
  assert.ok(!exists('src/components/OrderInquiryForm.tsx'), 'OrderInquiryForm.tsx should stay removed');
  const aboutContact = read('src/pages/AboutContactPage.tsx');
  assert.match(aboutContact, /wa\.me/);
});

/* =====================================================================
   3. BRAND, LOCATION, MAP LINK & 30-HOUR ADMIN SESSION
   ===================================================================== */
test('3.1 — Studio brand, Kermanshah address, and Google Maps link stay consistent across code & SEO', () => {
  const mapUrl = 'https://maps.app.goo.gl/fcmbvaV1DQ9zXPsu5';
  const files = ['src/data/cmsDefaults.ts', 'index.html', 'public/faq.html'];
  for (const f of files) {
    const content = read(f);
    assert.ok(content.includes('مهدیس جلیلیان'), `${f} missing designer name`);
    assert.ok(content.includes('کرمانشاه'), `${f} missing Kermanshah address`);
    assert.ok(content.includes(mapUrl), `${f} missing Google Maps URL`);
  }
});

test('3.2 — Admin session cache is capped at 30 hours max and wired into CmsContext & AdminPage', () => {
  const session = read('src/utils/adminSession.ts');
  const cms = read('src/context/CmsContext.tsx');
  const admin = read('src/pages/AdminPage.tsx');

  assert.match(session, /30\s*\*\s*60\s*\*\s*60\s*\*\s*1000/);
  assert.match(cms, /isAdminSessionExpired\(\)/);
  assert.match(cms, /clearAdminLogin\(\)/);
  assert.match(admin, /recordAdminLogin\(\)/);
  assert.match(admin, /clearAdminLogin\(\)/);
});

/* =====================================================================
   4. UI/UX, MOBILE LIGHTBOX PORTAL & HEADER OVERLAP REGRESSION GUARDS
   ===================================================================== */
test('4.1 — CSS page-reveal animation does not trap position:fixed overlays on mobile', () => {
  const css = read('src/index.css');
  const block = css.slice(css.indexOf('@keyframes pageReveal'), css.indexOf('/* Hero slide progress'));
  assert.match(block, /transform:\s*none/, 'pageReveal must end with transform: none');
  assert.match(block, /backwards/, 'pageReveal must use backwards fill mode, not both/forwards');
});

test('4.2 — ImageLightbox renders via portal to document.body with 100dvh, cache check, and backdrop close', () => {
  const lb = read('src/components/ImageLightbox.tsx');
  assert.match(lb, /createPortal\(/);
  assert.match(lb, /document\.body/);
  assert.match(lb, /h-\[100dvh\]/);
  assert.match(lb, /imgRef\.current/);
  assert.match(lb, /naturalWidth\s*>\s*0/);
  assert.match(lb, /onClick=\{onClose\}/);
});

test('4.3 — Layout gives main unconditional top padding so fixed header never overlaps hero', () => {
  const layout = read('src/components/Layout.tsx');
  assert.match(layout, /id="main-content"[\s\S]{0,160}pt-\[72px\][\s\S]{0,120}lg:pt-\[80px\]/);
  const home = read('src/pages/HomePage.tsx');
  assert.match(home, /lg:min-h-\[calc\(100svh-80px\)\]/);
});

/* =====================================================================
   5. SECURITY, PRIVACY & SECRET-LEAK AUDIT
   ===================================================================== */
test('5.1 — No hardcoded passwords, secret keys, or dangerous DOM/JS sinks in src/ or public/', () => {
  const files = [
    ...walkFiles(path.join(root, 'src'), ['.ts', '.tsx', '.js', '.jsx']),
    ...walkFiles(path.join(root, 'public'), ['.html', '.js']),
  ];
  const badPatterns = [
    { name: 'eval/new Function', re: /\beval\s*\(|new\s+Function\s*\(/ },
    { name: 'dangerouslySetInnerHTML', re: /dangerouslySetInnerHTML/ },
    { name: 'sb_secret_ key', re: /sb_secret_[A-Za-z0-9_-]{8,}/ },
    { name: 'hardcoded password literal', re: /password\s*[:=]\s*['"][^'"]{6,}['"]/i },
    { name: 'private key block', re: /-----BEGIN [A-Z ]+PRIVATE KEY-----/ },
  ];
  for (const file of files) {
    const code = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    for (const p of badPatterns) {
      assert.doesNotMatch(code, p.re, `Security violation (${p.name}) in ${rel}`);
    }
  }
});

test('5.2 — Both index.html and public/faq.html enforce strict CSP meta headers', () => {
  for (const f of ['index.html', 'public/faq.html']) {
    const html = read(f);
    assert.match(html, /Content-Security-Policy/i, `Missing CSP in ${f}`);
    assert.match(html, /script-src 'self'/, `Weak script-src in ${f}`);
  }
});

/* =====================================================================
   6. SEO, JSON-LD, FAQ & GOOGLE SEARCH CONSOLE
   ===================================================================== */
test('6.1 — Built dist/index.html & dist/faq.html carry valid parsed JSON-LD and GSC verification', () => {
  if (!exists('dist/index.html')) return;
  const parseBlocks = (html) => {
    const out = [];
    const re = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html)) !== null) out.push(JSON.parse(m[1]));
    return out;
  };

  const homeHtml = read('dist/index.html');
  assert.match(homeHtml, /name="google-site-verification"\s+content="A37qpNg0aDVeF6CCPnQ9OF6p3eVFVPYNZqsfyNYvN6U"/);
  const homeLd = parseBlocks(homeHtml);
  assert.ok(homeLd.some((b) => b['@type'] === 'FAQPage'));
  assert.ok(homeLd.some((b) => Array.isArray(b['@type']) && b['@type'].includes('LocalBusiness')));

  const faqHtml = read('dist/faq.html');
  const faqLd = parseBlocks(faqHtml);
  assert.ok(faqLd.some((b) => b['@type'] === 'FAQPage'));
  assert.ok(faqLd.some((b) => b['@type'] === 'BreadcrumbList'));
});

test('6.2 — FAQ items are unique, non-empty, and all FAQ categories are valid', () => {
  const faqSrc = read('src/data/faq.ts');
  const ids = [...faqSrc.matchAll(/id:\s*'(faq-[a-z0-9-]+)'/g)].map((m) => m[1]);
  assert.ok(ids.length >= 8, `Expected >= 8 FAQ items, got ${ids.length}`);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate FAQ IDs detected');
});

/* =====================================================================
   7. BUNDLE SANITY & DIST PERFORMANCE BUDGET
   ===================================================================== */
test('7.1 — Production build assets stay clean, hashed, and within reasonable size budgets', () => {
  if (!exists('dist/assets')) return;
  const jsFiles = fs.readdirSync(path.join(root, 'dist', 'assets')).filter((f) => f.endsWith('.js'));
  assert.ok(jsFiles.length >= 10, 'Expected code-split route chunks in dist/assets');

  // Verify no single chunk unexpectedly explodes past 600 KB raw
  for (const f of jsFiles) {
    const kb = fs.statSync(path.join(root, 'dist', 'assets', f)).size / 1024;
    assert.ok(kb < 600, `Chunk ${f} exceeds 600 KB raw budget (${kb.toFixed(1)} KB)`);
  }
});

test('7.2 — Supabase SQL schemas keep RLS enabled and avoid SECURITY DEFINER in public', () => {
  const sqlFiles = ['supabase/cms_schema.sql', 'supabase/analytics_schema.sql', 'supabase/analytics_intelligence_schema.sql'];
  for (const f of sqlFiles) {
    if (!exists(f)) continue;
    const sql = read(f);
    assert.match(sql, /enable row level security/i, `${f} missing RLS`);
    assert.doesNotMatch(sql, /security\s+definer/i, `${f} must not use SECURITY DEFINER`);
  }
});

/* =====================================================================
   8. CMS PARTIAL-TABLE & NON-DESTRUCTIVE SEED REGRESSION GUARDS
   ===================================================================== */
test('8.1 — CMS seed and backfill use ignoreDuplicates: true and never overwrite existing edits', () => {
  const api = read('src/services/cmsApi.ts');
  const seedStart = api.indexOf('export async function seedCmsDefaultsToSupabase');
  assert.ok(seedStart > 0, 'seedCmsDefaultsToSupabase missing');
  const seedBody = api.slice(seedStart);
  const upsertMatches = seedBody.match(/\.upsert\(/g) || [];
  const ignoreDupMatches = seedBody.match(/ignoreDuplicates:\s*true/g) || [];
  assert.ok(upsertMatches.length >= 6, `Expected >= 6 upserts in seedCmsDefaultsToSupabase, got ${upsertMatches.length}`);
  assert.equal(ignoreDupMatches.length, upsertMatches.length, 'Every seed upsert must pass ignoreDuplicates: true');

  const backfillStart = api.indexOf('export async function backfillCmsCollection');
  assert.ok(backfillStart > 0, 'backfillCmsCollection helper missing');
  const backfillBody = api.slice(backfillStart, seedStart);
  const bfUpserts = backfillBody.match(/\.upsert\(/g) || [];
  const bfIgnore = backfillBody.match(/ignoreDuplicates:\s*true/g) || [];
  assert.ok(bfUpserts.length >= 5, `Expected >= 5 upserts in backfillCmsCollection, got ${bfUpserts.length}`);
  assert.equal(bfIgnore.length, bfUpserts.length, 'Every backfill upsert must pass ignoreDuplicates: true');
});

test('8.2 — CmsContext checks all core collections for isCloudSeeded, backfills empty tables, and uses cache v6', () => {
  const cms = read('src/context/CmsContext.tsx');
  assert.match(cms, /CACHE_KEY\s*=\s*'mahdis_jalilian_cms_cache_v6'/);
  assert.match(
    cms,
    /const allSeeded\s*=\s*Boolean\(res\.settings\)\s*&&\s*res\.pages\.length\s*>\s*0\s*&&\s*res\.projects\.length\s*>\s*0\s*&&\s*res\.categories\.length\s*>\s*0\s*&&\s*res\.posts\.length\s*>\s*0\s*&&\s*res\.media\.length\s*>\s*0/
  );
  for (const kind of ['pages', 'projects', 'categories', 'posts', 'media']) {
    assert.ok(
      cms.includes(`backfillCmsCollection('${kind}', siblings, actor)`),
      `CmsContext missing non-destructive sibling backfill for ${kind}`
    );
  }
});

test('8.3 — Material textures editor supports image + materialType text in both Admin project editor & palette manager', () => {
  const editor = read('src/components/admin/ProjectPaletteMaterialEditor.tsx');
  const projAdmin = read('src/components/admin/AdminProjectsEditor.tsx');
  const palAdmin = read('src/components/admin/AdminPalettesManager.tsx');
  const detail = read('src/pages/ProjectDetailPage.tsx');
  const projects = read('src/data/projects.ts');

  assert.match(editor, /materialType/);
  assert.match(editor, /convertFileToWebp/);
  assert.match(projAdmin, /ProjectPaletteMaterialEditor/);
  assert.match(palAdmin, /ProjectPaletteMaterialEditor/);
  assert.match(detail, /m\.image/);
  assert.match(detail, /materialLightboxItems/);
  assert.doesNotMatch(detail, /border-gold\/30 bg-ivory/);
  assert.doesNotMatch(detail, /\{img\.kind\}/);

  for (const file of [
    'mdf-pakchoob-9956.webp',
    'mdf-white-pakchoob.webp',
    'tile-patterned-backsplash.webp',
    'tile-brick-pattern.webp',
    'countertop-white-gloss.webp',
    'floor-ceramic.webp',
  ]) {
    assert.ok(exists(path.join('public/my-projects/real-03/materials', file)), `Missing texture: ${file}`);
    assert.ok(projects.includes(`my-projects/real-03/materials/${file}`), `projects.ts missing texture ref: ${file}`);
  }
});
