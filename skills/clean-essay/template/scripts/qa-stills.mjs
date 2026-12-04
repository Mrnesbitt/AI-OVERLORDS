// Renders start/middle/end stills of every scene from one bundle, then contact sheets of 8 scenes each.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const id = process.argv[2], ranges = process.argv[3], out = path.resolve('out/qa');
fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
const scenes = fs.readFileSync(ranges, 'utf8').trim().split('\n').map((l) => { const [name, r] = l.split(' '); const [a, b] = r.split('-').map(Number); return {name, a, b}; });
const only = process.argv[4] ? new Set(process.argv[4].split(',').map(Number)) : null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome');
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
const jobs = [];
scenes.forEach((s, i) => {
  if (only && !only.has(i + 1)) return;
  // start = just after the transition in; end = just before the next transition
  [s.a + 22, Math.round((s.a + s.b) / 2), s.b - 18].forEach((f, k) => jobs.push({f, file: `${out}/${s.name}-${k}.png`}));
});
let i = 0;
async function worker() { while (i < jobs.length) { const j = jobs[i++]; await renderStill({serveUrl, composition, frame: j.f, output: j.file, scale: 0.4, puppeteerInstance: browser}); } }
await Promise.all([1, 2, 3, 4].map(worker));
await browser.close({silent: true});
const names = scenes.filter((_, k) => !only || only.has(k + 1)).map((s) => s.name);
for (let g = 0; g < names.length; g += 8) {
  const grp = names.slice(g, g + 8);
  const rows = grp.map((n) => `-i "${out}/${n}-0.png" -i "${out}/${n}-1.png" -i "${out}/${n}-2.png"`).join(' ');
  const fc = grp.map((n, k) => `[${k * 3}][${k * 3 + 1}][${k * 3 + 2}]hstack=inputs=3,drawtext=text='${n}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.7[r${k}]`).join(';') + ';' + grp.map((_, k) => `[r${k}]`).join('') + `vstack=inputs=${grp.length}`;
  execSync(`ffmpeg -y -loglevel error ${rows} -filter_complex "${grp.length > 1 ? fc : fc.replace(/;\[r0\]vstack=inputs=1$/, '').replace('[r0]', '')}" "${out}/sheet-${String(g / 8 + 1).padStart(2, '0')}.png"`);
}
console.log('sheets', fs.readdirSync(out).filter((f) => f.startsWith('sheet')).join(' '));
