# AI-OVERLORDS

Claude Code skills for making educational videos about comics: craft, pop culture and publishing.
Everything here is free to run. Nothing needs a paid service.

## Skills

| Skill | What it makes | Best for |
|---|---|---|
| [`clean-essay`](skills/clean-essay) | Animated explainer episodes that feel like a TV channel: a recurring cast of simple cartoon characters (predominantly Black, all people of color) who walk, talk, draw and point, on simple sets (studio, comic shop, street, print factory) with a moving camera, transitions and a channel logo. Mixed with calm, elegant cards (chapters, definitions, lists, stats, charts, timelines). Can also render each card as its own clip and transparent lower thirds for your editor. | Longer YouTube videos |
| [`comic-essay`](skills/comic-essay) | Loud comic-book look (halftone paper, ink panels, action bursts, narration boxes). | Short social videos: Reels, TikTok, Shorts |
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
