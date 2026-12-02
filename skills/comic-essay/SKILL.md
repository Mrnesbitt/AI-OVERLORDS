---
name: comic-essay
description: Makes essay-style informative videos in a comic-book look (halftone paper, ink-bordered panels, narration boxes, action bursts, marker highlights) with Remotion. A video is a short script of scenes such as title, statement, quote, image, list, stat, timeline, compare and end. Use for /comic-essay, or any ask for an explainer, video essay, history, pop-culture, publishing or how-to video in the comic style. For animating a single comic page panel by panel, use comic-page instead.
license: MIT
---

# /comic-essay: essay videos in a comic-book style

One Remotion project (the user's "Comic Essays" folder) holds every video. Each video is one small script file in
`src/videos/`. The look (paper and halftone background, comic panels with hard shadows, Bangers titles, Comic Neue
lettering, yellow narration boxes, spinning action bursts) is shared, so every video matches.

Remotion is free for individuals and companies of up to 3 people. Nothing here costs money.

## 0. Tools

Node.js and ffmpeg live in `~/.local`. If `node` isn't found, prefix commands with:
`export PATH="$HOME/.local/bin:$HOME/.local/node/bin:$PATH";`
`${CLAUDE_SKILL_DIR}` is this skill's folder (the one this SKILL.md is in).

## 1. Find or create the project (once)

Look for an existing project: a folder with `src/essay/Essay.tsx` and `src/videos/index.ts`, usually
`~/Documents/Comic Essays`. If there is none, ask the user where to keep it (suggest `~/Documents/Comic Essays`), then:

```bash
cp -R "${CLAUDE_SKILL_DIR}/template" "<project>" && cd "<project>" && npm install
```

The template includes an example video, `direct-market`. Leave it as a reference unless the user wants it removed.

## 2. Pin down the video (at most one round of questions)

Topic and angle, length (default 45 to 90 seconds), format (`9:16` default, `16:9` for YouTube, `1:1`, `4:5`),
theme (`paper` or `dark`), and whether they have a script, a voiceover recording, images, or music.

Write like a good video essay: **hook** (title), **context**, **the turn** (compare or timeline), **evidence** (stat,
quote, image), **takeaway**, **call to action**. One idea per scene, short lines, highlights on the one or two words
that matter.

- Check facts. If you aren't sure of a date or number, say so to the user, or leave it out.
- Never invent quotes from real people. Use quotes the user gives you or ones you can verify, or attribute a line
  to the channel itself (`who: 'Comics 101'`).
- Images must be the user's own or ones they have the rights to use. Don't draw or recreate other people's characters.

## 3. Write the script: `src/videos/<slug>.ts`

```ts
import type {Video} from '../essay/types';

export const mySlug: Video = {
  id: 'my-slug',                 // letters, numbers, dashes; also the render name
  title: 'Why comics come out on Wednesday',
  format: '9:16', theme: 'paper', // accent: '#2b6be2' to change the red
  // voiceover: 'my-slug-vo.mp3', music: {src: 'bed.mp3', volume: 0.12},   (files in public/)
  scenes: [ /* see below */ ],
};
```

Then add it to `src/videos/index.ts`: import it and append it to the `videos` array.

**Scenes** (every scene also takes `seconds` to override the automatic timing and `chapter` for a small label at the top).
Text fields accept `*asterisks*` to highlight words with a marker swipe.

| type | fields | use it for |
|---|---|---|
| `title` | `title`, `kicker?`, `subtitle?` | opening hook, title slams in over a burst |
| `statement` | `text`, `kicker?` | the spine of the essay: one big line, words pop in |
| `quote` | `quote`, `who`, `role?` | a speech balloon with an attribution box |
| `image` | `src`, `caption?`, `credit?`, `pan?` (`in`,`out`,`left`,`right`), `fit?` | covers, photos, your art: slow pan inside a panel |
| `list` | `items[]`, `title?` | 2 to 5 reasons or steps, each slides in as a panel |
| `stat` | `value`, `label`, `prefix?`, `suffix?`, `decimals?`, `commas?` | one number that counts up (use `commas: false` for years) |
| `timeline` | `events[{year, text}]`, `title?` | 2 to 5 dated events along a line |
| `compare` | `left{label, text?, src?}`, `right{...}`, `title?` | this vs that, with a VS burst |
| `end` | `text`, `cta?` | takeaway and "follow for more" |

Timing is automatic from the word count. With a voiceover, set each scene's `seconds` to match the narration
(read the audio length with `ffmpeg -i file.mp3 2>&1 | grep Duration`), so the scenes add up to the recording.
For burned-in subtitles from a voiceover, see the `remotion-captions` skill.

A full example: `src/videos/direct-market.ts` in the project (or `${CLAUDE_SKILL_DIR}/template/src/videos/`).

## 4. Preview

Start Remotion Studio in the background (`npm run studio`, it serves http://localhost:3000) and open it in the
browser so the user can watch and scrub. Or check stills yourself:
`npx remotion still src/index.ts <id> out/check.png --frame=<n> --scale=0.4`.
Look for text that overflows a panel, overlaps, or is too small, and fix it (shorter text, `seconds`, splitting a scene).

## 5. Render

```bash
npx remotion render src/index.ts <id> out/<id>.mp4
```

Give the user the path to the MP4. A 60-second vertical video takes a minute or two to render.

## Free photos from Unsplash

When a scene needs a photo the user doesn't have, use the Unsplash connector (its tools include `search_photos` and
`download_asset`; they may need loading first).

1. Search with a short, focused query, one visual idea per search, `plus: "none"` (Unsplash+ photos are paid), and an
   `orientation` that fits the scene (`landscape` for 16:9 full-screen images, `portrait` for 9:16).
2. Pick photos that fit the video's tone. Avoid photos where a recognizable person, logo or someone else's
   comic art is the main subject. Show the user the choices (photographer and a short description) if more than one fits.
3. Call `download_asset` with the photo's `id`. Download only from the URL it returns (never from the search
   result's `urls`), into the project's `public/` folder:
   `curl -sSL "<download url>" -o public/unsplash-<photo id>.jpg`
4. Use it as the scene's `src` and credit the photographer: `credit: 'Photo by <Name> on Unsplash'`.

Unsplash photos are free to use, including in monetized videos, with no permission needed. Credit is appreciated
rather than required, but always add it. If the connector says the account's email isn't confirmed, tell the user to
confirm it from Unsplash's email, then try again. Until then, ask them for their own images.
