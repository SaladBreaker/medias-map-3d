// Verificări rapide, fără browser: importuri, fișiere cerute de joc, date, mărimi.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../public/', import.meta.url));
const MAX_MB = 5;
const errors = [];
const exists = p => fs.statSync(path.join(ROOT, p), { throwIfNoEntry: false })?.isFile();
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// 1. Fiecare import relativ duce la un fișier care exportă numele cerut.
const mods = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
const exportsOf = f => {
  const src = read('js/' + f), names = new Set();
  for (const m of src.matchAll(/\bexport\s+(?:async\s+)?(?:function\s*\*?|class)\s+([\w$]+)/g)) names.add(m[1]);
  for (const m of src.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
    for (const n of m[1].split(',')) names.add(n.trim().split(/\s+as\s+/).pop());
  }
  // export const a=…,b=…: numele de după virgulă nu se pot separa sigur, deci se caută direct în linie
  const consts = [...src.matchAll(/\bexport\s+(?:const|let|var)\s+(.*)/g)].map(m => m[1]).join('\n');
  return n => names.has(n) || new RegExp(`(^|[,{\\s])${n.replace(/\$/g, '\\$')}\\s*[=,}]`, 'm').test(consts);
};
let imports = 0;
for (const f of mods) {
  for (const m of read('js/' + f).matchAll(/\bimport\s*(?:([^'"()]*?)\s*from\s*)?['"](\.[^'"]+)['"]/g)) {
    imports++;
    const target = path.posix.normalize(m[2]);
    if (!exists('js/' + target)) { errors.push(`js/${f}: lipsește ${m[2]}`); continue; }
    const has = exportsOf(target);
    for (const n of (m[1]?.match(/\{([^}]*)\}/)?.[1] ?? '').split(',').map(s => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
      if (!has(n)) errors.push(`js/${f}: ${m[2]} nu exportă ${n}`);
    }
  }
}
if (!imports) errors.push('niciun import găsit: verificarea nu mai înțelege codul');

// 2. Fișierele locale cerute de index.html există.
for (const m of read('index.html').matchAll(/\b(?:src|href)="(?!https?:|#|data:)([^"]+)"/g)) {
  if (!exists(m[1])) errors.push(`index.html: lipsește ${m[1]}`);
}

// 3. Datele se citesc și au părțile de care jocul are nevoie.
const KEYS = {
  'data/terrain.json': ['x0', 'z0', 'nx', 'nz', 'c', 'h'],
  'data/map.json': ['names', 'nodes', 'edges', 'places', 'trees', 'walls'],
  'data/buildings.json': ['keys', 'names', 'b'],
  'data/inaltimi.json': ['nota', 's', 'h'],
  'data/streets.json': ['pav'],
  'data/curti.json': ['t'],
};
const data = {};
for (const [f, keys] of Object.entries(KEYS)) {
  try {
    const d = data[f] = JSON.parse(read(f));
    for (const k of keys) if (!(k in d)) errors.push(`${f}: lipsește cheia ${k}`);
    if (f.includes('terrain') && d.h?.length !== (d.nx + 1) * (d.nz + 1)) errors.push(`${f}: ${d.h?.length} înălțimi, așteptate ${(d.nx + 1) * (d.nz + 1)}`);
  } catch (e) { errors.push(`${f}: ${e.message}`); }
}

// Contururile și înălțimile stau separat din cauza licențelor și se unesc după numărul rândului.
const rows = data['data/buildings.json']?.b?.length, hs = data['data/inaltimi.json'];
if (hs && (hs.s?.length !== rows || hs.h?.length !== rows)) errors.push(`data/inaltimi.json: ${hs.s?.length} tipuri și ${hs.h?.length} înălțimi pentru ${rows} clădiri`);

// 4. Niciun fișier uriaș ajuns din greșeală în joc.
let total = 0;
for (const f of fs.readdirSync(ROOT, { recursive: true })) {
  const s = fs.statSync(path.join(ROOT, f));
  if (!s.isFile()) continue;
  total += s.size;
  if (s.size > MAX_MB * 2 ** 20) errors.push(`${f}: ${(s.size / 2 ** 20).toFixed(1)} MB, limita este ${MAX_MB} MB`);
}

for (const e of errors) console.error('✗ ' + e);
if (errors.length) process.exit(1);
console.log(`✓ ${mods.length} module, ${imports} importuri, ${Object.keys(KEYS).length} fișiere de date, ${(total / 2 ** 20).toFixed(1)} MB în total`);
