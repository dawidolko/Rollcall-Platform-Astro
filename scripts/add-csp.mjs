/*
 * Adds a strict Content-Security-Policy meta tag to every built HTML page. Each inline script
 * and style block is allowed by its SHA-256 hash, so the policy needs no unsafe-inline for
 * scripts and no unsafe-eval at all. GitHub Pages cannot send headers, hence the meta tag.
 * Search Console verification files (google<token>.html) are served byte for byte, so they
 * are left out.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { insertAfter } from './lib/inject.mjs';

const DIST = resolve('dist');
const VERIFICATION = /^google[0-9a-f]+\.html$/;

function htmlFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) found.push(...htmlFiles(full));
    else if (name.endsWith('.html') && !VERIFICATION.test(name)) found.push(full);
  }
  return found;
}

function hashOf(text) {
  return `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
}

function collect(html, tag) {
  const pattern = new RegExp(`<${tag}(\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'gi');
  const hashes = new Set();
  for (const match of html.matchAll(pattern)) {
    const attributes = match[1] ?? '';
    if (/\ssrc=/.test(attributes) || /type="application\/ld\+json"/.test(attributes)) continue;
    if (match[2].trim() === '') continue;
    hashes.add(hashOf(match[2]));
  }
  return [...hashes];
}

let count = 0;
for (const file of htmlFiles(DIST)) {
  const html = readFileSync(file, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const scripts = collect(html, 'script');
  const styles = collect(html, 'style');
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${scripts.join(' ')}`.trim(),
    `style-src 'self' ${styles.join(' ')}`.trim(),
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  const next = insertAfter(html, /<head(\s[^>]*)?>/i, tag);
  if (next === html) throw new Error(`No <head> found in ${file}`);
  writeFileSync(file, next, 'utf8');
  count += 1;
}
console.log(`Content-Security-Policy added to ${count} pages.`);
