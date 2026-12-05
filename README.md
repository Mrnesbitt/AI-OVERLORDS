# AI-OVERLORDS

Claude Code skills for making educational videos about comics: craft, pop culture and publishing.
Everything here is free to run. Nothing needs a paid service.

## Skills

| Skill | What it makes | Best for |
|---|---|---|
| [`clean-essay`](skills/clean-essay) | Narrated YouTube essays in the Simple But Complex house style: the Retro Poster look (1950s type and colour, pop-art cards, travel-poster title cards), real photos and comic covers that match what is said, a simple poster graphic or picture on every statement card, Title Case headlines, sources on screen and a Sources end card, a viewer-comment "send" animation, timed to your voiceover and mastered to -14 LUFS. Also cuts vertical Shorts/TikTok clips with big word-by-word captions, and makes a code-built lo-fi music bed. Can still do animated scenes with a recurring cast, per-scene clips and transparent lower thirds for your editor. | Longer YouTube videos and their Shorts |
| [`comic-essay`](skills/comic-essay) | Loud comic-book look (halftone paper, ink panels, action bursts, narration boxes). | Short social videos: Reels, TikTok, Shorts |
| [`talking-head-edit`](skills/talking-head-edit) | Edits a raw sit-down recording (a 60 s sample or the full talk) into a creator cut: keeps the footage as shot (no HDR changes) and can calm tint and window glow, transcribes it, picks the strong lines, jump cuts with alternating punch-ins, a flash on each topic change, your own comic covers sliding in with stamps, name and topic tags, pop words, a count-up stat card, small animated spot graphics that match each point and an end card, all timed to the words, over a code-made slowed + reverb lo-fi bed ducked under the voice at -14 LUFS, plus a matching YouTube cover. | Vlogs, commentary and podcast-style YouTube videos |
| [`comic-page`](skills/comic-page) | Animates one comic page panel by panel in reading order, with balloons and a reading-path finish. Runs entirely in Chrome. | Teaching layout, pacing, lettering and reading order |

`clean-essay` and `comic-essay` are built on [Remotion](https://www.remotion.dev), which is free for individuals and
companies of up to 3 people. Both can pull free photos from Unsplash through Claude's Unsplash connector.

## Install

Copy the folders in `skills/` into `~/.claude/skills/`, then start a new Claude Code session:

```bash
git clone https://github.com/Mrnesbitt/AI-OVERLORDS.git
cp -R AI-OVERLORDS/skills/* ~/.claude/skills/
```

The Remotion skills need Node.js and ffmpeg. `comic-page` needs only Google Chrome.
Remotion's own skills for Claude are optional and come from [remotion-dev/skills](https://github.com/remotion-dev/skills).

## Use

- `/clean-essay` followed by your script or outline. Say whether you want graphics for your editor or the whole video.
- `/comic-essay` followed by a topic, for a short vertical video.
- `/comic-page` followed by the lesson, with your page image or a blank layout.
- `/talking-head-edit` with the path to your recording and any covers or art to show. Say how long (default: a 60 s
  style sample).
