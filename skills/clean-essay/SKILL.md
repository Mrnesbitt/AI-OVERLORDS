---
name: clean-essay
description: Makes animated explainer episodes and calm, elegant graphics for longer YouTube videos with Remotion. Animated scenes with simple characters (walking, talking, drawing, pointing, speech bubbles) on simple sets (room, studio, comic shop, street, print factory, stage) with a moving camera, mixed with clean cards (title, chapter, statement, definition, quote, image, list, stat, bar chart, timeline, compare, end), transitions between scenes and a TV-style channel logo. Also transparent lower thirds and per-scene clips for editors. Use for /clean-essay, or any ask for an animated explainer, a cartoon-style educational video, or minimal YouTube/documentary graphics. For the loud comic-book look use comic-essay; for a single comic page use comic-page.
license: MIT
---

# /clean-essay: elegant graphics for longer YouTube videos

A quiet, editorial look for informative videos: Instrument Serif headings, Inter body text, off-white (`light`) or
charcoal (`dark`) backgrounds, one muted accent (terracotta by default), thin rules, and slow fade-ups. Nothing
bounces, spins or flashes, so viewers stay on what you're saying.

One Remotion project (the user's "Essay Videos" folder) holds everything. Each video or graphics pack is one script
file in `src/videos/`. Remotion is free for individuals and companies of up to 3 people.

## 0. Tools

Node.js and ffmpeg live in `~/.local`. If `node` isn't found, prefix commands with
`export PATH="$HOME/.local/bin:$HOME/.local/node/bin:$PATH";`. `${CLAUDE_SKILL_DIR}` is this skill's folder.

## 1. Find or create the project (once)

Look for an existing project (a folder with `src/essay/Essay.tsx` and the `clean-essay` example `direct-market` in
`src/videos/`), usually `~/Documents/Essay Videos`. If there is none, ask where to keep it (suggest that path), then:

```bash
cp -R "${CLAUDE_SKILL_DIR}/template" "<project>" && cd "<project>" && npm install
```

## 2. Two ways to work. Ask which one they want.

**A. Graphics for your editor (most edited YouTube videos).** The user films or records and edits in Premiere,
Resolve, Final Cut or CapCut. Make a "graphics pack" script with the cards they need (title, chapter cards, stats,
quotes, charts, timelines, lower thirds) and render **each scene as its own clip** to drop into the timeline (step 5).

**B. The whole video.** For narrated videos made of graphics and images: one script with every scene, timed to their
voiceover, rendered as one MP4.

Default format is `16:9`. Ask about theme (`light` or `dark`) and accent color once, then keep them the same across videos.

## 3. Write the script: `src/videos/<slug>.ts`

```ts
import type {Video} from '../essay/types';

export const mySlug: Video = {
  id: 'my-slug', title: 'Why comics come out on Wednesday',
  format: '16:9', theme: 'light',        // accent: '#2f5d8a'
  // voiceover: 'my-slug-vo.mp3', music: {src: 'bed.mp3', volume: 0.1},   (files in public/)
  scenes: [ /* below */ ],
};
```

Register it in `src/videos/index.ts`. Every scene takes `seconds` (override the automatic timing). Text fields accept
`*asterisks*` to color a word in the accent and underline it. Use highlights sparingly, one or two per scene.

| type | fields | notes |
|---|---|---|
| `title` | `title`, `kicker?`, `subtitle?` | opening card |
| `chapter` | `title`, `number?`, `kicker?` | numbered automatically 01, 02... and sets the small chapter label shown on later scenes (`chapterLabel: false` hides it) |
| `statement` | `text`, `kicker?`, `align?` | one key line, serif |
| `definition` | `term`, `meaning`, `kind?` (noun...), `phonetic?` | dictionary-style card |
| `quote` | `quote`, `who`, `role?`, `source?` | italic serif with attribution |
| `image` | `src`, `layout?` (`full`, `framed`, `split`), `caption?`, `text?`, `credit?`, `pan?` | slow Ken Burns; `split` puts text left, image right |
| `list` | `items[]`, `title?` | numbered rows that fade in one by one |
| `stat` | `value`, `label`, `prefix?`, `suffix?`, `decimals?`, `commas?`, `source?` | number counts up; `commas: false` for years |
| `bars` | `items[{label, value}]`, `title?`, `prefix?`, `suffix?`, `decimals?`, `highlight?`, `source?` | horizontal bar chart; `highlight` is the index to color |
| `timeline` | `events[{year, text}]`, `title?` | 2 to 5 events |
| `compare` | `left{label, text?, src?}`, `right{...}`, `title?` | two columns with a thin divider |
| `lowerthird` | `name`, `title?` | name tag, bottom left; use in a `transparent: true` video |
| `end` | `text`, `cta?` | closing card |

### Animated scenes (`set`): make the video feel like a show

The user wants videos that feel like stumbling on a TV channel: movement on screen, simple characters, a camera
that moves, transitions between scenes. Build most of an episode from `set` scenes and use cards for chapter breaks,
definitions, lists and numbers. Give the video `channel: 'Comics 101'` (or the user's channel name) for the corner
logo, and a default `transition`.

```ts
{type: 'set', set: 'studio', camera: 'push-in', transition: 'wipe',
  kicker: 'Comics 101', title: 'Optional title box, top left',
  caption: 'Narration caption at the bottom, with *highlights*.',
  actors: [{x: 0.44, look: {shirt: '#5b8aa6', hair: 'curly'}, action: 'draw', facing: 'right', say: 'Speech bubble!', sayAt: 1}],
  props: [{kind: 'easel', x: 0.53}, {kind: 'lamp', x: 0.36}]}
```

- **set**: `room` (windows, framed pages), `studio` (pinned-up pages), `shop` (comic shelves, `sign` text),
  `street` (buildings, drifting clouds, road), `factory` (big windows, safety stripes), `stage` (spotlight on the theme
  background), `plain`.
- **x positions** run 0 to 1 across a wide set (about 1.5 screens wide). Keep a scene's people and props within about
  0.25 of each other so the camera can frame them; the camera centers on them automatically.
- **actors**: `x`, `to` (walks there, starting at `walkAt` seconds), `action` (`idle`, `talk`, `wave`, `point`, `write`,
  `draw`, `think`, `read`, `cheer`), `facing`, `say` and `sayAt` (speech bubble), `scale`, `look`.
- **The cast** lives in `src/essay/cast.ts` (`CAST.host`, `writer`, `penciller`, `inker`, `colorist`, `printer`,
  `reader`, `shopkeeper`, `regular`). Import it in video files as `import {CAST} from '../essay/cast.ts';` (keep the
  `.ts` so the clip script can read the file) and use `look: CAST.host`. **The cast is predominantly Black, with other
  people of color**; keep it that way when adding characters (add them to `cast.ts` so they look the same everywhere).
  Make each new character distinct: vary `skin` (`deep`, `dark`, `brown`, `medium`, `caramel`, `tan`, `light`, or a
  hex), `hair` (`fade`, `afro`, `puffs`, `locs`, `braids`, `curly`, `bob`, `bun`, `headwrap` + `wrap` color, `bald`,
  `short`, `long`, `cap`, `none`), `build` (`slim`, `average`, `broad`, `round`), `head` (`round`, `oval`, `square`),
  `outfit` (`tee`, `hoodie`, `jacket`, `sweater`, `overalls`, `dress`, `apron`) with `shirt`, `shirt2`, `pants`,
  `shoes`, and extras `beard`, `glasses`, `earrings`.

### Check for visual mistakes before rendering

Always render stills from the start, middle and end of every scene (`node scripts/ranges.mts` gives the frame
ranges) and look at them as contact sheets before the final render. Look for: things drawn outside where they belong,
text cut off or overlapping, speech bubbles leaving the frame, a character's hands not reaching what they use, props
that don't match the caption (a colorist should color: easel `items: 'color'`; a letterer's page should get balloons:
page `items: 'balloons'`), characters changing looks between scenes, and feet or limbs poking out from behind props.
- **props**: `desk` (`items: 'typewriter'|'papers'|'laptop'`), `easel` (draws a page of panels over the scene;
  `items: 'color'` fills it with color instead), `page` (`items: 'balloons'` pops lettering onto it),
  `bookcase`, `press` (rollers spin, pages stack up), `stack`, `counter` (`front: true` so someone stands behind it),
  `plant` (sways), `lamp`, `page` (`lift` to hang it on the wall), `sign` (`label`), `boxes`, `truck` (`to` drives it
  across, `label`). Props take `x`, `scale`, `flip`, `lift` and `front`.
- **camera**: `drift` (default, slow), `push-in`, `pull-out`, `pan-left`, `pan-right`, `still`, or
  `{from: [x, zoom], to: [x, zoom]}` to follow something, like a moving truck.
- **transition** (per scene, how it comes in; or set a default on the video): `fade`, `slide`, `whip` (fast slide),
  `wipe`, `clock`, `none` (hard cut). Wipes suit chapter cards, whips suit quick "meanwhile" cuts.
- Write the action so it shows what the caption says: a writer typing, an artist at the easel, a truck driving to the
  shop. Use one speech bubble per scene at most, a few words long. Mix in real Unsplash photos as "in real life" cutaways.

Writing rules: one idea per card and short lines, since the voiceover carries the detail. Check every fact and
number, and put a `source` on stats, charts and quotes. Never invent quotes or data. If an example needs placeholder
numbers, label them (`source: 'Illustrative example'`). Use only images the user owns or has the rights to.

With a voiceover, set each scene's `seconds` so the scenes add up to the narration (read the length with
`ffmpeg -i file.mp3 2>&1 | grep Duration`). For subtitles from a recording, see the `remotion-captions` skill.

