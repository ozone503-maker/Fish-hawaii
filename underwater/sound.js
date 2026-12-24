// Underwater sound, made in the browser with Web Audio (no files): the muffled hum of the sea,
// the low rumble of the swell against the cliff, the crackle of snapping shrimp on the reef,
// the diver's regulator and exhaled bubbles. Start it from a tap: browsers only allow audio after one.

export function createUnderwaterSound() {
  let ctx = null, on = true, master, muffle, hum, humGain, roarGain, crackleGain, started = false;

  function noiseBuffer(sec, brown) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    return b;
  }
  // snapping shrimp: thousands of tiny sharp clicks, the background sound of any Hawaiian reef
  function crackleBuffer(sec) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    const n = Math.floor(sec * 260);
    for (let k = 0; k < n; k++) { const at = Math.floor(Math.random() * (d.length - 200)), a = Math.pow(Math.random(), 3) * 0.9; for (let j = 0; j < 90; j++) d[at + j] += (Math.random() * 2 - 1) * a * Math.exp(-j / 12); }
    return b;
  }
  function loop(buf, gain, filt) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    const g = ctx.createGain(); g.gain.value = gain;
    if (filt) { s.connect(filt); filt.connect(g); } else s.connect(g);
    g.connect(muffle); s.start(); return g;
  }
  function biquad(type, f, q = 0.7) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }

  function start() {
    if (started) { ctx?.resume?.(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    started = true;
    master = ctx.createGain(); master.gain.value = on ? 0.9 : 0;
    muffle = biquad('lowpass', 900, 0.5); muffle.connect(master); master.connect(ctx.destination);
    const brown = noiseBuffer(6, true), white = noiseBuffer(4, false);
    humGain = loop(brown, 0.5, biquad('lowpass', 380));
    roarGain = loop(white, 0, biquad('bandpass', 260, 0.6));
    crackleGain = loop(crackleBuffer(5.3), 0.16, biquad('highpass', 2200));
    loop(crackleBuffer(3.7), 0.08, biquad('highpass', 3200));
  }

  function setOn(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 0.9 : 0, ctx.currentTime, 0.1); }

  // depth in metres, heave (-1..1) from the swell, pour (0..1) when white water pours down the cliff,
  // wall: 0..1 how close you are to the cliff
  function update({ depth = 5, heave = 0, pour = 0, wall = 0, night = false } = {}) {
    if (!ctx || !started) return;
    const t = ctx.currentTime;
    muffle.frequency.setTargetAtTime(380 + 700 * Math.exp(-depth / 10), t, 0.3);
    humGain.gain.setTargetAtTime(0.35 + 0.25 * (0.5 + 0.5 * heave) * Math.exp(-depth / 25), t, 0.4);
    roarGain.gain.setTargetAtTime(0.9 * pour * (0.3 + 0.7 * wall) * Math.exp(-depth / 12), t, 0.25);
    crackleGain.gain.setTargetAtTime((night ? 0.24 : 0.15) * (0.6 + 0.4 * Math.exp(-Math.abs(depth - 8) / 12)), t, 0.5);
  }

  // regulator: a hiss as the diver breathes in
  function breathIn(dur = 1.1) {
    if (!ctx || !on) return; const t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = noiseBuffer(dur + 0.2, false);
    const f = biquad('bandpass', 2400, 1.2), g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.25); g.gain.linearRampToValueAtTime(0.11, t + dur - 0.15); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.1);
  }
  // exhaled bubbles: a run of low bloops and a rush of air
  function breathOut(dur = 1.4) {
    if (!ctx || !on) return; const t = ctx.currentTime;
    const n = 16;
    for (let i = 0; i < n; i++) bloop(t + (i / n) * dur * (0.8 + Math.random() * 0.4), 0.06 + Math.random() * 0.08);
    const s = ctx.createBufferSource(); s.buffer = noiseBuffer(dur + 0.2, true);
    const f = biquad('lowpass', 500), g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(muffle); s.start(t); s.stop(t + dur + 0.1);
  }
  function bloop(at, gain = 0.1) {
    if (!ctx || !on) return; at = at ?? ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), f0 = 180 + Math.random() * 380;
    o.type = 'sine'; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0 * 2.2, at + 0.06);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, at + 0.09);
    o.connect(g); g.connect(muffle); o.start(at); o.stop(at + 0.12);
  }
  // a hunter's strike: a muffled thump through the water
  function thump(gain = 0.5) {
    if (!ctx || !on) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(muffle); o.start(t); o.stop(t + 0.4);
  }

  return { start, setOn, update, breathIn, breathOut, bloop, thump, get on() { return on; }, get started() { return started; } };
}
