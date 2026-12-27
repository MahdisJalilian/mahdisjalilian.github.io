import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('analytics_intelligence_schema.sql uses SECURITY INVOKER and blocks anon SELECT/RPC', () => {
  const sql = fs.readFileSync(
    path.join(root, 'supabase', 'analytics_intelligence_schema.sql'),
    'utf8'
  );
  assert.match(sql, /security\s+invoker/i);
  assert.doesNotMatch(sql, /security\s+definer/i);
  assert.match(sql, /revoke\s+execute\s+on\s+function\s+public\.cms_intelligence_report/i);
  assert.match(sql, /if\s+not\s+public\.cms_is_staff\(\)/i);
  assert.match(sql, /enable\s+row\s+level\s+security/i);
});

test('analytics tracker respects admin exclusion, consent gating, and has zero eval sinks', () => {
  const src = fs.readFileSync(path.join(root, 'src', 'utils', 'analytics.ts'), 'utf8');
  assert.match(src, /isTrackingAllowed\(consentRequiredSetting\)/);
  assert.match(src, /startsWith\('#\/admin'\)/);
  assert.match(src, /BOT_RE/);
  assert.match(src, /IntersectionObserver/);
  assert.match(src, /PerformanceObserver/);
  assert.doesNotMatch(src, /\beval\s*\(|new\s+Function\s*\(/);
});

test('analytics views do not contain mock/placeholder data arrays or secrets', () => {
  const dir = path.join(root, 'src', 'components', 'admin', 'analytics');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.tsx'));
  assert.ok(files.length >= 6, 'Expected modular analytics view files');
  for (const f of files) {
    const code = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.doesNotMatch(code, /mockData|fakeData|dummyStats/i, `Found mock data in ${f}`);
    assert.doesNotMatch(code, /dangerouslySetInnerHTML/, `Found unsafe sink in ${f}`);
  }
});

test('consent banner handles granted/denied/unset states cleanly', () => {
  const consentSrc = fs.readFileSync(path.join(root, 'src', 'utils', 'consent.ts'), 'utf8');
  assert.match(consentSrc, /granted/);
  assert.match(consentSrc, /denied/);
  assert.match(consentSrc, /unset/);
  assert.match(consentSrc, /mj-consent-change/);

  const bannerSrc = fs.readFileSync(
    path.join(root, 'src', 'components', 'AnalyticsConsentBanner.tsx'),
    'utf8'
  );
  assert.match(bannerSrc, /setAnalyticsConsent\('granted'\)/);
  assert.match(bannerSrc, /setAnalyticsConsent\('denied'\)/);
});

test('CSV export helper includes UTF-8 BOM for Persian Excel compatibility and escapes quotes', () => {
  const apiSrc = fs.readFileSync(path.join(root, 'src', 'services', 'analyticsApi.ts'), 'utf8');
  assert.match(apiSrc, /\\uFEFF/);
  assert.match(apiSrc, /replace\(\/"\/g,\s*'""'\)/);
  assert.match(apiSrc, /parseSimpleCsv/);
  assert.match(apiSrc, /exportReportExcelXml/);
});

test('taxonomy documentation exists and covers core privacy and schema contracts', () => {
  const doc = fs.readFileSync(path.join(root, 'docs', 'ANALYTICS_TAXONOMY.md'), 'utf8');
  assert.match(doc, /site_analytics_events/);
  assert.match(doc, /site_health_logs/);
  assert.match(doc, /cms_intelligence_report/);
  assert.match(doc, /SECURITY INVOKER/);
});
