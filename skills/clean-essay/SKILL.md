---
name: clean-essay
description: Makes narrated YouTube essay videos with Remotion in this channel's house style, the Retro Poster look (1950s type and colour, pop-art cards, travel-poster title cards) with real photos and comic covers that match what is said, a simple poster graphic or picture on every statement card, Title Case headlines, on-screen sources and a Sources end card, a viewer-comment "send" animation, the channel logo bug, a music bed and loudness at -14 LUFS; plus vertical 9:16 Shorts/TikTok clips cut from the finished video with big word-by-word captions. Also animated scenes with simple characters on sets, a calm clean look, transparent lower thirds and per-scene clips for editors. Use for /clean-essay, or any ask for a YouTube essay, explainer, video essay, Shorts/TikTok clips from a video, or minimal YouTube/documentary graphics. For the loud comic-book look use comic-essay; for a single comic page use comic-page.
license: MIT
---

# /clean-essay: YouTube essays, Shorts and graphics in the channel's house style

One Remotion project (the user's "Essay Videos" folder, usually `~/Documents/Essay Videos`) holds everything. Each
video or graphics pack is one script file in `src/videos/`. Remotion is free for individuals and companies of up to 3
people.

**The house style below is the default for every new essay.** The user settled on it with "How to Get Into Comics"
(December 2026). `reference/how-to-get-into-comics.ts` in this skill's folder is the complete script of that video:
read it before writing a new one and follow its patterns (cue list timed to the voice, Title Case, art on statements,
covers, sources). Only drop parts of the house style when the user asks.

## 0. Tools

Node.js and ffmpeg live in `~/.local`. If `node` isn't found, prefix commands with
`export PATH="$HOME/.local/bin:$HOME/.local/node/bin:$PATH";`. `${CLAUDE_SKILL_DIR}` is this skill's folder. Quote
paths with spaces. In zsh write `${n}` (not `$n`) before a `:`.

## 1. Find or create the project (once)

Look for an existing project (a folder with `src/essay/Essay.tsx` and the example `direct-market` in `src/videos/`),
usually `~/Documents/Essay Videos`. If there is none, ask where to keep it (suggest that path), then:

```bash
cp -R "${CLAUDE_SKILL_DIR}/template" "<project>" && cd "<project>" && npm install
```

If the project exists but is missing newer template files (`src/essay/art.tsx`, `send.tsx`, `titlecase.ts`,
`src/shorts/`, `scripts/make-shorts.mjs`, `qa-stills.mjs`, `transcribe.mjs`), copy them in from the template.
Never overwrite the user's `src/videos/` files.

## 2. The house style (default for every essay)

The user's channel is **Simple But Complex** (site written as simplebutcomplex.com). Their logo is
`public/logo-sbc.png` in the project; ask for it if it's missing. Every essay gets:

1. **Retro Poster look**: `look: 'poster'`, `channel: 'Simple but Complex'`, `logo: 'logo-sbc.png'`, 16:9.
2. **No people.** Don't use the animated cast or `set` scenes unless the user asks. Every visual is either a real
   picture or a simple poster graphic.
3. **A proper title open**, not the viewer comment: a hero `covers` card (`hero: true`) with the video title, a kicker
   ("Simple but Complex") and a subtitle, with 3–4 covers popping in. Put 5 s of silence before the voice for it.
4. **Viewer comment → `send` scene** when the episode answers a comment: a phone sends the comment over a globe to the
   channel's screen (`lines`: the comment in ~4 short lines). It replaces the first chapter card, so chapters number
   01, 02, 03 after it. Then a `comment` scene shows the comment itself, name and avatar blurred.
5. **Title Case on every card headline**: wrap titles, statement texts, list titles and the end text in `TC()`
   (`import {TC} from '../essay/titlecase';`). Kickers stay as they are.
6. **Every statement card has a picture or a graphic**, like the Supergirl card: `image: {src, credit}` (a framed,
   tilted picture on a colour plate) or `art: '<name>'` (a simple poster graphic on a dotted disc). Pick one that
   matches the line literally. Graphics: `stack` (pile of comics), `tv` (season 10), `flag` (start), `mask` (issue #1),
   `note` (editor's note), `trail` (breadcrumbs), `homework` (no homework), `historian` (scholar with scroll),
   `dominoes` (chain reaction), `jar` (empty), `nested` (comics about comics), `newspaper` (the news), `rope`
   (members only), `sleepy` (fatigue), `standing` (a book standing on its own), `compass` (direction), `heart`
   (what you love), `spines` (bookshelf). If none fits, add a new one to `src/essay/art.tsx` in the same style
   (cream disc, ink stroke, flat poster colours, a small pop-in and bob) rather than reusing a wrong one.
7. **Pictures match what's being said, nothing generic.** Unsplash photos (see below) for real-life moments; for
   comics, the real cover or a key panel (`covers` scene, fair use for commentary) from Wikipedia, credited
   (`credit: 'Covers © Marvel Comics and DC Comics'`). No logos in photos; services and channels are written as plain
   text, never as their logos.
8. **Sources on screen**: every card that states a fact gets `source:` (publication and date). Reported claims keep
   "reportedly" / "according to …" in the wording, theories stay framed as theories. End with a 10 s `sources` card
   (all sources plus a note on covers/photos), and write `YouTube description - sources and credits.txt` next to the
   user's files with full links, cover credits and photographer names. Mark any link you couldn't find `[add link]`.
9. **Fact-check** every number, date and quote against the sources before rendering; tell the user what to click
   through.
10. **Audio at −14 LUFS** (true peak ≤ −1.5 dB). Normalise the voice track before rendering, then measure the final
    MP4 and fix it with a two-pass `loudnorm` remux if needed (step 6).
11. **A music bed** if the user wants one (step 8), delivered as its own file unless they ask for it mixed in.
12. **Shorts**: after the main video, offer 3–4 vertical clips (step 7).

The rest of the poster look, already built in: Oleo Script kickers, Alfa Slab One headlines on an offset colour
plate, Jost body text, warm paper, coral, mustard, teal; Ben-Day dots, starbursts, sun rays; title/chapter/end cards
as full-bleed travel posters; a squeegee `pull` between scenes and an `iris` into chapters; animation on twos.

## 3. Write the script: `src/videos/<slug>.ts`

Start from `${CLAUDE_SKILL_DIR}/reference/how-to-get-into-comics.ts`. Its pattern:

- **Timed to the voice**: transcribe each recorded part with `node scripts/transcribe.mjs public/<slug>/part1.mp3 …`
  (Whisper, word timings into `part1.words.json`). Join the parts into `public/<slug>/vo.mp3` with ffmpeg: the
  5 s silent title open, then each part with a 3 s gap for the chapter card, plus a tail for the end card. Each scene
  is a cue `{at: P2(16.94), type: …}` (`P1`…`P4` turn a time inside a part into a time on the full track), and each
  scene's `seconds` = next cue − this cue + the next transition's length (20 frames for a chapter `iris`, otherwise 16).
- **One chapter per recorded part.**
- Register the video in `src/videos/index.ts`, with `voiceover: '<slug>/vo.mp3'`.

```ts
import type {Video} from '../essay/types';
export const mySlug: Video = {
  id: 'my-slug', title: 'Why Comics Come Out on Wednesday',
  format: '16:9', theme: 'light', look: 'poster', channel: 'Simple but Complex', logo: 'logo-sbc.png',
  voiceover: 'my-slug/vo.mp3',
  scenes: [ /* below */ ],
};
```

Text fields accept `*asterisks*` to colour a word in the accent and underline it (one or two per scene).

| type | fields | notes |
|---|---|---|
| `covers` | `items[{src, label?, at?}]`, `title?`, `kicker?`, `subtitle?`, `caption?`, `credit?`, `source?`, `hero?` | real covers tilted on offset plates, popping in at `at` seconds; `hero: true` = the title open |
| `send` | `title?`, `kicker?`, `lines?` | the viewer comment flying to the channel (house style item 4) |
| `comment` | `text`, `note?`, `highlight?` | the recreated comment, name and avatar blurred |
| `statement` | `text`, `kicker?`, `art?` or `image?{src, label?, credit?}`, `source?` | key line beside a graphic or picture (house style item 6) |
| `image` | `src`, `layout?` (`full`, `framed`, `split`), `caption?`, `text?`, `credit?`, `pan?` | slow Ken Burns; `split` puts text left, image right |
| `list` | `items[]`, `title?`, `times?`, `source?` | numbered rows; `times` = seconds in when each appears (sync to the voice) |
| `sources` | `title?`, `items[]`, `note?` | the end Sources card |
| `title` | `title`, `kicker?`, `subtitle?` | plain opening card (the house style uses a hero `covers` instead) |
| `chapter` | `title`, `number?`, `kicker?` | numbered automatically; sets the small chapter label on later scenes |
| `definition` | `term`, `meaning`, `kind?`, `phonetic?` | dictionary-style card |
| `quote` | `quote`, `who`, `role?`, `source?` | italic serif with attribution |
| `stat` | `value`, `label`, `prefix?`, `suffix?`, `decimals?`, `commas?`, `source?` | number counts up |
| `bars` | `items[{label, value}]`, `title?`, `prefix?`, `suffix?`, `highlight?`, `source?` | horizontal bar chart |
| `timeline` | `events[{year, text}]`, `title?` | 2 to 5 events |
| `compare` | `left{label, text?, src?}`, `right{...}`, `title?` | two columns |
| `lowerthird` | `name`, `title?` | name tag; use in a `transparent: true` video |
| `end` | `text`, `cta?` | closing card ("Next video: …") |

Writing rules: one idea per card and short lines, since the voiceover carries the detail. Never invent quotes or
data; label placeholder numbers (`source: 'Illustrative example'`). Use only images the user owns, Unsplash photos,
or covers/key panels for commentary.

### Animated scenes and the cast (only when asked)

`set` scenes put simple characters on designed sets (`room`, `studio`, `shop`, `street`, `factory`, `stage`, `plain`)
with a moving camera: `{type: 'set', set: 'studio', camera: 'push-in', caption: '…', actors: [{x: 0.44, look:
CAST.host, action: 'draw', facing: 'right'}], props: [{kind: 'easel', x: 0.53}]}`. Actions: `idle`, `talk`, `wave`,
`point`, `write`, `draw`, `think`, `read`, `cheer`; props: `desk`, `easel`, `page`, `bookcase`, `press`, `stack`,
`counter`, `plant`, `lamp`, `sign`, `boxes`, `truck`; cameras: `drift`, `push-in`, `pull-out`, `pan-left`,
`pan-right`, `still`. The cast is in `src/essay/cast.ts` (import with the `.ts` extension); it is predominantly Black,
with other people of color; keep it that way. One person per scene, two at most; place people facing what they use,
within about 0.18 of it, and keep speech bubbles away from titles. The template also has three.js and rapier for
deterministic 3D/physics (step the simulation from the frame number, render with `--gl=angle`).

## 4. Check every scene for visual mistakes before rendering

```bash
node scripts/ranges.mts src/videos/<slug>.ts > out/ranges.txt
node scripts/qa-stills.mjs <id> out/ranges.txt            # or a comma list of scene numbers: … out/ranges.txt 3,7,12
```

This renders the start, middle and end of every scene into contact sheets `out/qa/sheet-NN.png`. Read every sheet and
fix: text cut off or overlapping (covers over titles, credits hidden behind images), anything off the edge, graphics
spilling out of their disc, wrong or generic pictures, logos in photos, missing Title Case, missing sources. Re-check
only the scenes you changed. Show the user style frames of the first chapter before rendering everything.

## 5. Preview

`npm run studio` in the background (http://localhost:3000), or a single still:
`npx remotion still src/index.ts <id> out/check.png --frame=<n> --scale=0.4`.

## 6. Render and loudness

```bash
npx remotion render src/index.ts <id> out/<id>.mp4        # long: run in the background
ffmpeg -i out/<id>.mp4 -vn -af loudnorm=I=-14:TP=-1.5:print_format=json -f null -    # measure
```

If it isn't −14 ±0.5 LUFS, remux with a second `loudnorm` pass using the measured values (`measured_I`, `measured_TP`,
`measured_LRA`, `measured_thresh`, `offset`, `linear=true`), `-c:v copy -c:a aac -b:a 320k`, then measure again.
Copy the final file next to the user's recordings as `<Title>.mp4`. Report length, size, the measured loudness, and
that the audio was checked by measurement, not by listening.

Editors' extras: each scene as its own clip with `sh scripts/clips.sh src/videos/<slug>.ts` (into `out/<id>/`);
`transparent: true` videos render as ProRes 4444 `.mov` with `--codec=prores --prores-profile=4444
--pixel-format=yuva444p10le --image-format=png`.

## 7. Shorts / TikTok clips (9:16)

The house format for Shorts: a 1080×1920 frame with the channel logo and name, a Title Case headline on top (Alfa
Slab One, cream with a coral offset shadow), the 16:9 scene in the middle in an ink-bordered frame on a coral plate
over a blurred copy of itself, big word-by-word captions below (Jost 800, uppercase, the current word in gold), and a
"▶ Full video on the channel" badge for the last 3 s. Captions and badges stay clear of the bottom 22% and the right
edge, where the apps put their buttons.

1. Pick 3–4 moments that stand alone, 25–60 s each, starting and ending on whole sentences (a clear tip, a strong
   claim with its caveat, a useful list). Keep the framing honest: a clip with a reported claim keeps the
   "according to" and the caveat that follows it. Write a Title Case headline for each.
2. Copy the finished video to `public/shorts-src.mp4` (or `<slug>-src.mp4`).
3. Write `src/shorts/<slug>.shorts.json` (see `${CLAUDE_SKILL_DIR}/reference/example.shorts.json`): `src`, `voice`
   (the voice track), `words` (each part's `.words.json` with its `offset` on the full video), `channel`, `logo`,
   `fix` (transcription typos to correct in captions), and `clips` with rough `from`/`to` seconds.
4. `node scripts/make-shorts.mjs`. It snaps every cut to a real pause in the voice (Whisper's word times drift by up
   to ~0.3 s, so never cut on them) and lines the captions up with the measured speech. Read its output: each clip
   must start on the first word of a sentence and end on the last.
5. Check a few stills (`npx remotion still src/index.ts <clip-id> … --scale=0.4`), then render each clip:
   `npx remotion render src/index.ts <clip-id> out/shorts/<clip-id>.mp4`.
6. Measure loudness (about −14 LUFS) and check the first and last 0.25 s of audio are quiet (no clipped words).
   Copy them into a `Shorts/` folder next to the user's files, named `1 - <Headline>.mp4` …, and show it in Finder.

## 8. Music bed (optional)

Music is made in code with the animation-studio plugin's engine (no samples, no copyright claims). The house bed is
jazzy lo-fi at 84 BPM in F: a music-box hook on the title, a rising marimba run and a chime on the `send`
animation, its own chord loop per chapter (brushed lo-fi drums, e-piano chords, soft bass, warm pad, drums dropping
out every so often), a music-box sting and soft cymbal on each chapter card, and the hook again on the end card,
fading over the last 6 s. `${CLAUDE_SKILL_DIR}/reference/music-bed-song.js` is the complete recipe.

1. Scaffold a music project inside the Essay Videos folder with the animation-studio skill's
   `scripts/new-project.js <project>/<slug>-music --format 16:9` (its folder is the animation-studio skill's base
   directory).
2. Copy the reference `song.js` in and change only the timeline at the top: the frame where the `send` scene starts,
   each chapter card's frame, the end card, the Sources card and the total frames (all from `out/ranges.txt`).
3. `STEMS=1 LUFS=-14 node song.js`, then measure: section RMS with `astats`, stems balanced within ~1 dB of each other
   for drums, bass and keys, and a spectrogram (`showspectrumpic`) to confirm the stings and runs land.
4. Deliver `<Title> - music.wav` and `.mp3` next to the user's files, at −14 LUFS, and tell them to sit it about
   18–22 dB under the voice if they mix it themselves.

## Free photos from Unsplash

Use the Unsplash connector (`search_photos`, `download_asset`; load them first if they're deferred).

1. Search with a short, focused query, one visual idea per search, `plus: "none"` (Unsplash+ photos are paid), and an
   `orientation` that fits the scene (`landscape` for 16:9).
2. Pick photos that show exactly what the line says. Avoid a recognizable person, a logo, or someone else's comic art
   as the main subject.
3. Call `download_asset` with the photo's `id`. Download only from the URL it returns (never from the search result's
   `urls`): `curl -sSL "<download url>&w=2400" -o public/unsplash-<photo id>.jpg`.
4. Credit the photographer: `credit: 'Photo by <Name> on Unsplash'`, and list them in the description file.

If the connector says the account's email isn't confirmed, tell the user to confirm it from Unsplash's email.

Covers and key panels: fetch from Wikipedia with the `imageinfo` API (`iiurlwidth`), which serves fair-use images at
about 256 px wide; keep them small on screen. Strip any `?query` from the saved filename. The API rate-limits (HTTP
429): wait and retry.
