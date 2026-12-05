// Builds src/full.json: the cut list for the full-length edit of "IMG_0594 - clean.mp4".
// Keeps every spoken word, shortens pauses of 0.6 s or more to ~0.3 s, removes a few stumbles,
// and snaps every cut to the quietest 20 ms of audio nearby so no word gets clipped.
//   node build-full.mjs
import fs from 'node:fs';
import {execSync} from 'node:child_process';

const FPS = 30, SR = 16000;
const pcm = execSync('ffmpeg -v error -i transcript/full.wav -f f32le -ac 1 -ar 16000 -', {maxBuffer: 1 << 30});
const a = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
const rms = (t) => { const i0 = Math.max(0, Math.floor(t * SR)), n = SR * 0.02; let s = 0; for (let i = i0; i < Math.min(a.length, i0 + n); i++) s += a[i] * a[i]; return Math.sqrt(s / n); };
const snap = (t, r = 0.2) => { let best = t, bv = Infinity; for (let x = t - r; x <= t + r; x += 0.01) { const v = rms(x); if (v < bv) { bv = v; best = x; } } return +best.toFixed(3); };

// pauses from silencedetect (-38 dB, >= 0.35 s)
const lines = fs.readFileSync('transcript/silences.txt', 'utf8').split('\n');
const sil = []; let st = null;
for (const l of lines) {
  const s = /silence_start: ([\d.]+)/.exec(l); if (s) st = +s[1];
  const e = /silence_end: ([\d.]+)/.exec(l); if (e && st !== null) { sil.push([st, +e[1]]); st = null; }
}
const START = 1.35, END = 700.75;   // first word / last word of the talk
// stumbles to remove (source seconds; both ends get snapped to a quiet point)
const STUMBLES = [
  [17.35, 19.7],   // "so I wanted to take a little cup" -> "so I wanted to take a couple minutes"
  [54.2, 54.74],   // "Anyway."
];
let remove = [];
for (const [s, e] of sil) if (e - s >= 0.6 && s > START && e < END) remove.push([s + 0.16, e - 0.14]);
for (const [s, e] of STUMBLES) remove.push([snap(s), snap(e)]);
remove.sort((x, y) => x[0] - y[0]);
// merge overlaps
const R = [];
for (const r of remove) { const last = R[R.length - 1]; if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else R.push([...r]); }

// keep = [START, END] minus R
const keep = []; let cur = START;
for (const [s, e] of R) { if (s > cur + 0.05) keep.push([cur, s]); cur = Math.max(cur, e); }
keep.push([cur, END]);

// chapters (source seconds where each part begins)
const CHAPTERS = [
  {t: 39.8, top: 'Kickstarter #1', main: 'BITE THE DUST'},
  {t: 266.5, top: 'Kickstarter #2', main: 'THROUGH THE RED MOON'},
  {t: 476.5, top: 'My advice', main: 'YOUR FIRST KICKSTARTER'},
  {t: 560.5, top: "What's next", main: 'GEMS & JOURNEYS VOL. 1'},
];
let from = 0, zoomFlip = 0;
const segments = keep.map(([i, o], k) => {
  const frames = Math.round((o - i) * FPS);
  const ch = CHAPTERS.find((c) => c.t >= i - 0.5 && c.t < o);
  if (ch) zoomFlip = 0;                                   // every chapter opens wide
  const seg = {id: `S${k}`, in: +i.toFixed(3), out: +o.toFixed(3), from, frames, zoom: [1, 1.13][zoomFlip % 2]};
  if (ch) seg.chapter = ch.main;
  zoomFlip++;
  from += frames;
  return seg;
});
const endFrames = 6 * FPS;
const out = {fps: FPS, segments, chapters: CHAPTERS, endFrom: from, endFrames, total: from + endFrames};
fs.writeFileSync('src/full.json', JSON.stringify(out, null, 1));
console.log(`${segments.length} segments, ${(from / FPS).toFixed(1)} s talk + ${endFrames / FPS} s end card (source ${(END - START).toFixed(1)} s)`);
console.log('chapters at', segments.filter((s) => s.chapter).map((s) => `${s.chapter} @ ${(s.from / FPS).toFixed(1)}s`).join(' | '));
