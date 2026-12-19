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

if (!/^<!DOCTYPE html>/i.test(html.trimStart())) fail('Missing <!DOCTYPE html>');
for (const token of [
  '<html lang="en">',
  '<meta name="viewport"',
  '<meta name="description"',
  '<link rel="canonical"',
  '<title>',
  '<canvas id="skinCanvas">'
]) {
  if (!html.includes(token)) fail(`Missing ${token}`);
}
if (!html.includes('</html>')) fail('Missing </html>');

if (/<script[^>]+src=/i.test(html)) fail('External <script src> not allowed');
if (/<link[^>]+rel=["']stylesheet["'][^>]+href=["'](?!https:\/\/fonts\.googleapis\.com)/i.test(html)) {
  fail('External stylesheet not allowed');
}

const httpMatches = (html.match(/http:\/\/[a-z0-9.-]+[^\s"'<>)]*/gi) || [])
  .filter((u) => !/^http:\/\/www\.w3\.org\/2000\/svg$/i.test(u));
if (httpMatches.length > 0) {
  fail(`Insecure URLs: ${[...new Set(httpMatches)].join(', ')}`);
}

const allScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
const jsScripts = allScripts.filter((m) => !/type=["']application\/ld\+json["']/i.test(m[1]));
const ldScripts = allScripts.filter((m) => /type=["']application\/ld\+json["']/i.test(m[1]));

if (jsScripts.length !== 1) {
  fail(`Expected 1 inline JS script block, found ${jsScripts.length}`);
} else {
  try {
    new vm.Script(jsScripts[0][2], { filename: 'index.html' });
  } catch (err) {
    fail(`JS syntax error: ${err.message}`);
  }
}

for (const s of ldScripts) {
  try {
    JSON.parse(s[2]);
  } catch (err) {
    fail(`Invalid JSON-LD block: ${err.message}`);
  }
}

const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
if (styles.length !== 1) {
  fail(`Expected 1 inline style block, found ${styles.length}`);
} else {
  const opens = (styles[0][1].match(/\{/g) || []).length;
  const closes = (styles[0][1].match(/\}/g) || []).length;
  if (opens !== closes) fail(`Unbalanced CSS braces: ${opens} vs ${closes}`);
}

for (const asset of [
  'CNAME',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'og-image.png',
  'favicon-48.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png'
]) {
  if (!fs.existsSync(path.join(root, asset))) fail(`Missing public asset: ${asset}`);
}

if (fs.existsSync(path.join(root, 'site.webmanifest'))) {
  try {
    JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
  } catch (err) {
    fail(`Invalid site.webmanifest: ${err.message}`);
  }
}

if (errors.length > 0) {
  console.error('Check failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`OK: index.html (${kb} KiB), ${ldScripts.length} JSON-LD block(s), all SEO assets present.`);
