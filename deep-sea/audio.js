// Sound and phone vibration for the offshore games. Everything is synthesised, no files.
// Vibration works on Android browsers. iPhone Safari has no web vibration.
export const AU = { ctx: null, on: true };
let eng, engG, sea, seaG, clk, clkG, clkF, whine, whineG, master;
function noiseBuf(c, s = 2) { const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b }
export function audioStart() {
  if (AU.ctx) { AU.ctx.resume(); return }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const c = AU.ctx = new C(); master = c.createGain(); master.gain.value = .8; master.connect(c.destination);
  // diesel / outboard hum
  eng = [c.createOscillator(), c.createOscillator()]; eng[0].type = 'sawtooth'; eng[1].type = 'square'; eng[0].frequency.value = 42; eng[1].frequency.value = 43.3;
  const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 180; engG = c.createGain(); engG.gain.value = 0;
  eng.forEach(o => { o.connect(ef); o.start() }); ef.connect(engG); engG.connect(master);
  // sea wash
  sea = c.createBufferSource(); sea.buffer = noiseBuf(c, 3); sea.loop = true; const sf = c.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 600; seaG = c.createGain(); seaG.gain.value = .05;
  sea.connect(sf); sf.connect(seaG); seaG.connect(master); sea.start();
  // reel clicker: a square wave at the click rate through a bright band-pass
  clk = c.createOscillator(); clk.type = 'square'; clk.frequency.value = 30; clkF = c.createBiquadFilter(); clkF.type = 'bandpass'; clkF.frequency.value = 3200; clkF.Q.value = 1.4;
  clkG = c.createGain(); clkG.gain.value = 0; clk.connect(clkF); clkF.connect(clkG); clkG.connect(master); clk.start();
  // line strain whine
  whine = c.createOscillator(); whine.type = 'sine'; whine.frequency.value = 900; whineG = c.createGain(); whineG.gain.value = 0; whine.connect(whineG); whineG.connect(master); whine.start();
}
const set = (p, v, t = .08) => { if (AU.ctx) p.setTargetAtTime(v, AU.ctx.currentTime, t) };
export function setEngine(k) { if (!AU.ctx) return; set(engG.gain, AU.on ? .05 + .12 * k : 0); set(eng[0].frequency, 38 + 40 * k); set(eng[1].frequency, 39.5 + 42 * k) }
export function setSea(k) { if (AU.ctx) set(seaG.gain, AU.on ? .03 + .05 * k : 0, .4) }
// line pays out at m/s: the ratchet screams
export function setClicker(ms, drag) { if (!AU.ctx) return; const rate = Math.min(420, ms * 55); set(clk.frequency, Math.max(8, rate), .03); set(clkG.gain, AU.on && ms > .05 ? Math.min(.22, .05 + ms * .03) : 0, .03); set(clkF.frequency, 2400 + drag * 30, .1) }
export function setStrain(k) { if (!AU.ctx) return; set(whineG.gain, AU.on && k > .75 ? (k - .75) * .25 : 0, .05); set(whine.frequency, 700 + k * 900, .05) }
export function burst(freq = 800, type = 'lowpass', dur = .4, vol = .3) {
  if (!AU.ctx || !AU.on) return; const c = AU.ctx, s = c.createBufferSource(); s.buffer = noiseBuf(c, dur + .05);
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = c.createGain(); g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start();
}
export function pop() { burst(2500, 'highpass', .08, .5) }
export function splash(k = 1) { burst(900, 'lowpass', .5 + k * .3, .25 + k * .2) }
export function snap() { burst(4000, 'highpass', .12, .7); burst(300, 'lowpass', .5, .4) }
export function chime(up = true) {
  if (!AU.ctx || !AU.on) return; const c = AU.ctx;
  (up ? [523, 659, 784, 1046] : [392, 330, 262]).forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime + i * .12); g.gain.linearRampToValueAtTime(.18, c.currentTime + i * .12 + .02); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + i * .12 + .5); o.connect(g); g.connect(master); o.start(c.currentTime + i * .12); o.stop(c.currentTime + i * .12 + .6) });
}

// ---- haptics: pulses whose length tracks the pull on the line ----
export const HAP = { on: true, last: 0 };
export function buzz(p) { if (!HAP.on) return; try { navigator.vibrate && navigator.vibrate(p) } catch (e) { } }
export function hapticTick(now, k, running) {
  if (!HAP.on || !navigator.vibrate) return;
  const gap = running ? 90 : 170 - 100 * k;
  if (now - HAP.last < gap) return; HAP.last = now;
  if (k < .04 && !running) return;
  const on = running ? 90 : Math.round(15 + 115 * k * k); // light tick 15 ms up to a 130 ms tug
  buzz(k > .85 ? [70, 45, 70, 45, 70] : on);
}
