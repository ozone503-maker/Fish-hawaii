// Fish Hawaii fight tester for bots: runs real shore-game fights with no 3D and prints the results as plain text.
// https://fishhawaii.space/api/fish-test?fish=ulua&rod=stock&reel=spin5&line=mono80&style=smart&runs=100
// Unlisted. Not linked from any game page.
import { CATALOG, STYLES, rigOf, fightOnce, pickFish, rng, lbOf } from '../fight/core.mjs';
import DATA from '../fight/data.mjs';

const pct = (n, d) => d ? Math.round(n / d * 100) : 0;
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const one = v => Array.isArray(v) ? v[0] : v;

const HELP = `Fish Hawaii fight tester

Runs real fights from the shore game (the same fight math, fish and gear) with no graphics, then prints what happened.

Parameters, all optional:
  spot   ${Object.keys(DATA.spots).join(', ')} (default kalae)
  fish   ${DATA.fish.filter(f => !f.hand).map(f => f.id).join(', ')}, or any (default any: picks what bites the way the game does)
  bait   opae, hee, ika, opelu, little, big, live, lure (default hee)
  rod    ${CATALOG.filter(i => i.cat === 'rod').map(i => i.id).join(', ')} (default stock)
  reel   ${CATALOG.filter(i => i.cat === 'reel').map(i => i.id).join(', ')} (default spin5)
  line   ${CATALOG.filter(i => i.cat === 'line').map(i => i.id).join(', ')} (default mono80)
  style  ${Object.keys(STYLES).join(', ')}, or all (default smart)
  drag   drag in lb, overrides the style's own setting
  cast   cast distance in metres (default 45)
  rigm   kite or bag rig distance in metres, Ka Lae only (bag about 150, kite about 260); fights start that far out with the clip popped
  depth  bottom, mid, surface (default bottom)
  tod    dawn, day, dusk, night (default dusk)
  runs   how many fights, 1 to 500 (default 100)
  seed   a number, to repeat the exact same fights
  format text or json (default text)

Styles:
${Object.entries(STYLES).map(([k, v]) => `  ${k}: ${v}`).join('\n')}
`;

function batch(q, style, seed) {
  const spot = DATA.spots[q.spot] || DATA.spots.kalae, spotId = DATA.spots[q.spot] ? q.spot : 'kalae';
  const rig = rigOf(q.rod, q.reel, q.line), bait = q.bait || 'hee', depth = ['mid', 'surface'].includes(q.depth) ? q.depth : 'bottom', tod = q.tod || 'dusk';
  const castM = Math.max(5, Math.min(130, +q.cast || 45));
  const rigM = spotId === 'kalae' && +q.rigm > 0 ? Math.max(60, Math.min(320, +q.rigm)) : 0;
  const runs = Math.max(1, Math.min(500, Math.round(+q.runs || 100)));
  const rnd = rng(seed);
  const bottom = spot.bed[0] + spot.bed[1] * castM + spot.bed[2] * castM * castM;
  const depthM = depth === 'surface' ? 2.5 : depth === 'mid' ? Math.min(22, bottom * .5) : bottom - 1;
  const fixed = q.fish && q.fish !== 'any' ? DATA.fish.find(f => f.id === q.fish) : null;
  const out = [];
  for (let i = 0; i < runs; i++) {
    const f = fixed || pickFish(DATA.fish, spot, bait, tod, rigM ? 2 : depthM, rnd, rigM);
    if (!f) break;
    out.push(fightOnce({ f, spot, bait, rig, style, dragLb: +q.drag || 0, castM, depth, rnd, rigM }));
  }
  return { setup: { spot: spotId, fish: fixed ? fixed.id : 'any', bait, rod: rig.rod, reel: rig.reel, line: rig.line, lineLb: rig.lb, maxDragLb: Math.round(lbOf(rig.maxDrag)), style, castM, rigM, depth, depthM: +depthM.toFixed(1), tod, seed, runs: out.length }, fights: out };
}

