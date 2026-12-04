// Lofi jazz bed for a talking-head edit, timed to src/timeline.json (a soft sting on each chapter cut, the hook on the end card).
//   node music/song.js   -> music/out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const { m, makeClock, placeBar } = require('./engine/music');
const TL = require('../src/timeline.json');

const fps = TL.fps;
const DURATION = TL.total / fps + 0.5;
const chapterStarts = TL.segments.filter((s) => s.chapter && s.chapter !== 'intro').map((s) => s.from / fps);
const END = TL.endFrom / fps;
const BPM = 80, BEAT = 60 / BPM, BAR = BEAT * 4;

const CHORD = {
  Fmaj7: ['A3', 'C4', 'E4', 'F2'], Dm7: ['A3', 'C4', 'F4', 'D2'], Gm7: ['Bb3', 'D4', 'F4', 'G1'],
  C7: ['Bb3', 'E4', 'G4', 'C2'], Bbmaj7: ['A3', 'D4', 'F4', 'Bb1'], Am7: ['G3', 'C4', 'E4', 'A1'], Fmaj9: ['A3', 'E4', 'G4', 'F1'],
};
const LOOPS = [['Fmaj7', 'Dm7', 'Gm7', 'C7'], ['Dm7', 'Bbmaj7', 'Gm7', 'C7'], ['Bbmaj7', 'Am7', 'Gm7', 'C7'], ['Gm7', 'C7', 'Fmaj7', 'Dm7']];

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), bell = bus(), verb = bus(), dly = bus();
const chords = [];
const chordAt = (t) => chords.find((c) => t >= c.t0 && t < c.t1) || null;
const addChord = (t0, t1, name) => { const c = CHORD[name]; chords.push({ t0, t1, name, notes: c.slice(0, 3).map(m), bass: m(c[3]) }); };
const padChord = (t0, t1, name, g = 0.035) => { for (const n of CHORD[name].slice(0, 3)) { const { L, R } = I.padNote(m(n), t1 - t0, { cutoff: 800, attack: 0.5, release: 1.4 }); pad.addStereo(L, R, t0, g); } };
const HOOK = [['C5', 0, 2], ['A4', 2, 1], ['C5', 3, 1], ['F5', 4, 3], ['E5', 7, 1]];
const musicBox = (notes, g = 0.12) => { for (const n of notes) { const x = I.musicBox(n.midi); bell.addMono(x, n.t, g); verb.addMono(x, n.t, g); dly.addMono(x, n.t, g * 0.5); } };
const CRASH = I.crash(18);

// sections: intro -> each chapter -> end card
const bounds = [0, ...chapterStarts, END];
const kicks = [];
for (let i = 0; i < bounds.length - 1; i++) {
  const t0 = bounds[i], t1 = bounds[i + 1], loop = LOOPS[i % LOOPS.length];
  const c = makeClock({ bpm: BPM, offset: t0 });
  const bars = Math.ceil((t1 - t0) / BAR);
  for (let b = 0; b < bars; b++) addChord(c.T(b), Math.min(c.T(b + 1), t1), loop[b % 4]);
  for (let b = 0; b < bars; b++) {
    Genre.play('lofi', { clock: c, from: b, to: b + 1, chordAt, buses: { drums, bass, pad, keys }, drums: !(i === 0 && b === 0), kicks, gain: 0.85 });
    padChord(c.T(b), Math.min(c.T(b + 1), t1) + 0.3, loop[b % 4]);
  }
  if (i > 0) { drums.addMono(CRASH, t0, 0.08); musicBox(placeBar(c, HOOK, 0, 12), 0.09); } // soft sting on each chapter cut
}
// chords past the cut get trimmed: keep only the section-owned ones
chords.sort((a, b) => a.t0 - b.t0);

// end card: hook + held Fmaj9, no drums
{
  const c = makeClock({ bpm: BPM, offset: END });
  drums.addMono(CRASH, END, 0.1);
  musicBox(placeBar(c, HOOK, 0, 12), 0.14);
  padChord(END, DURATION, 'Fmaj9', 0.05);
  bass.addMono(I.bass(m('F1'), DURATION - END, { bright: 0.2, sub: 1 }), END, 0.3);
}

const stems = { drums, bass, pad, keys, bell, verb: reverb(verb, { room: 0.8, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { drums: 0.55, bass: 0.4, pad: 2.0, keys: 1.6, bell: 1.2, verb: 1, dly: 1 };
const mix = MIX.mixdown(stems, GAIN, {});
Genre.fx('lofi', mix, { kicks });
MIX.highpass(mix, 40);
MIX.fadeOut(mix, DURATION - 2.5, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`music.wav ${DURATION.toFixed(2)}s`, M.lufs !== undefined ? `${M.lufs.toFixed(1)} LUFS` : '');
