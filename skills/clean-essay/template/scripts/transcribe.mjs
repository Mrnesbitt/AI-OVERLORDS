import path from 'node:path';
import fs from 'node:fs';
import {execSync} from 'node:child_process';
import {installWhisperCpp, downloadWhisperModel, transcribe, toCaptions} from '@remotion/install-whisper-cpp';
const to = path.join(process.cwd(), 'whisper.cpp');
await installWhisperCpp({to, version: '1.5.5'});
await downloadWhisperModel({model: 'base.en', folder: to});
for (const f of process.argv.slice(2)) {
  const wav = f.replace(/\.mp3$/, '.wav');
  execSync(`ffmpeg -y -loglevel error -i "${f}" -ar 16000 -ac 1 "${wav}"`);
  const out = await transcribe({inputPath: wav, whisperPath: to, whisperCppVersion: '1.5.5', model: 'base.en', tokenLevelTimestamps: true});
  const {captions} = toCaptions({whisperCppOutput: out});
  fs.writeFileSync(f.replace(/\.mp3$/, '.words.json'), JSON.stringify(captions));
  fs.unlinkSync(wav);
  console.log('done', f, captions.length);
}
