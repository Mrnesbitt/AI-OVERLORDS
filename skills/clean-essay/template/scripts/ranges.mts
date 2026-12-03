// Prints each scene's clip name and frame range for one video script.
// Usage: node scripts/ranges.mts src/videos/my-video.ts        -> "01-title 0-104" per line
//        node scripts/ranges.mts src/videos/my-video.ts --id   -> "<id> mp4|mov"
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {sceneFrames, transitionFrames, transitionKind} from '../src/essay/types.ts';

const file = process.argv[2];
if (!file) { console.error('Usage: node scripts/ranges.mts src/videos/<file>.ts [--id]'); process.exit(1); }
const mod = await import(pathToFileURL(resolve(file)).href);
const video: any = Object.values(mod).find((v: any) => v && Array.isArray(v.scenes));
if (!video) { console.error('No video found in ' + file); process.exit(1); }

if (process.argv.includes('--id')) {
  console.log(`${video.id} ${video.transparent ? 'mov' : 'mp4'}`);
} else {
  let f = 0;
  // Scenes overlap during transitions; each clip includes its incoming transition.
  video.scenes.forEach((s: any, i: number) => {
    const d = sceneFrames(s);
    if (i > 0) f -= transitionFrames(transitionKind(video, s));
    console.log(`${String(i + 1).padStart(2, '0')}-${s.type} ${f}-${f + d - 1}`);
    f += d;
  });
}
