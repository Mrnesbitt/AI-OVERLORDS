---
name: talking-head-edit
description: Edits a raw talking-head recording (a creator on camera, iPhone or camera footage) into a YouTube-ready cut in the Simply Complex creator style, either a 60 s style sample or the full-length talk. Converts iPhone HDR (HLG) footage to clean SDR without blowing out highlights, optionally calms tint and window glow into a neutral moody grade, transcribes it, jump-cuts dead air on word boundaries with alternating punch-ins and part titles, pops in the user's own comic covers with stamps, name/topic tags, punchy words, a stat card, small animated spot graphics that match each point, and an end card, over a code-made slowed-and-reverbed nostalgic lo-fi bed ducked under the voice at -14 LUFS, and makes a matching YouTube cover/thumbnail. Use for /talking-head-edit, or any ask to edit, cut, tighten, clean up, color-correct or add graphics, transitions, music or a thumbnail to a vlog, commentary, podcast-style or sit-down video.
license: MIT
---

# /talking-head-edit: cut a sit-down video into a clean creator edit

The style: the creator stays on screen. Tight jump cuts that keep only the strong lines, each cut punching in a
little closer (wide → 1.12× → 1.24× → back), a slow push on every clip so nothing sits still, a part title in the lower left
when the topic changes, and the creator's own art doing the talking: covers slide in tilted with a caption tab when
a book is named, a stamp slams on (NOT FUNDED, SOLD OUT), numbers count up on a cream card, a few words pop in big
Bangers type with an ink outline. A soft lofi jazz bed sits far under the voice. An end card pushes the next thing.
Simple and friendly, not busy: at most one overlay at a time, most of the screen is the person.

`${CLAUDE_SKILL_DIR}` is this skill's folder. Everything is free: ffmpeg, Python + faster-whisper, Node + Remotion
(free for individuals and companies of up to 3 people), and the music engine from the animation-studio plugin.

## What the user wants (learned on the Kickstarter talk, December 2026)

- **Picture: original quality first.** Never add a "look" (warm wash, faded blacks, glow, vignette, flashes, tonemapped
  HDR) unless asked. The user rejected every stylised grade with "just keep the original quality". What they loved was
  a clean, faithful SDR copy of the iPhone original (section A). When they later asked to "calm the tint and glow",
  the answer was a *neutral, moody* grade (section B): less yellow, darker window bloom, a little contrast. Not
  greyer, not warmer.
- **Work from the camera original** (`.MOV`), never from a re-export the user made: those are low bitrate.
- **Music: slowed + reverb nostalgic lo-fi hip hop**, dusty and soft, and quieter than any reference they send:
  about 15 dB under the voice, ducked further while they talk.
- **Graphics: simple and few**, one at a time, in a muted palette (brick red `#b8483c`, cream `#efe3c8`, ink
  `#231c16`, sage `#8fae7f`, mustard `#d6a64c`). Small spot graphics that match the point beat big busy ones.
- The channel is **Simple But Complex**, site simplebutcomplex.com (the speaker sometimes says it fast; Whisper writes
  it as "some of a complex"). Books: Bite the Dust (Kickstarter not funded), Through the Red Moon (funded),
  Gems & Journeys (Vol. 1 hardcover next).
- Show a 20–30 s preview or a before/after still before rendering anything long.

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
- Mark the first cut of each topic with `"chapter"` (it opens wide and gets a part title).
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

Put the final mp4 next to the user's video and send it, with the cover. Say what was cut and which overlays were added, and offer
the next pass (full-length edit, captions, a vertical Short). Keep the project folder: changing a cut or overlay is an
edit to `src/edit.json`, `cut.mjs` again, and a re-render.

## A. iPhone HDR footage: the clean SDR copy (always do this first)

iPhone video is HEVC 10-bit HLG / BT.2020 (`ffprobe` shows `color_transfer=arib-std-b67`). Played or edited as is,
it looks washed out or blown out. Convert it once to a clean SDR master and edit only from that:

