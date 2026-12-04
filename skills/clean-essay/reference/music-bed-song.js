// "How to Get Into Comics" — background music bed, timed to the video (495.67 s).
// Jazzy lo-fi at 84 BPM in F. Each chapter has its own chord loop; a music-box sting plays on every
// chapter card; the "comment being sent" gets a rising marimba run and a ting when it lands.
//   LUFS=-14 node song.js   (STEMS=1 also writes stems)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const { m, makeClock, placeBar } = require('./engine/music');

// ---------- timeline (seconds, from the video's frame ranges at 30 fps) ----------
const DURATION = 14870 / 30;                       // 495.67
const SEND = 150 / 30, FLY0 = SEND + 20 / 30, FLY1 = SEND + 80 / 30, LAND = SEND + 82 / 30;
const CH = [1672 / 30, 6311 / 30, 10592 / 30];      // chapter cards 01, 02, 03
const END = 14093 / 30, SOURCES = 14570 / 30;
const BPM = 84, BEAT = 60 / BPM, BAR = BEAT * 4;
const STING = BAR * 1.25;                           // the groove resumes this long after a chapter card

const CHORD = {
  Fmaj7: { notes: ['A3', 'C4', 'E4'], bass: 'F2' },
  Dm7: { notes: ['A3', 'C4', 'F4'], bass: 'D2' },
  Gm7: { notes: ['Bb3', 'D4', 'F4'], bass: 'G1' },
  C7: { notes: ['Bb3', 'E4', 'G4'], bass: 'C2' },
  Bbmaj7: { notes: ['A3', 'D4', 'F4'], bass: 'Bb1' },
  A7: { notes: ['G3', 'C#4', 'E4'], bass: 'A1' },
  Am7: { notes: ['G3', 'C4', 'E4'], bass: 'A1' },
  Fmaj9: { notes: ['A3', 'E4', 'G4', 'C5'], bass: 'F1' },
};

// sections: [start, end, chord loop (one chord per bar), name]
const SECTIONS = [
  [SEND + 4.1, CH[0], ['Fmaj7', 'Dm7', 'Gm7', 'C7'], 'chapter 1 (viewer comment)'],
  [CH[0] + STING, CH[1], ['Dm7', 'Bbmaj7', 'Gm7', 'A7'], 'chapter 01'],
  [CH[1] + STING, CH[2], ['Gm7', 'C7', 'Fmaj7', 'Dm7'], 'chapter 02'],
  [CH[2] + STING, END, ['Bbmaj7', 'C7', 'Am7', 'Dm7'], 'chapter 03'],
];

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), bell = bus(), fx = bus();
const verb = bus(), dly = bus();

const chords = [];
const addChord = (t0, t1, name) => { const c = CHORD[name]; chords.push({ t0, t1, name, notes: c.notes.map(m), bass: m(c.bass) }); };
const chordAt = (t) => chords.find((c) => t >= c.t0 && t < c.t1) || null;
const padChord = (t0, t1, name, g = 0.07, cutoff = 900) => {
  for (const n of CHORD[name].notes) { const { L, R } = I.padNote(m(n), t1 - t0, { cutoff, attack: 0.6, release: 1.6 }); pad.addStereo(L, R, t0, g); }
};

// the hook (8th-note grid: [note, start8th, dur8ths]), a little comic-strip tune
const HOOK = [
  [['C5', 0, 2], ['A4', 2, 1], ['C5', 3, 1], ['F5', 4, 3], ['E5', 7, 1]],
  [['D5', 0, 2], ['C5', 2, 1], ['A4', 3, 1], ['G4', 4, 4]],
];
const musicBox = (notes, g = 0.16) => { for (const n of notes) { const x = I.musicBox(n.midi); bell.addMono(x, n.t, g); verb.addMono(x, n.t, g * 1.1); dly.addMono(x, n.t, g * 0.5); } };
const CRASH = I.crash(18);

// ---------- intro: title (0-5 s) ----------
{
  const c = makeClock({ bpm: BPM, offset: 0.4 });
  padChord(0, SEND + 0.6, 'Fmaj7', 0.06);
  musicBox([...placeBar(c, HOOK[0], 0, 12), ...placeBar(c, HOOK[1], 1, 12)]);
  bass.addMono(I.bass(m('F2'), 4, { bright: 0.2, sub: 1 }), 0.4, 0.35);
}
// ---------- the comment being sent (5-9 s) ----------
{
  padChord(SEND, SEND + 4.4, 'Dm7', 0.05);
  fx.addMono(I.tvClick(), SEND + 14 / 30, 0.25, -0.5);                                   // SEND pressed
  const run = ['C4', 'F4', 'A4', 'C5', 'D5', 'F5', 'A5', 'C6'];                         // the comment flies
  run.forEach((n, i) => {
    const t = FLY0 + (i / (run.length - 1)) * (FLY1 - FLY0 - 0.15);
    const x = I.marimba(m(n), { thock: 0 });
    keys.addMono(x, t, 0.32, -0.6 + (1.2 * i) / (run.length - 1)); verb.addMono(x, t, 0.12);
  });
  fx.addMono(I.noiseSweep(FLY1 - FLY0, 500, 4000, { q: 1, pink: true }), FLY0, 0.08);
  const ting = I.ting(m('F6'));                                                          // it lands
  bell.addMono(ting, LAND, 0.3, 0.5); verb.addMono(ting, LAND, 0.2);
}

