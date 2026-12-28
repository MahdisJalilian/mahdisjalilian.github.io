import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function extractJsonLdBlocks(html) {
  const blocks = [];
  const re = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    blocks.push(JSON.parse(m[1]));
  }
  return blocks;
}

test('index.html has valid LocalBusiness + FAQPage JSON-LD and absolute canonical/OG URLs', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/mahdisjalilian\.github\.io\/"\s*\/?>/);
  assert.match(html, /property="og:image"\s+content="https:\/\/mahdisjalilian\.github\.io\//);
  const blocks = extractJsonLdBlocks(html);
  assert.ok(blocks.length >= 2, 'Expected LocalBusiness and FAQPage JSON-LD blocks');
  const faq = blocks.find((b) => b['@type'] === 'FAQPage');
  assert.ok(faq && Array.isArray(faq.mainEntity) && faq.mainEntity.length >= 5);
  const firm = blocks.find((b) =>
    Array.isArray(b['@type']) ? b['@type'].includes('LocalBusiness') : b['@type'] === 'LocalBusiness'
  );
  assert.ok(firm && firm.address && firm.geo && firm.hasMap);
});

test('public/faq.html has valid FAQPage and BreadcrumbList JSON-LD', () => {
  const html = fs.readFileSync(path.join(root, 'public', 'faq.html'), 'utf8');
  assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/mahdisjalilian\.github\.io\/faq\.html"\s*\/?>/);
  const blocks = extractJsonLdBlocks(html);
  const faq = blocks.find((b) => b['@type'] === 'FAQPage');
  const bc = blocks.find((b) => b['@type'] === 'BreadcrumbList');
  assert.ok(faq && faq.mainEntity.length >= 5);
  assert.ok(bc && bc.itemListElement.length === 2);
});

test('robots.txt and sitemap.xml use absolute HTTPS URLs without hash fragments', () => {
  const robots = fs.readFileSync(path.join(root, 'public', 'robots.txt'), 'utf8');
  assert.match(robots, /Sitemap:\s*https:\/\/mahdisjalilian\.github\.io\/sitemap\.xml/);

  const sitemap = fs.readFileSync(path.join(root, 'public', 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /<loc>https:\/\/mahdisjalilian\.github\.io\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/mahdisjalilian\.github\.io\/faq\.html<\/loc>/);
  assert.doesNotMatch(sitemap, /#\//, 'sitemap.xml must not contain hash fragments');
});
