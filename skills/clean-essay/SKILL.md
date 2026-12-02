---
name: clean-essay
description: Makes calm, elegant graphics and full videos for longer YouTube essays and informative videos with Remotion. Off-white or charcoal backgrounds, a serif and sans type pairing, one muted accent color, gentle fades, no texture or bounce. Scenes include title cards, chapter cards, statements, definitions, quotes, images, lists, stats, bar charts, timelines, comparisons, end cards and transparent lower thirds for editing. Use for /clean-essay, or any ask for minimal, elegant, YouTube, documentary or video-essay graphics. For the loud comic-book look use comic-essay; for a single comic page use comic-page.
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
   `curl -sSL "<download url>" -o public/unsplash-<photo id>.jpg`
4. Use it as the scene's `src` and credit the photographer: `credit: 'Photo by <Name> on Unsplash'`.

Unsplash photos are free to use, including in monetized videos, with no permission needed. Credit is appreciated
rather than required, but always add it. If the connector says the account's email isn't confirmed, tell the user to
confirm it from Unsplash's email, then try again. Until then, ask them for their own images.
