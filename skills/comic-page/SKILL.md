---
name: comic-page
description: Animates a comic page for teaching. The camera moves panel by panel in reading order, balloons pop in, a caption explains each beat, and the reading path draws itself at the end. Works on the user's own page art or on a blank layout it draws. Runs entirely in Chrome (no installs, no paid services) and exports an MP4. Use for /comic-page, or any ask to animate a comic page, panel layout, pacing, lettering or reading-order lesson.
license: MIT
---

# /comic-page: a comic page, explained panel by panel

The user teaches comics (craft, publishing, pop culture). This skill turns one page into a short vertical (or wide)
lesson video: the page appears, the camera visits each panel with a spotlight and a number, balloons pop in, a teaching
caption sits beside or below the page, and at the end the camera pulls back while the reading path draws through the panels.

Everything runs in one HTML file in Google Chrome. No Python, Node, ffmpeg or paid services. There is no audio:
the user adds voiceover or music in their own editor.

`${CLAUDE_SKILL_DIR}` is this skill's folder. If it isn't filled in, use the folder this SKILL.md is in.

## 1. Pin down the brief (at most one round of questions)

- **The lesson**: what the page teaches (pacing, reading order, balloon placement, establishing shots, page turns...).
- **Art**: the user's own page image, or a **blank layout** drawn by the skill (panel boxes with shot labels like
  "WIDE: ROOFTOP"). Blank layouts are great for craft lessons and need no art.
- **Format**: `9:16` (Reels/TikTok/Shorts, default), `16:9` (YouTube), `1:1` or `4:5`.
- **Theme**: `paper` (cream, red accent, default) or `dark` (charcoal, yellow accent).

Only use page art the user made or has the right to use. Don't redraw or trace other people's characters.

## 2. Make the project

In the user's current folder (or the one they name), with `<slug>` a short name for the lesson:

```bash
mkdir -p comic-<slug> && cp "${CLAUDE_SKILL_DIR}/assets/comic.html" comic-<slug>/index.html
```

With a page image, copy it in and embed it, so Chrome allows recording it:

```bash
cp "<their image>" comic-<slug>/page.png
sh "${CLAUDE_SKILL_DIR}/scripts/embed-images.sh" comic-<slug>/page.png > comic-<slug>/images.js
```

## 3. Write `comic-<slug>/spec.js`

```js
window.COMIC = {
  format: "9:16",                 // 9:16 | 16:9 | 1:1 | 4:5
  theme: "paper",                 // paper | dark
  accent: "#e2382b",              // optional override
  subtitle: "Comics 101 · Pacing",// small kicker above the title
  title: "Panel size controls time",

  page: "page.png",               // optional: the user's page art. Leave out for a blank layout.
  pageAspect: 0.646,              // blank layout only: width/height (default US comic, 6.625 x 10.25)

  grid: [1, 3, [2, 1]],           // blank layout: panels per row; an array gives relative widths
  rowHeights: [1.1, 0.8, 1.5],    // optional relative row heights
  showLabels: "focus",            // "focus" (labels appear as each panel is visited) or "always"

  panels: [                       // in reading order; one camera stop each
    {
      box: [0.06, 0.04, 0.88, 0.3],// x, y, w, h as fractions of the page. Optional when grid is set.
      label: "Wide: rooftop at dusk",   // blank layout only: what the panel shows
      kicker: "Establishing shot",      // optional; defaults to "PANEL 1 / 5"
      caption: "A wide opening panel lets readers settle in.",  // the teaching line
      hold: 3.5,                        // optional seconds (default scales with caption length)
      balloons: [                       // optional lettering, popped in one by one
        { kind: "speech", text: "Wait...", at: [0.5, 0.2], tail: [0.5, 0.6], w: 0.5, size: 1 }
      ]
    }
  ],
  outro: { kicker: "Takeaway", text: "Plan panel sizes like a drummer plans a beat.", showPath: true }
};
```

- Balloon `at` (center) and `tail` (tip) are fractions **of the panel**, `w` is max text width as a fraction of the
  panel width, `size` scales the lettering. Kinds: `speech`, `thought`, `shout`, `whisper`, `caption` (yellow box, no tail).
  Text is uppercase like comic lettering; add `case: "normal"` to keep it as written.
- **Panel boxes on the user's art**: look at the image (Read it), estimate each panel's box as page fractions, then
  check the frames (step 4) and adjust. Leave out balloons when the art already has lettering.
- **Captions**: one idea per panel, under ~25 words, in a teacher's voice. A whole page lands around 20 to 45 seconds.

A full example lives in `${CLAUDE_SKILL_DIR}/examples/panel-size-and-time/spec.js`.

## 4. Check it

Open it in Chrome: `open -a "Google Chrome" comic-<slug>/index.html`. If you have a browser tool, open the file there
and check a few frames: `index.html?t=1.5` shows the frame at 1.5 s (`window.DURATION` is the length). Look at the
intro, one panel stop with its balloons, and the final frame. Fix any balloons that overlap art or run off a panel,
and boxes that miss the panels.

## 5. Export

Tell the user: in Chrome, press **Export video** and keep the tab in front while it records (it plays in real time).
The file saves to Downloads as `<title>.mp4` (or `.webm` on older Chrome). Space bar plays and pauses; the slider scrubs.
If they change their mind about art, they can drag a new page image onto the window.
