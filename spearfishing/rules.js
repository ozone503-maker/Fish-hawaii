// Hawaiʻi rules and weights for the fish you can spear at Ka Lae.
// Size and bag limits: DLNR Division of Aquatic Resources, HAR 13-95 (dlnr.hawaii.gov/dar/?p=115 and ?p=119), checked Dec 2026.
// Weights use the same length-weight curves as the shore game (kg = a * cm^b), so a fish weighs the same in every Fish Hawaii game.

export const RULES = {
  ulua:  { min: 10, bag: 'caranx', rule: 'Ulua and pāpio: 10 in minimum. 20 a day for all ulua and pāpio together.' },
  omilu: { min: 10, bag: 'caranx', rule: 'ʻŌmilu is a pāpio/ulua: 10 in minimum. 20 a day for all ulua and pāpio together.' },
  kala:  { min: 14, bag: 4, rule: 'Kala: 14 in minimum, 4 a day.' },
  uhu:   { min: 14, bag: 2, rule: 'Uhu pālukaluka (redlip parrotfish): 14 in minimum. 2 uhu a day.' },
  moi:   { min: 11, bag: 15, closed: [5, 6, 7], rule: 'Moi: 11 in minimum, 15 a day, closed June through August.' },
  weke:  { min: 0, rule: 'Weke: no minimum to keep. Weke under 7 in are ʻoama, 50 a day.' },
  nenue: { min: 0, rule: 'Nenue: no size or bag limit.' },
  toau:  { min: 0, rule: 'Toʻau: no limit. Brought from French Polynesia in the 1950s, so spearos are welcome to take them.' },
  mu:    { min: 0, rule: 'Mū: no size or bag limit.' },
  humu:  { min: 0, rule: 'Humuhumu ʻeleʻele: no size or bag limit.' },
  rock:  { min: 0, rule: 'Nohu: no limit, but the spines are venomous. Handle with care.' },
  tako:  { minLb: 1, rule: 'Heʻe (tako): 1 lb minimum.' }
};
export const GROUP_BAG = { caranx: 20 };

// kg = a * cm^b, matched to the shore game's size and weight ranges
const LW = {
  ulua: [0.000974, 2.13], omilu: [0.000214, 2.42], mu: [4.78e-05, 2.88], kala: [2.03e-05, 3.03],
  uhu: [0.000385, 2.28], moi: [7.07e-05, 2.68], nenue: [8.43e-05, 2.7], rock: [0.000127, 2.55],
  weke: [1.33e-05, 3.21], toau: [6.31e-06, 3.46], humu: [0.000108, 2.6], tako: [0.000236, 2.1]
};
export const kgOf = (sp, lenM) => { const [a, b] = LW[sp] || [1.5e-05, 3]; return a * Math.pow(lenM * 100, b); };
export const lbOf = kg => kg * 2.20462;
export const inOf = lenM => lenM * 100 / 2.54;

// Can you keep it? Returns { ok, why }
export function legal(sp, lenM, bag, month = new Date().getMonth()) {
  const r = RULES[sp]; if (!r) return { ok: true };
  if (r.closed && r.closed.includes(month)) return { ok: false, why: 'Moi season is closed June through August' };
  if (r.min && inOf(lenM) < r.min) return { ok: false, why: `Under ${r.min} in` };
  if (r.minLb && lbOf(kgOf(sp, lenM)) < r.minLb) return { ok: false, why: `Under ${r.minLb} lb` };
  if (r.bag) {
    const lim = typeof r.bag === 'number' ? r.bag : GROUP_BAG[r.bag];
    const n = bag.filter(f => f.legal && (typeof r.bag === 'number' ? f.sp === sp : RULES[f.sp]?.bag === r.bag)).length;
    if (n >= lim) return { ok: false, why: `Bag limit is ${lim} a day` };
  }
  return { ok: true };
}
