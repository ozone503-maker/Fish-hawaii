// Keeps the guide in step with the games. Run from the repo root: node fish-guide/check.mjs
// Lists every fish a game has that fish.json does not cover, so it can be added.
import { readFileSync, existsSync } from 'fs';
const guide = JSON.parse(readFileSync('fish-guide/fish.json', 'utf8'));
const have = { shore: new Set(), spear: new Set(), deep: new Set() };
for (const s of guide.species) for (const g in s.games || {}) have[g]?.add(s.games[g].id);
const found = { shore: [], spear: [], deep: [] };
if (existsSync('index.html')) found.shore = [...readFileSync('index.html', 'utf8').matchAll(/\{id:'([a-z]+)',haw:'/g)].map(m => m[1]);
const keysOf = f => { if (!existsSync(f)) return []; const t = readFileSync(f, 'utf8'), a = t.indexOf('export const SPECIES'); if (a < 0) return []; const b = t.indexOf('\n};', a); return [...t.slice(a, b).matchAll(/^ {2}([a-z]+): \{/gm)].map(m => m[1]); };
found.spear = keysOf('underwater/species.js');
found.deep = keysOf('deep-sea/species.js');
let missing = 0;
for (const g in found) for (const id of found[g]) if (!have[g].has(id)) { console.log(`${g}: "${id}" is in the game but not in fish-guide/fish.json`); missing++; }
console.log(missing ? `${missing} to add.` : 'Every fish in the games is in the guide.');
process.exit(missing ? 1 : 0);
