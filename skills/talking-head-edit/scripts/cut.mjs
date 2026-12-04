#!/usr/bin/env node
// Cut the talking-head segments listed in src/edit.json out of the source video and write src/timeline.json.
//   node cut.mjs <project-dir> <source-video>
// Each segment becomes public/seg/<id>.mp4: 1920x1080 (or the edit's size), 30 fps, H.264, with 30 ms audio fades
// at both ends so jump cuts never click. ffmpeg auto-rotates phone footage, so a "1080x1920 + rotation -90" MOV comes
// out landscape as it was filmed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [, , projectDir, source] = process.argv;
if (!projectDir || !source) { console.error('usage: node cut.mjs <project-dir> <source-video>'); process.exit(1); }
const editPath = path.join(projectDir, 'src', 'edit.json');
const edit = JSON.parse(fs.readFileSync(editPath, 'utf8'));
const { fps = 30, width = 1920, height = 1080, endCardSeconds = 2.4 } = edit;
const segDir = path.join(projectDir, 'public', 'seg');
fs.mkdirSync(segDir, { recursive: true });

let from = 0;
const segments = [];
for (const s of edit.cuts) {
  const dur = s.out - s.in;
  const frames = Math.round(dur * fps);
  const file = path.join(segDir, `${s.id}.mp4`);
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-ss', String(s.in), '-i', source, '-t', dur.toFixed(3),
    '-vf', `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=${fps},format=yuv420p`,
    '-af', `afade=t=in:d=0.03,afade=t=out:st=${(dur - 0.03).toFixed(3)}:d=0.03`,
    '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'libx264', '-crf', '18', '-preset', 'fast',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', file,
  ], { stdio: ['ignore', 'inherit', 'inherit'] });
  segments.push({ ...s, from, frames });
  console.log(`${s.id}  ${s.in.toFixed(2)}-${s.out.toFixed(2)}  -> frame ${from} (${frames} f)`);
  from += frames;
}
const endFrames = Math.round(endCardSeconds * fps);
const tl = { fps, width, height, segments, endFrom: from, endFrames: edit.endCard ? endFrames : 0 };
tl.total = from + tl.endFrames;
fs.writeFileSync(path.join(projectDir, 'src', 'timeline.json'), JSON.stringify(tl, null, 1));
console.log(`timeline: ${(tl.total / fps).toFixed(2)} s (${tl.total} frames)`);