// ---------- chapter stings ----------
for (const t of CH) {
  const c = makeClock({ bpm: BPM, offset: t });
  drums.addMono(CRASH, t, 0.12, -0.2); verb.addMono(CRASH, t, 0.05);
  musicBox(placeBar(c, HOOK[0], 0, 12), 0.15);
  padChord(t, t + STING + 0.2, 'Fmaj7', 0.06);
  bass.addMono(I.bass(m('F2'), STING, { bright: 0.2, sub: 1 }), t, 0.35);
}

// ---------- the grooves ----------
const kicks = [];
for (const [t0, t1, loop, name] of SECTIONS) {
  const c = makeClock({ bpm: BPM, offset: t0 });
  const bars = Math.floor((t1 - t0 - 0.3) / BAR);   // whole bars that fit before the next card
  for (let b = 0; b < bars; b++) addChord(c.T(b), c.T(b + 1), loop[b % loop.length]);
  // tail: hold a chord until the next card, so nothing stops abruptly
  const tailT = c.T(bars);
  if (t1 - tailT > 0.05) { padChord(tailT, t1 + 0.4, 'Fmaj7', 0.05); bass.addMono(I.bass(m('F2'), t1 - tailT, { bright: 0.2, sub: 1 }), tailT, 0.3); }
  // arrangement: 2 bars without drums to ease in; then every 32 bars, 4 bars without drums to breathe
  const drumsOn = (b) => b >= 2 && !(b % 32 >= 28);
  for (let b = 0; b < bars; b++) {
    Genre.play('lofi', { clock: c, from: b, to: b + 1, chordAt, buses: { drums, bass, pad, keys }, drums: drumsOn(b), kicks, gain: 0.9 });
    padChord(c.T(b), c.T(b + 1), loop[b % loop.length], 0.035, 750);   // warm pad under everything
  }
  // a quiet music-box answer every 16 bars, so it never fights the voice
  for (let b = 8; b + 2 <= bars; b += 16) musicBox(placeBar(c, HOOK[1], b, 12), 0.07);
  console.log(`${name}: ${bars} bars from ${t0.toFixed(2)} s, tail ${(t1 - tailT).toFixed(2)} s`);
}

// ---------- outro: end card + sources (469.8-495.7 s) ----------
{
  const c = makeClock({ bpm: BPM, offset: END });
  drums.addMono(CRASH, END, 0.1, 0.2);
  musicBox([...placeBar(c, HOOK[0], 0, 12), ...placeBar(c, HOOK[1], 1, 12)], 0.15);
  padChord(END, END + BAR * 2, 'Bbmaj7', 0.05);
  padChord(END + BAR * 2, SOURCES + 0.5, 'Fmaj9', 0.05);
  bass.addMono(I.bass(m('Bb1'), BAR * 2, { bright: 0.2, sub: 1 }), END, 0.3);
  bass.addMono(I.bass(m('F1'), SOURCES - END - BAR * 2, { bright: 0.2, sub: 1 }), END + BAR * 2, 0.3);
  // sources: e-piano and bass only, fading out
  const c2 = makeClock({ bpm: BPM, offset: SOURCES });
  const bars = Math.ceil((DURATION - SOURCES) / BAR);
  for (let b = 0; b < bars; b++) addChord(c2.T(b), c2.T(b + 1), ['Fmaj7', 'Dm7', 'Gm7', 'C7'][b % 4]);
  Genre.play('lofi', { clock: c2, from: 0, to: bars, chordAt, buses: { drums, bass, pad, keys }, drums: false, gain: 0.8 });
  padChord(SOURCES, DURATION, 'Fmaj9', 0.04);
}

// ---------- mix ----------
const stems = {
  drums, bass, pad, keys, bell, fx,
  verb: reverb(verb, { room: 0.82, damp: 0.35 }),
  dly: pingpong(dly, BEAT * 0.75, 0.35, 3200),
};
const GAIN = { drums: 0.6, bass: 0.4, pad: 2.2, keys: 1.7, bell: 1.3, fx: 0.7, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
Genre.fx('lofi', mix, { kicks });
MIX.highpass(mix, 40);
MIX.fadeOut(mix, DURATION - 6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