```bash
. "${CLAUDE_SKILL_DIR}/reference/full-edit/clean.sh"     # defines $CLEAN (filter) and $ENC (x264 flags)
ffmpeg -i IMG_0001.MOV -vf "$CLEAN" $ENC -c:a aac -b:a 320k "IMG_0001 - clean.mp4"
```

`$CLEAN` maps BT.2020 → BT.709 **keeping the HLG curve** (the backward-compatible SDR look the phone itself shows),
rolls the top highlights off gently instead of clipping, and adds a light denoise and sharpen. Do not use a tonemap
filter (hable/mobius): it went flat and orange and the user rejected it.

**Colour tags:** a file that still says `arib-std-b67` gets brightened by players. Check the output with ffprobe; if
the tags are wrong, fix them losslessly:

```bash
ffmpeg -i in.mp4 -c copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 out.mp4
```

## B. Calming tint and window glow (only if asked)

The "Eric July" reference: neutral, moody, no yellow cast, the window bloom pulled down. Grade each shot with

```bash
G="colortemperature=temperature=7200:mix=0.45:pl=1,curves=all='0/0 0.09/0.03 0.3/0.24 0.55/0.52 0.82/0.78 1/0.92',eq=contrast=1.06:saturation=0.95"
ffmpeg -i shot.mp4 -i mood-mask.png -filter_complex "[0:v]$G[g];[g][1:v]overlay,format=yuv420p" \
  -c:v libx264 -crf 14 -g 30 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy graded.mp4
```

`mood-mask.png` is a soft black mask (alpha ≤ 0.4) that darkens where the window light blooms (here: the right side
and top right) plus a gentle edge falloff. Make it once per room, moving the terms to where the bloom is:

```bash
ffmpeg -f lavfi -i "color=black:s=1920x1080,format=rgba" -vf "geq=r=0:g=0:b=0:a='255*min(0.4, 0.34*pow(max(0,(X/W-0.6)/0.4),1.5) + 0.14*pow(max(0,1-Y/(H*0.5)),2)*(X/W) + 0.22*pow(hypot((X-W/2)/(W/2),(Y-H*0.45)/(H/2))/1.3,3))'" -frames:v 1 mood-mask.png
```

Show a before/after still first. Too strong reads grey and flat: back the mask off before adding more curve. Keep the
ungraded shots in a backup folder so the brighter look can come back.

## C. Full-length edit (the whole talk, in order)

`${CLAUDE_SKILL_DIR}/reference/full-edit/` is the complete Kickstarter project: `build-full.mjs`, `src/Full.tsx`,
`src/Spot.tsx`, `src/Thumb.tsx`, `src/Edit.tsx` (exports the shared `Tag`, `Pops`, `Cover`, `Stat`, `EndCard`),
`qa.mjs`, `music/song-nostalgic.js`. Copy what you need into the project and change the data, not the machinery.

1. **Transcribe with word times.** whisper.cpp `small.en` (`main.exe -m ggml-small.en.bin -f full.wav -ml 1 -sow -ojf`)
   or `scripts/transcribe.py`. Save `words.json` as `[{t, e, w}]` and a `sentences.txt` with times to read.
2. **Find pauses:** `ffmpeg -i full.wav -af silencedetect=noise=-38dB:d=0.35 -f null - 2> silences.txt`.
3. **`build-full.mjs`** writes `src/full.json`: keeps START…END (first to last word), shortens every pause ≥ 0.6 s
   to ~0.3 s, removes listed STUMBLES (restarts, "anyway"), snaps every cut to the quietest 20 ms nearby so no word is
   clipped, alternates zoom 1 / 1.13 per shot and opens each CHAPTER wide. An 11:44 talk became 10:55, 93 shots.
4. **Pre-cut each shot to its own file** (`public/full/S0.mp4` …) with ffmpeg from the clean (or graded) master.
   `OffthreadVideo` on one long 1.6 GB file times out in `delayRender`; small files render reliably.
5. **`Full.tsx`**: `at(t)` maps a source second to an output frame, so every overlay is written in source seconds
   straight off the transcript: `[start, end, (d) => <Tag … dur={d} />]`. Each clip gets a 2-frame volume fade (no
   clicks at cuts) and a slow 2 % push. Chapters show a lower-left part title (`Tag`) for 4.5 s. No flashes.
