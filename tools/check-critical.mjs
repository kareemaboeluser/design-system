#!/usr/bin/env node
/* Compares the custom properties in tokens/critical.css against tokens/tokens.css,
   scope by scope: :root against :root, [data-theme="dark"] against itself.
   A mismatch means the first paint uses one value and the full stylesheet
   another — a flash, not a break, but still a defect.
   Run before cutting a tag:  node tools/check-critical.mjs  */
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

/* Top-level blocks only: anything inside @media is a state override (reduced
   motion sets --dur-* to 1ms), and the critical file copies the default state. */
function topLevelBlocks(raw) {
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');  // comments out first, so a selector never carries one
  const blocks = [];
  let i = 0, depth = 0, selectorStart = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '{') {
      const selector = css.slice(selectorStart, i).trim();
      if (depth === 0 && selector && !selector.startsWith('@')) {
        let d = 0, j = i;
        for (; j < css.length; j++) { if (css[j] === '{') d++; else if (css[j] === '}') { d--; if (d === 0) break; } }
        blocks.push({ selector, body: css.slice(i + 1, j) });
        i = j + 1; selectorStart = i; continue;
      }
      depth++;
    } else if (ch === '}') { depth = Math.max(0, depth - 1); if (depth === 0) selectorStart = i + 1; }
    else if (ch === ';' && depth === 0) selectorStart = i + 1;
    i++;
  }
  return blocks;
}

const props = body => {
  const out = {};
  for (const m of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+);/g)) out[m[1]] = m[2].trim();
  return out;
};

function scopeMap(css, selector) {
  const out = {};
  for (const b of topLevelBlocks(css)) {
    if (b.selector.split(',').map(s => s.trim()).includes(selector)) Object.assign(out, props(b.body));
  }
  return out;
}

function resolve(map, value, depth = 0) {
  if (depth > 8) return value;
  return value.replace(/var\((--[a-z0-9-]+)\)/g, (_, n) => (n in map ? resolve(map, map[n], depth + 1) : `var(${n})`));
}

let bad = 0, checked = 0;
for (const selector of [':root', '[data-theme="dark"]']) {
  const src = scopeMap(read('tokens/tokens.css'), selector);
  const crit = scopeMap(read('tokens/critical.css'), selector);
  if (!Object.keys(crit).length) continue;
  for (const [name, value] of Object.entries(crit)) {
    checked++;
    if (!(name in src)) { console.log(`${selector} ${name}: not in tokens.css`); bad++; continue; }
    const a = resolve(crit, value).replace(/\s+/g, ' '), b = resolve(src, src[name]).replace(/\s+/g, ' ');
    if (a !== b) { console.log(`drift ${selector} ${name}: critical "${a}" vs tokens "${b}"`); bad++; }
  }
}
console.log(`${checked} properties checked across two scopes, ${bad} mismatched`);
process.exit(bad ? 1 : 0);
