#!/usr/bin/env node
/* Reads the @preset markers out of the motion layers and writes the real
   numbers into motion.html, so the page cannot claim a cost the files do not
   have. Also writes tokens/motion-presets.json for anything that wants the
   table without parsing HTML.

   Measured frame numbers come from tokens/motion-measured.json when it exists
   (written by the browser pass), and are left as 0 for presets that run no
   JavaScript at all.

   Run after editing any motion layer:  node tools/build-motion-costs.mjs    */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

function presetsIn(file) {
  const src = read(file);
  const out = {};
  const re = /\/\* @preset ([\w-]+) \*\/([\s\S]*?)\/\* @end \*\//g;
  let m;
  while ((m = re.exec(src))) out[m[1]] = Buffer.byteLength(m[2].trim(), 'utf8');
  return out;
}

const css = Object.assign({}, presetsIn('system/motion-presets.css'), presetsIn('system/motion-rtl.css'));
const js = presetsIn('system/motion-presets.js');

let measured = {};
const measuredPath = path.join(root, 'tokens/motion-measured.json');
if (fs.existsSync(measuredPath)) {
  measured = JSON.parse(fs.readFileSync(measuredPath, 'utf8'));
}

const table = {};
const names = new Set([...Object.keys(css), ...Object.keys(js)]);
for (const name of names) {
  table[name] = {
    css: css[name] || 0,
    js: js[name] || 0,
    ms: measured[name] != null ? measured[name].ms : (js[name] ? null : 0),
    frames: measured[name] != null ? measured[name].frames : null
  };
}
fs.writeFileSync(path.join(root, 'tokens/motion-presets.json'), JSON.stringify(table, null, 2) + '\n');

/* --- the per-preset chips ------------------------------------------------ */
let html = read('motion.html');
let filled = 0;
for (const [name, cost] of Object.entries(table)) {
  const put = (key, value) => {
    const re = new RegExp(`(<b data-cost="${key}">)([^<]*)(</b>)`, 'g');
    html = html.replace(re, (_, a, _old, c) => { filled++; return a + value + c; });
  };
  put(name + '.css', cost.css.toLocaleString('en-US'));
  if (cost.ms !== null) put(name + '.ms', String(cost.ms));
  if (js[name]) put(name + '.js', cost.js.toLocaleString('en-US'));
}

/* --- the file table ----------------------------------------------------- */
const files = ['system/motion.css', 'system/motion-presets.css', 'system/motion-rtl.css',
               'system/motion.js', 'system/motion-presets.js'];
const kb = n => (n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB');
for (const f of files) {
  const raw = fs.readFileSync(path.join(root, f));
  const gz = zlib.gzipSync(raw, { level: 9 }).length;
  const base = path.basename(f);
  html = html.replace(new RegExp(`(<td class="num" data-size="${base.replace('.', '\\.')}">)([^<]*)(</td>)`),
    (_, a, _o, c) => a + kb(raw.length) + c);
  html = html.replace(new RegExp(`(<td class="num" data-gzip="${base.replace('.', '\\.')}">)([^<]*)(</td>)`),
    (_, a, _o, c) => a + kb(gz) + c);
}

fs.writeFileSync(path.join(root, 'motion.html'), html);

const total = files.reduce((n, f) => n + fs.statSync(path.join(root, f)).size, 0);
console.log(`presets: ${names.size}, chips filled: ${filled}`);
for (const [n, c] of Object.entries(table)) {
  console.log(`  ${n.padEnd(18)} css ${String(c.css).padStart(5)} B   js ${String(c.js).padStart(5)} B   ${c.ms === null ? 'unmeasured' : c.ms + ' ms'}`);
}
console.log(`five files: ${(total / 1024).toFixed(1)} KB raw`);
