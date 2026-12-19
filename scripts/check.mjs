import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const errors = [];
const fail = (msg) => errors.push(msg);

if (!fs.existsSync(htmlPath)) {
  console.error('Missing index.html');
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf8');

// 1. Core HTML structure & SEO metadata
if (!/^<!DOCTYPE html>/i.test(html.trimStart())) fail('Missing <!DOCTYPE html> declaration.');
for (const token of ['<html lang="en">', '<meta name="viewport"', '<meta name="description"', '<title>', '<canvas id="skinCanvas">']) {
  if (!html.includes(token)) fail(`Missing required markup: ${token}`);
}
if (!html.includes('</html>')) fail('Missing closing </html> tag.');

// 2. Ensure single-file integrity (no local <script src> or <link rel="stylesheet"> asset deps)
if (/<script[^>]+src=/i.test(html)) fail('External <script src> detected; keep app self-contained.');
if (/<link[^>]+rel=["']stylesheet["'][^>]+href=["'](?!https:\/\/fonts\.googleapis\.com)/i.test(html)) {
  fail('Unexpected external stylesheet detected.');
}

// 3. Ensure no insecure http:// fetch/resource URLs (excluding SVG XML namespace & regex literals)
const httpMatches = (html.match(/http:\/\/[a-z0-9.-]+[^\s"'<>)]*/gi) || [])
  .filter((u) => !/^http:\/\/www\.w3\.org\/2000\/svg$/i.test(u));
if (httpMatches.length > 0) {
  fail(`Insecure http:// URL(s) detected: ${[...new Set(httpMatches)].join(', ')}`);
}

// 4. Verify inline script syntax without executing DOM code
const scriptMatches = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scriptMatches.length !== 1) {
  fail(`Expected exactly 1 inline <script> block, found ${scriptMatches.length}.`);
} else {
  const code = scriptMatches[0][1];
  try {
    new vm.Script(code, { filename: 'index.html (inline script)' });
  } catch (err) {
    fail(`Inline JS syntax error: ${err.message}`);
  }
}

// 5. Verify inline <style> balance
const styleMatches = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
if (styleMatches.length !== 1) {
  fail(`Expected exactly 1 inline <style> block, found ${styleMatches.length}.`);
} else {
  const css = styleMatches[0][1];
  const opens = (css.match(/\{/g) || []).length;
  const closes = (css.match(/\}/g) || []).length;
  if (opens !== closes) fail(`Unbalanced CSS braces: ${opens} '{' vs ${closes} '}'.`);
}

if (errors.length > 0) {
  console.error('Verification failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`OK — index.html verified (${kb} KiB, 1 style block, 1 script block, 0 errors).`);
