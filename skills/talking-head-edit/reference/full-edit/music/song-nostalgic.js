// Nostalgic "slowed + reverb" lo-fi bed for the Kickstarter talk edit.
// Written at 80 BPM, then slowed to 0.875x with ffmpeg (asetrate) so pitch and tempo drop together
// (~70 BPM, a little under a whole tone down) - that's what gives the warm, sleepy, tape-slowed sound.
//   PREVIEW=30 node music/song-nostalgic.js   -> music/out/nostalgic-pre.wav (then slowed by the render step)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { m, makeClock } = require('./engine/music');
const TL = require(process.env.TL || '../src/timeline.json');

const SLOW = 0.875;                       // final = pre / SLOW in time
const fps = TL.fps;
const FINAL = process.env.PREVIEW ? Number(process.env.PREVIEW) : TL.total / fps + 0.5;
const pre = (t) => t * SLOW;              // a moment on the final video -> time in this (pre-slow) render
const DURATION = pre(FINAL) + 1.5;
const chapterStarts = TL.segments.filter((s) => s.chapter && s.chapter !== 'intro').map((s) => s.from / fps).filter((t) => t < FINAL);
const BPM = 80, BEAT = 60 / BPM, BAR = BEAT * 4, E = BEAT / 2;

// Ab major / F minor: soft, a bit wistful. [voicing..., bass]
const CH = {
  Abmaj9: ['C4', 'Eb4', 'G4', 'Bb4', 'Ab1'],
  Gm7:    ['Bb3', 'D4', 'F4', 'A4', 'G1'],   // A natural = the little lift
  Fm9:    ['Ab3', 'C4', 'Eb4', 'G4', 'F1'],
  Bb7sus: ['Ab3', 'C4', 'Eb4', 'F4', 'Bb1'],
  Dbmaj7: ['C4', 'F4', 'Ab4', 'Db4', 'Db2'],
  Cm7:    ['Bb3', 'Eb4', 'G4', 'C4', 'C2'],
};
const LOOP = ['Abmaj9', 'Gm7', 'Fm9', 'Bb7sus'];
const LOOP_B = ['Dbmaj7', 'Cm7', 'Fm9', 'Bb7sus'];

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), pad = bus(), lead = bus(), verb = bus(), dly = bus(), dust = bus();

const sw = (step) => step * E / 2 + (step % 2 ? 0.07 * E : 0);   // 16th steps with lazy swing
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

// ---- Rhodes chords: rolled, slightly detuned pair, behind the beat ----
function rhodes(t, name, len, g) {
  const v = CH[name].slice(0, 4);
  v.forEach((n, k) => {
    const st = t + 0.012 * k + 0.015;
    const a = I.epiano(m(n) - 0.06, len, { index: 0.55, decay: 2.2 });
    const b = I.epiano(m(n) + 0.07, len, { index: 0.45, decay: 2.4 });
    keys.addStereo(a, b, st, g);
    verb.addMono(a, st, g * 0.5);
  });
}
// ---- soft guitar melody (the "nostalgia" line), one phrase per 2 bars ----
const PHRASES = [
  [['Eb5', 0, 2], ['C5', 2, 1], ['Bb4', 3, 3], ['G4', 8, 2], ['Ab4', 10, 1], ['Bb4', 11, 4]],
  [['C5', 0, 3], ['Bb4', 3, 1], ['Ab4', 4, 2], ['F4', 6, 4], ['Eb4', 12, 3]],
];
function melody(t0, phrase, g) {
  for (const [n, s, d] of phrase) {
    const t = t0 + s * E + 0.02;
    const x = I.guitar(m(n), d * E, { bright: 0.32, sustain: 0.997, seed: s + 3 });
    lead.addMono(x, t, g);
    verb.addMono(x, t, g * 0.9);
    dly.addMono(x, t, g * 0.35);
  }
}
// ---- dusty kit ----
const K = I.kick({ tail: 0.3, punch: 0.35 }), S = I.snare({ tone: 0.45, snap: 0.25, decay: 0.18 }), H = I.hat(false, 5), RIM = I.rim(0.7, 3);
function beatBar(t0, { fill = false, minT = 0 } = {}) {
  const kick = 'X.....x...x.....', snr = '....X.......X...', hat = 'x.o.x.o.x.o.x.oo';
  for (let i = 0; i < 16; i++) {
    const t = t0 + sw(i);
    if (t < minT - 0.001) continue;
    if (kick[i] !== '.') drums.addMono(K, t, kick[i] === 'X' ? 0.55 : 0.4);
    if (snr[i] !== '.') { drums.addMono(S, t + 0.018, 0.3); verb.addMono(S, t + 0.018, 0.06); }
    if (hat[i] !== '.') drums.addMono(H, t, (hat[i] === 'x' ? 0.06 : 0.03) * (0.8 + 0.4 * rnd()));
  }
  if (fill) drums.addMono(RIM, t0 + sw(14), 0.1);
}
function bassBar(t0, name) {
  const r = m(CH[name][4]) + 12;
  bass.addMono(I.bass(r, BEAT * 2.6, { bright: 0.08, sub: 1.1 }), t0 + 0.01, 0.42);
  bass.addMono(I.bass(r + 7, BEAT * 0.9, { bright: 0.06, sub: 1.1 }), t0 + sw(10), 0.3);
}
function padBar(t0, name) {
  for (const n of CH[name].slice(0, 3)) {
    const { L, R } = I.padNote(m(n) - 12, BAR + 0.4, { cutoff: 520, attack: 0.9, release: 1.6, detune: 0.08 });
    pad.addStereo(L, R, t0, 0.022);
  }
}