6. **QA with `qa.mjs`** (bundles once, renders many stills in one browser: `node qa.mjs 300 1200 …`; the Remotion CLI
   starts a browser per still and is far slower). Tile the stills with ffmpeg `xstack` and Read them.
7. Render in the background (`npx remotion render src/index.ts Full out/full-video.mp4`, ~20 min for 11 min), then
   check `blackdetect` finds nothing.

## D. Spot graphics (small animated icons that match the point)

`Spot.tsx`: a 300 px cream disc in the top left (over the wall, away from the face) with an offset colour plate, a
simple animated SVG icon and a label tab (Montserrat 800). It pops in and out with a small scale and rotate. Icons:
compass, target, megaphone, scribble, heart, people, calendar, trail, phone, pencil, spines, box, book, dominoes,
checklist, volume, standing, three, bulb. About one every 30 s, 4–5 s each, on a line that says the idea literally
("the goal was a little too high" → target, "Goal too high"). Never on top of another overlay. Add a new icon in the
same style rather than reusing a wrong one.

## E. Music bed and mix (full edit)

`music/song-nostalgic.js` (needs the animation-studio `engine` copied to `music/engine`): Ab-major lo-fi at 80 BPM,
Rhodes, a guitar melody, a dusty swung kit (enters at the first chapter, rests 2 bars in every 16), sub bass, pad,
vinyl crackle, big reverb and ping-pong delay, a music-box chime on each chapter. `TL=../src/full.json OUT=x.wav
node song.js` (`PREVIEW=30` for a 30 s test), then slow it for the slowed + reverb feel:

```bash
ffmpeg -i out/x.wav -af "asetrate=48000*0.875,aresample=48000" out/x-slow.wav   # the song already places its cues at t*0.875 (SLOW)
```

Mix, then a **two-pass** loudnorm (single pass lands ~1.5 LU low):

```bash
ffmpeg -i out/full-video.mp4 -i music/out/x-slow.wav -filter_complex \
 "[0:a]loudnorm=I=-15:TP=-2,asplit=2[v][key];[1:a]atrim=0:<seconds>,loudnorm=I=-14:TP=-1.5,volume=-15dB[mu];\
  [mu][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=400[md];[v][md]amix=inputs=2:normalize=0[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a pcm_s16le mix.mkv
# pass 1: measure with loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json; pass 2: feed measured_* and linear=true, -c:a aac -b:a 320k
```

Target −14 LUFS, true peak ≤ −1.5 dB. Re-tag the final file bt709 (section A).

## F. YouTube cover (thumbnail)

`Thumb.tsx` is a Remotion `<Still id="Thumb" width={1920} height={1080}>`. Pick the frame by tiling one frame from
every other shot, then cropping the best 3 shots at a few times: eyes to camera, mouth mostly closed, a hand gesture.
Layout: the person pushed in (1.5×) on the right, a dark gradient on the left for text, a small cream pill kicker
(Montserrat 800) over a 2-line Bangers headline of 3–4 words with an ink stroke and hard shadow, and the user's own
covers tilted on colour plates with stamps telling the story (NOT FUNDED → FUNDED). Keep the video's muted palette.

```bash
npx remotion still src/index.ts Thumb out/cover/cover.png
ffmpeg -i out/cover/cover.png -vf scale=1280:720:flags=lanczos -q:v 2 "<Title> - Cover.jpg"   # YouTube: ≤ 2 MB
```

Read the render and check stamps don't hide a cover's face or title, and nothing important sits in the bottom-right
corner (YouTube puts the duration there).

## Windows notes

- ffmpeg's `drawtext` crashes here (no fontconfig): label contact sheets in Remotion or not at all.
- `-pattern_type glob` doesn't work: name frames `n%02d.jpg` and tile from that.
- JPEG stills from limited-range video need `-pix_fmt yuvj420p`.
- The safety check blocks `rm` on globs like `out/qa/*`: write to a new folder instead of clearing one.
