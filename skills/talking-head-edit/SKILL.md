---
name: talking-head-edit
description: Edits a raw talking-head recording (a creator on camera, phone or camera footage) into a YouTube-ready cut in the Simply Complex creator style. Transcribes it, picks the strongest lines, makes jump cuts with alternating punch-ins, a cream flash on each chapter change, and pops in the user's own comic covers, name/topic tags, punchy words, a stat card and an end card, timed to the words, over a code-made lofi jazz bed ducked under the voice at -14 LUFS. Use for /talking-head-edit, or any ask to edit, cut down, tighten or "add simple edits, pictures, transitions and lofi music" to a vlog, commentary, podcast-style or sit-down video, or to make a short style sample from one.
license: MIT
---

# /talking-head-edit: cut a sit-down video into a clean creator edit

The style: the creator stays on screen. Tight jump cuts that keep only the strong lines, each cut punching in a
little closer (wide → 1.12× → 1.24× → back), a slow push on every clip so nothing sits still, a quick cream flash
when the topic changes, and the creator's own art doing the talking: covers slide in tilted with a caption tab when
a book is named, a stamp slams on (NOT FUNDED, SOLD OUT), numbers count up on a cream card, a few words pop in big
Bangers type with an ink outline. A soft lofi jazz bed sits far under the voice. An end card pushes the next thing.
Simple and friendly, not busy: at most one overlay at a time, most of the screen is the person.

`${CLAUDE_SKILL_DIR}` is this skill's folder. Everything is free: ffmpeg, Python + faster-whisper, Node + Remotion
(free for individuals and companies of up to 3 people), and the music engine from the animation-studio plugin.

## 0. Tools (check once)

- `ffmpeg`/`ffprobe` on PATH.
- Python 3.12 (on Windows use the real `python.exe` under `AppData/Local/Programs/Python`, not the Store alias) with
  `pip install faster-whisper`. Its audio loader can break on newer PyAV, so `scripts/transcribe.py` reads a 16 kHz
  WAV itself: always extract one first.
- Node 18+. Remotion is installed per project by `npm install`.
- Music engine: the animation-studio plugin's `skills/animation-studio/engine` folder. Find it with
  `find ~ -path "*animation-studio/engine/audio/dsp.js" -not -path "*/node_modules/*"`.

## 1. Look at the footage

```bash
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height:stream_side_data=rotation -of compact "<video>"
ffmpeg -v error -y -i "<video>" -vf "fps=1/30,scale=270:-1,tile=6x4" -frames:v 1 contact.jpg   # then Read it
```

Phone MOVs are often stored 1080×1920 with `rotation=-90`: ffmpeg auto-rotates, so they are really 16:9 landscape.
Trust the contact sheet, not the stored size. Note where the face sits vertically (`faceY`, % from top, default 32).

## 2. Transcribe

```bash
ffmpeg -v error -y -i "<video>" -vn -ac 1 -ar 16000 audio16k.wav
python -I "${CLAUDE_SKILL_DIR}/scripts/transcribe.py" audio16k.wav transcript.json > transcript.txt
```

`transcript.txt` is one line per phrase with times; `transcript.json` has word times. Small.en on CPU does about
12 minutes of speech in a few minutes. Print word times for a range before setting any cut.

## 3. Pick the cut

Read the whole transcript and build a story, not a highlight reel: **hook/intro → the setup → the turn → the
lesson → what's next**. For a style sample default to 60 s; for a full edit, cut dead air, restarts, "anyway",
repeated plugs and tangents, and keep the order.

- Cut on word boundaries: `in` ≈ 0.05–0.1 s before the first word, `out` ≈ 0.1–0.2 s after the last word ends.
  Never cut mid-word; check the next word's start time.
- Mark the first cut of each topic with `"chapter"` (it opens wide and gets the flash).
- Give each overlay a reason in the words: a book named → its cover; a number → stat card or pop words; a lesson →
  a tag; a promise → pop word. One at a time. Put covers on the side away from the face.
- Only state facts the speaker says. Labels like FUNDED/NOT FUNDED must match what they said.
- Images must be the user's own (their covers, art, logo). Ask for them if none were given.

## 4. Build

```bash
cp -R "${CLAUDE_SKILL_DIR}/template" "<project>"          # e.g. next to the video: "<Title> Edit"
cd "<project>" && npm install
cp -R "<animation-studio>/engine" music/engine
```

Put the user's images in `public/` (convert .webp to .png with ffmpeg). Write `src/edit.json`; copy the shape from
`${CLAUDE_SKILL_DIR}/reference/kickstarter-edit.json`:

- `cuts`: `{id, in, out, chapter?, zoom?}` in source seconds.
- `overlays`: `{type, at: [segId, sourceSec], to: [segId] | [segId, sourceSec], trim?}`; `to: ["C"]` means the end
  of segment C, so a cover can carry over a cut. Types: `tag {top, main}`, `pops {words: [{text, at, color}]}`,
  `cover {src, label, side, stamp?: {text, at, color}}`, `stat {kicker, rows: [{label, value, at, color, countTo, prefix}]}`.
  Colors: `red`, `cream`, `ink`, `green`, `gold`, or any hex.
- `endCard {image, kicker, title, subtitle, cta}` and `endCardSeconds`.

Then cut the segments (also writes `src/timeline.json`):

```bash
node "${CLAUDE_SKILL_DIR}/scripts/cut.mjs" . "<video>"
```

## 5. Check stills before rendering

```bash
npx remotion still src/index.ts Edit out/f300.png --frame=300 --scale=0.4
```

Render one still at each overlay and the end card, tile them with ffmpeg `hstack`/`vstack`, and Read the sheet:
faces not covered, text not clipped, covers fully on screen at their peak.

## 6. Music bed and render

```bash
node music/song.js                                        # music/out/music.wav, lofi jazz in F at 80 BPM, -14 LUFS
npx remotion render src/index.ts Edit out/video.mp4 --concurrency=4
```

The song reads `src/timeline.json`: each chapter gets its own chord loop with a crash and a music-box sting on the
cut, drums drop out for the first bar, the hook plays on the end card, and it fades over the last 2.5 s.
Mix with the voice ducking the bed (about 20 dB under while talking, it swells on the end card):

```bash
ffmpeg -y -i out/video.mp4 -i music/out/music.wav -filter_complex \
 "[1:a]volume=0.22[m];[m][0:a]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400[duck];\
  [0:a][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k "<Title> - edit.mp4"
```

Listen-check by measuring: the voice should dominate (`ffmpeg -i out.mp4 -af ebur128 -f null -` ≈ −14 LUFS).

## 7. Deliver

Put the final mp4 next to the user's video and send it. Say what was cut and which overlays were added, and offer
the next pass (full-length edit, captions, a vertical Short). Keep the project folder: changing a cut or overlay is an
edit to `src/edit.json`, `cut.mjs` again, and a re-render.
