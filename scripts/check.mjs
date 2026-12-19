import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const htmlPath = path.join(process.cwd(), 'index.html');
const errors = [];
const fail = (msg) => errors.push(msg);

if (!fs.existsSync(htmlPath)) {
  console.error('Missing index.html');
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf8');

if (!/^<!DOCTYPE html>/i.test(html.trimStart())) fail('Missing <!DOCTYPE html>');
for (const token of ['<html lang="en">', '<meta name="viewport"', '<meta name="description"', '<title>', '<canvas id="skinCanvas">']) {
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

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) {
  fail(`Expected 1 inline script block, found ${scripts.length}`);
} else {
  try {
    new vm.Script(scripts[0][1], { filename: 'index.html' });
  } catch (err) {
    fail(`JS syntax error: ${err.message}`);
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

if (errors.length > 0) {
  console.error('Check failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`OK: index.html (${kb} KiB)`);