## 4. Preview

Run `npm run studio` in the background (http://localhost:3000) and open it in the browser so the user can scrub, or
check stills: `npx remotion still src/index.ts <id> out/check.png --frame=<n> --scale=0.4`.

## 5. Render

Whole video:

```bash
npx remotion render src/index.ts <id> out/<id>.mp4
```

**Each scene as its own clip** (way A), named in order (`01-title.mp4`, `02-chapter.mp4`...) in `out/<id>/`:

```bash
sh scripts/clips.sh src/videos/<slug>.ts
```

`node scripts/ranges.mts src/videos/<slug>.ts` prints the frame ranges if you only need one clip
(`npx remotion render src/index.ts <id> out/clip.mp4 --frames=<start>-<end>`). The script imports the video file
directly, so keep `import type` at the top of video files. For a video with `transparent: true` (lower thirds), the
clips come out as ProRes 4444 `.mov` with transparency. The whole video renders transparent the same way:

```bash
npx remotion render src/index.ts <id> out/<id>.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png
```

Tell the user where the files are and, for `.mov` overlays, to place them on a track above their footage.

## Free photos from Unsplash

When a scene needs a photo the user doesn't have, use the Unsplash connector (its tools include `search_photos` and
`download_asset`; they may need loading first).

1. Search with a short, focused query, one visual idea per search, `plus: "none"` (Unsplash+ photos are paid), and an
   `orientation` that fits the scene (`landscape` for 16:9 full-screen images, `portrait` for 9:16).
2. Pick photos that fit the calm, informative tone. Avoid photos where a recognizable person, logo or someone else's
   comic art is the main subject. Show the user the choices (photographer and a short description) if more than one fits.
3. Call `download_asset` with the photo's `id`. Download only from the URL it returns (never from the search
   result's `urls`), into the project's `public/` folder:
   `curl -sSL "<download url>&w=2400" -o public/unsplash-<photo id>.jpg` (2400px wide is plenty for 1080p and renders faster)
4. Use it as the scene's `src` and credit the photographer: `credit: 'Photo by <Name> on Unsplash'`.

Unsplash photos are free to use, including in monetized videos, with no permission needed. Credit is appreciated
rather than required, but always add it. If the connector says the account's email isn't confirmed, tell the user to
confirm it from Unsplash's email, then try again. Until then, ask them for their own images.
