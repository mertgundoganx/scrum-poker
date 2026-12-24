// Page weight of a running production build: per page, the HTML (raw and
// gzipped, with the share of inlined CSS and of inline scripts, which carry the
// RSC payload and the dictionary), and the stylesheets and JavaScript it loads
// (gzipped). No dependencies.
//
//   node scripts/measure-pages.mjs [--url http://localhost:3100] [--json] [--budget] [/ /guide …]
//
// A room address needs a live room: `--room` creates one and measures it.

import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const argv = process.argv.slice(2);
const flag = name => argv.includes(`--${name}`);
const option = (name, fallback) => {
  const at = argv.indexOf(`--${name}`);
  return at === -1 ? fallback : argv[at + 1];
};
const BASE = option('url', 'http://localhost:3100');
const paths = argv.filter((arg, i) => arg.startsWith('/') && argv[i - 1] !== '--url');

export const DEFAULT_PAGES = ['/', '/tr', '/ar', '/guide', '/blog/what-is-planning-poker', '/demo', '/pricing'];

const gz = text => gzipSync(text).length;
const sum = list => list.reduce((total, n) => total + n, 0);

async function createRoom() {
  const res = await fetch(`${BASE}/api/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Budget', creatorId: crypto.randomUUID(), userName: 'Budget' }),
  });
  if (!res.ok) throw new Error(`Could not create a room: ${res.status}`);
  const room = await res.json();
  return `/room/${room.id}`;
}

export async function measure(base, path) {
  const res = await fetch(`${base}${path}`, { headers: { 'Accept-Encoding': 'identity' } });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  const html = await res.text();
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  // Without the polyfills for browsers that have no modules (nomodule): no current browser fetches them.
  const sources = [...new Set([...html.matchAll(/<script(?![^>]*\snomodule)[^>]*\ssrc="([^"]+)"/gi)].map(m => m[1]))];
  const scripts = await Promise.all(sources.map(async src => {
    const file = await fetch(new URL(src, base), { headers: { 'Accept-Encoding': 'identity' } });
    return gz(await file.text());
  }));
  const sheets = await Promise.all([...new Set([...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(m => m[1]))].map(async href => {
    const file = await fetch(new URL(href, base), { headers: { 'Accept-Encoding': 'identity' } });
    return gz(await file.text());
  }));
  return {
    path,
    html: html.length,
    htmlGzip: gz(html),
    css: sum(styles.map(s => s.length)),
    inlineScript: sum(inline.map(s => s.length)),
    cssGzip: sum(sheets),
    jsGzip: sum(scripts),
    jsFiles: scripts.length,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const list = paths.length ? paths : [...DEFAULT_PAGES];
  if (flag('room')) list.push(await createRoom());
  const rows = [];
  for (const path of list) rows.push(await measure(BASE, path));
  const named = rows.map(r => ({ ...r, path: r.path.replace(/^\/room\/.*/, '/room/<code>') }));
  if (flag('json')) console.log(JSON.stringify(rows, null, 2));
  else console.table(named);
  // --budget: fail when a page weighs more than scripts/page-budget.json allows (gzipped bytes).
  if (flag('budget')) {
    const budget = JSON.parse(readFileSync(new URL('./page-budget.json', import.meta.url), 'utf8'));
    const over = [];
    for (const row of named) {
      const limits = budget[row.path];
      if (!limits) { over.push(`${row.path}: no budget`); continue; }
      for (const [key, limit] of Object.entries(limits)) {
        if (row[key] > limit) over.push(`${row.path}: ${key} is ${row[key]}, the budget is ${limit}`);
      }
    }
    if (over.length) {
      console.error(`Over the page weight budget (scripts/page-budget.json):\n  ${over.join('\n  ')}`);
      process.exit(1);
    }
    console.log('Within the page weight budget.');
  }
}
