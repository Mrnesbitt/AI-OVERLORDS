// Render QA stills of the Full edit in one browser session: node qa.mjs 110 260 448 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'Full'});
for (const frame of frames) {
  await renderStill({serveUrl, composition, frame, output: `out/qa/f${frame}.jpg`, imageFormat: 'jpeg', scale: 0.33, timeoutInMilliseconds: 120000});
  console.log('still', frame);
}