// ---- arrangement (pre-slow time). Intro under the opening: keys + crackle only. Drums enter on the first chapter cut.
const c = makeClock({ bpm: BPM, offset: 0 });
const bars = Math.ceil(DURATION / BAR);
const drumsIn = chapterStarts.length ? pre(chapterStarts[0]) : BAR * 4;
for (let b = 0; b < bars; b++) {
  const t0 = c.T(b);
  const name = (Math.floor(b / 4) % 2 ? LOOP_B : LOOP)[b % 4];
  rhodes(t0, name, BEAT * 3.2, 0.075);
  if (b % 4 === 2) rhodes(t0 + sw(10), name, BEAT * 1.2, 0.04);  // little re-strike
  padBar(t0, name);
  const withBeat = t0 + BAR > drumsIn + 0.01;
  if (withBeat) {
    if (b % 16 < 14) beatBar(t0, { fill: b % 4 === 3, minT: drumsIn });  // drums breathe out for 2 bars every 16
    bassBar(t0 < drumsIn ? drumsIn : t0, name);
  }
  if (withBeat && b % 2 === 0) melody(t0, PHRASES[(b / 2) % 2], 0.16);
}
// a soft swell + music-box chime on each chapter cut
for (const t of chapterStarts.map(pre)) {
  for (const n of ['Eb6', 'C6', 'Ab5']) { const x = I.musicBox(m(n), { decay: 1.8 }); verb.addMono(x, t + 0.03 + 0.09 * ['Eb6', 'C6', 'Ab5'].indexOf(n), 0.05); lead.addMono(x, t + 0.03 + 0.09 * ['Eb6', 'C6', 'Ab5'].indexOf(n), 0.025); }
}
// vinyl crackle + hiss under everything
{ const v = I.vinyl(DURATION, { crackle: 1.6, hiss: 1.4, seed: 11 }); const v2 = I.vinyl(DURATION, { crackle: 1.2, hiss: 1.4, seed: 23 }); dust.addStereo(v, v2, 0, 0.55); }

const stems = {
  drums, bass, keys, pad, lead, dust,
  verb: reverb(verb, { room: 0.93, damp: 0.6 }),   // big, dark room
  dly: pingpong(dly, BEAT * 0.75, 0.38, 1800),
};
const GAIN = { drums: 0.8, bass: 0.55, keys: 1.5, pad: 2.2, lead: 1.1, dust: 1, verb: 1.35, dly: 0.8 };
const mix = MIX.mixdown(stems, GAIN, process.env.STEMS ? { stemDir: path.join(__dirname, 'out', 'stems') } : {});
MIX.lofi(mix, { wow: 1.6, flutter: 1.2, lowpass: 3400, sat: 1.4 });   // warped tape, dark top end
MIX.highpass(mix, 45);
MIX.fadeOut(mix, pre(FINAL) - 3 * SLOW, pre(FINAL));
const M = MIX.master(mix, 0.7, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', process.env.OUT || 'nostalgic-pre.wav'), mix);
console.log(`nostalgic-pre.wav ${DURATION.toFixed(2)}s pre-slow (-> ${FINAL}s final)`, M.lufs !== undefined ? `${M.lufs.toFixed(1)} LUFS` : '', 'chapters', chapterStarts);