function summary(b) {
  const F = b.fights, n = F.length, L = F.filter(f => f.landed);
  const by = k => F.filter(f => f.outcome === k).length;
  const s = { fights: n, landedPct: pct(L.length, n), snappedPct: pct(by('snap'), n), cutOnLavaPct: pct(by('cut'), n), hookPulledPct: pct(by('pulled'), n), shookOffPct: pct(by('shook'), n), thrownOnJumpPct: pct(by('thrown'), n), spooledPct: pct(by('spooled'), n), sharkPct: pct(by('shark'), n), timedOutPct: pct(by('timeout'), n),
    avgSeconds: +avg(F.map(f => f.seconds)).toFixed(1), avgSecondsLanded: +avg(L.map(f => f.seconds)).toFixed(1), avgLbLanded: +avg(L.map(f => f.lb)).toFixed(1), biggestLb: Math.max(0, ...L.map(f => f.lb)), trophies: L.filter(f => f.trophy).length, prized: L.filter(f => f.prized).length,
    avgPeakStrainPct: Math.round(avg(F.map(f => f.peakStrainPct))), avgLineTakenM: Math.round(avg(F.map(f => f.lineTakenM))), kduTotal: L.reduce((a, f) => a + f.kdu, 0), kduPerFight: +(L.reduce((a, f) => a + f.kdu, 0) / Math.max(n, 1)).toFixed(1) };
  const perFish = {};
  for (const f of F) { const p = perFish[f.fish] || (perFish[f.fish] = { fights: 0, landed: 0, lb: [] }); p.fights++; if (f.landed) { p.landed++; p.lb.push(f.lb) } }
  for (const k in perFish) { const p = perFish[k]; perFish[k] = { fights: p.fights, landedPct: pct(p.landed, p.fights), avgLbLanded: +avg(p.lb).toFixed(1) } }
  return { ...s, perFish };
}

function text(b, s) {
  const u = b.setup, lines = [];
  lines.push(`Setup: ${u.spot}, fish ${u.fish}, bait ${u.bait}, ${u.depth} (${u.depthM} m), cast ${u.castM} m, ${u.tod}. Rig ${u.rod} + ${u.reel} + ${u.line} (${u.lineLb} lb, drag up to ${u.maxDragLb} lb). Style ${u.style}. Seed ${u.seed}.`);
  lines.push(`${s.fights} fights: landed ${s.landedPct}%, snapped ${s.snappedPct}%, cut on lava ${s.cutOnLavaPct}%, hook pulled ${s.hookPulledPct}%, shook off ${s.shookOffPct}%, thrown on a jump ${s.thrownOnJumpPct}%, spooled ${s.spooledPct}%, manō ${s.sharkPct}%, still fighting at 10 min ${s.timedOutPct}%.`);
  lines.push(`Time: ${s.avgSeconds} s a fight on average, ${s.avgSecondsLanded} s for the ones landed. Peak line strain ${s.avgPeakStrainPct}% on average. Line the fish took: ${s.avgLineTakenM} m on average.`);
  lines.push(`Landed fish average ${s.avgLbLanded} lb, biggest ${s.biggestLb} lb, ${s.trophies} trophy, ${s.prized} prized. Kudoken: ${s.kduTotal} KDU in total, ${s.kduPerFight} per fight.`);
  lines.push('By fish: ' + Object.entries(s.perFish).map(([k, p]) => `${k} ${p.fights} fights, ${p.landedPct}% landed, ${p.avgLbLanded} lb avg`).join('; ') + '.');
  lines.push('');
  lines.push('Each fight: fish, lb, result, seconds, drag lb, peak strain %, line taken m, runs, jumps, heads turned, KDU');
  b.fights.forEach((f, i) => lines.push(`${i + 1}. ${f.fish} ${f.lb} lb, ${f.why}, ${f.seconds} s, drag ${f.dragLb}, strain ${f.peakStrainPct}%, took ${f.lineTakenM} m, ${f.runs} runs, ${f.jumps} jumps, ${f.headsTurned} turned, ${f.kdu} KDU`));
  return lines.join('\n');
}

export default function handler(req, res) {
  const url = new URL(req.url, 'https://fishhawaii.space');
  const q = Object.fromEntries([...url.searchParams.entries()].map(([k, v]) => [k, one(v).trim().toLowerCase()]));
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!url.searchParams.toString() || q.help !== undefined) { res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end(HELP + '\nExample: /api/fish-test?fish=ulua&rod=bigame&reel=conv&line=braid130&style=all&runs=100\n') }
  const seed = Number.isFinite(+q.seed) && q.seed !== '' ? +q.seed : Math.floor(Math.random() * 1e9);
  const styles = q.style === 'all' ? Object.keys(STYLES) : [STYLES[q.style] ? q.style : 'smart'];
  const results = styles.map(st => { const b = batch(q, st, seed); return { ...b, summary: summary(b) } });
  if (q.format === 'json') { res.setHeader('Content-Type', 'application/json; charset=utf-8'); return res.end(JSON.stringify(results.length === 1 ? results[0] : results)) }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(results.map(r => (styles.length > 1 ? `=== Style: ${r.setup.style} ===\n` : '') + text(r, r.summary)).join('\n\n') + '\n');
}
