// Script format for one video. Text fields accept *asterisks* to highlight words in the accent color.

export type Format = '16:9' | '9:16' | '1:1' | '4:5';
export const FORMATS: Record<Format, [number, number]> = {
  '16:9': [1920, 1080],
  '9:16': [1080, 1920],
  '1:1': [1080, 1080],
  '4:5': [1080, 1350],
};
export const FPS = 30;

import type {SetSceneData} from './world';
import type {ArtName} from './art';

export type Transition = 'fade' | 'slide' | 'wipe' | 'clock' | 'whip' | 'iris' | 'pull' | 'none';
type Base = {seconds?: number; transition?: Transition}; // transition: how this scene comes in
export type Side = {label: string; text?: string; src?: string};

export type Scene = Base &
  (
    | {type: 'title'; kicker?: string; title: string; subtitle?: string}
    | {type: 'chapter'; title: string; number?: number | string; kicker?: string}
    | {type: 'statement'; text: string; kicker?: string; align?: 'left' | 'center'; art?: ArtName; image?: {src: string; label?: string; credit?: string}; source?: string} // art: a simple poster graphic; image: a framed picture
    | {type: 'quote'; quote: string; who: string; role?: string; source?: string}
    | {type: 'image'; src: string; layout?: 'full' | 'framed' | 'split'; caption?: string; text?: string; credit?: string; pan?: 'in' | 'out' | 'left' | 'right'}
    | {type: 'list'; title?: string; items: string[]; times?: number[]; source?: string} // times: seconds into the scene when each item appears
    | {type: 'stat'; value: number; label: string; prefix?: string; suffix?: string; decimals?: number; commas?: boolean; source?: string}
    | {type: 'bars'; title?: string; items: {label: string; value: number}[]; prefix?: string; suffix?: string; decimals?: number; highlight?: number; source?: string}
    | {type: 'timeline'; title?: string; events: {year: string; text: string}[]}
    | {type: 'compare'; title?: string; left: Side; right: Side}
    | {type: 'definition'; term: string; phonetic?: string; kind?: string; meaning: string}
    | {type: 'lowerthird'; name: string; title?: string}
    | {type: 'end'; text: string; cta?: string}
    | {type: 'comment'; text: string; note?: string; highlight?: string} // a recreated viewer comment, name and avatar blurred
    | {type: 'covers'; items: {src: string; label?: string; at?: number}[]; title?: string; kicker?: string; subtitle?: string; caption?: string; credit?: string; source?: string; hero?: boolean} // real covers, tilted on offset plates; at: seconds in; hero: opening title card
    | {type: 'send'; title?: string; kicker?: string; lines?: string[]} // a comment flying over the internet to the channel; lines = the comment on the phone
    | {type: 'sources'; title?: string; items: string[]; note?: string}
    | ({type: 'set'} & SetSceneData)
  );

export type Video = {
  id: string; // letters, numbers and dashes only
  title: string;
  format?: Format;
  theme?: 'light' | 'dark';
  look?: 'clean' | 'poster'; // poster: Retro Poster look (1950s type + palette, pop-art shapes, silkscreen travel-poster scenery)
  accent?: string;
  transparent?: boolean; // no background, for overlays (render as ProRes 4444)
  chapterLabel?: boolean; // small "02 · Chapter" label in the corner after a chapter card (default true)
  transition?: Transition; // default transition between scenes (default 'fade')
  logo?: string; // channel logo image in public/, shown in the corner bug
  channel?: string; // small channel logo in the top-right corner, like a TV station bug
  voiceover?: string; // files in public/
  music?: {src: string; volume?: number};
  scenes: Scene[];
};

const words = (s?: string) => (s ?? '').replace(/\*/g, '').split(/\s+/).filter(Boolean).length;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

export const sceneSeconds = (s: Scene): number => {
  if (s.seconds) return s.seconds;
  let t: number;
  switch (s.type) {
    case 'title': t = 3.5 + words(s.title) * 0.25 + words(s.subtitle) * 0.3; break;
    case 'chapter': t = 3.2 + words(s.title) * 0.2; break;
    case 'statement': t = 2 + words(s.text) * 0.4; break;
    case 'quote': t = 3 + words(s.quote) * 0.4; break;
    case 'image': t = 3.5 + words(s.caption) * 0.35 + words(s.text) * 0.4; break;
    case 'list': t = 2.5 + s.items.length * 1 + sum(s.items.map(words)) * 0.35; break;
    case 'stat': t = 4.5 + words(s.label) * 0.35; break;
    case 'bars': t = 4 + s.items.length * 0.7; break;
    case 'timeline': t = 2.5 + s.events.length * 1.2 + sum(s.events.map((e) => words(e.text))) * 0.3; break;
    case 'compare': t = 3.5 + (words(s.left.text) + words(s.right.text)) * 0.35; break;
    case 'definition': t = 3.5 + words(s.meaning) * 0.4; break;
    case 'lowerthird': t = 5; break;
    case 'end': t = 4 + words(s.text) * 0.35; break;
    case 'comment': t = 4 + words(s.text) * 0.4; break;
    case 'send': t = 4; break;
    case 'sources': t = 3 + s.items.length * 0.6; break;
    case 'covers': t = 3.5 + s.items.length * 1 + words(s.title) * 0.3 + words(s.caption) * 0.35; break;
    case 'set': t = 3.5 + words(s.caption) * 0.38 + words(s.title) * 0.3 + sum((s.actors ?? []).map((a) => words(a.say) * 0.3)); break;
  }
  return Math.max(2.5, t);
};

export const sceneFrames = (s: Scene) => Math.round(sceneSeconds(s) * FPS);
export const transitionKind = (v: Video, s: Scene): Transition => (v.transparent ? 'none' : s.transition ?? v.transition ?? (v.look === 'poster' ? (s.type === 'chapter' ? 'iris' : 'pull') : 'fade'));
export const transitionFrames = (kind: Transition) => (kind === 'none' ? 0 : kind === 'whip' ? 10 : kind === 'pull' ? 16 : 20);
// Transitions overlap neighbouring scenes, so they shorten the total.
export const totalFrames = (v: Video) =>
  Math.max(1, sum(v.scenes.map(sceneFrames)) - sum(v.scenes.slice(1).map((s) => transitionFrames(transitionKind(v, s)))));
