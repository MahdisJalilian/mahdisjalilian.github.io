import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function isValidWebpBuffer(buf) {
  if (buf.length < 12) return false;
  return (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

function sanitizeFilename(name) {
  const base = name.split(/[/\\]/).pop() || 'file';
  return base.replace(/[^\w.\-\u0600-\u06FF]/g, '_').slice(0, 120);
}

function sanitizeSafeImageUrl(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/webp;base64,')) return trimmed;
  if (trimmed.startsWith('data:image/jpeg;base64,')) return trimmed;
  if (trimmed.startsWith('data:image/png;base64,')) return trimmed;
  if (trimmed.startsWith('./') || trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch {
    return '';
  }
  return '';
}

function isAllowedOrigin(origin, host) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') return true;
    return Boolean(host && parsed.host === host);
  } catch {
    return false;
  }
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

test('WebP magic byte validator accepts valid RIFF/WEBP and rejects spoofed files', () => {
  const valid = Buffer.from('RIFF\x24\x00\x00\x00WEBPVP8 ', 'latin1');
  assert.equal(isValidWebpBuffer(valid), true);
  assert.equal(isValidWebpBuffer(Buffer.from('<html><script>alert(1)</script></html>', 'utf8')), false);
  assert.equal(isValidWebpBuffer(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])), false);
});

test('sanitizeFilename strips path traversal and unsafe characters', () => {
  assert.equal(sanitizeFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeFilename('..\\..\\evil<script>.pdf'), 'evil_script_.pdf');
  assert.equal(sanitizeFilename('پلان-آشپزخانه.pdf'), 'پلان-آشپزخانه.pdf');
});

test('sanitizeSafeImageUrl blocks javascript: and svg data URIs', () => {
  assert.equal(sanitizeSafeImageUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeImageUrl('data:image/svg+xml;base64,PHN2Zz4='), '');
  assert.equal(sanitizeSafeImageUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeImageUrl('./my-projects/01-project-living-luxury/cover.webp'), './my-projects/01-project-living-luxury/cover.webp');
  assert.equal(sanitizeSafeImageUrl('https://euyqxqfiygoafbirleea.supabase.co/storage/v1/object/public/studio-media/a.webp'), 'https://euyqxqfiygoafbirleea.supabase.co/storage/v1/object/public/studio-media/a.webp');
});

test('isAllowedOrigin blocks cross-origin CSRF requests to local Vite save API', () => {
  assert.equal(isAllowedOrigin('http://localhost:5173', 'localhost:5173'), true);
  assert.equal(isAllowedOrigin('http://127.0.0.1:5173', 'localhost:5173'), true);
  assert.equal(isAllowedOrigin('https://evil.example.com', 'localhost:5173'), false);
  assert.equal(isAllowedOrigin('not-a-url', 'localhost:5173'), false);
});

test('src/ contains no dangerous sinks or hardcoded database credentials', () => {
  const srcFiles = walkFiles('src').filter((f) => /\.(ts|tsx|js|jsx)$/.test(f));
  const forbidden = [
    /dangerouslySetInnerHTML/,
    /\.innerHTML\s*=/,
    /\beval\s*\(/,
    /new\s+Function\s*\(/,
    /service_role/i,
    /postgresql:\/\/postgres\./,
    /sb_secret_/,
  ];
  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pattern of forbidden) {
      assert.equal(pattern.test(content), false, `Forbidden pattern ${pattern} found in ${file}`);
    }
  }
});

test('dist/ contains security meta headers, SEO assets, and no leaked secrets', () => {
  assert.equal(fs.existsSync('dist/index.html'), true);
  assert.equal(fs.existsSync('dist/robots.txt'), true);
  assert.equal(fs.existsSync('dist/sitemap.xml'), true);
  assert.equal(fs.existsSync('dist/favicon.svg'), true);
  assert.equal(fs.existsSync('dist/404.html'), true);

  const html = fs.readFileSync('dist/index.html', 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /strict-origin-when-cross-origin/);
  assert.match(html, /application\/ld\+json/);
  assert.doesNotMatch(html, /frame-ancestors/, 'frame-ancestors must not appear in meta CSP');

  const jsFiles = walkFiles('dist/assets').filter((f) => f.endsWith('.js'));
  for (const file of jsFiles) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /postgresql:\/\/postgres\./, `Postgres URL leaked in ${file}`);
    assert.doesNotMatch(text, /sb_secret_[A-Za-z0-9_-]{8,}/, `Secret key leaked in ${file}`);
    assert.doesNotMatch(text, /service_role["']?\s*[:=]/i, `service_role credential leaked in ${file}`);
  }
});
