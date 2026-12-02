// The script format for one essay video. Text fields accept *asterisks* to highlight words.

export type Format = '9:16' | '16:9' | '1:1' | '4:5';
export const FORMATS: Record<Format, [number, number]> = {
  '9:16': [1080, 1920],
  '16:9': [1920, 1080],
  '1:1': [1080, 1080],
  '4:5': [1080, 1350],
};
export const FPS = 30;

type Base = {seconds?: number; chapter?: string};

export type Scene = Base &
  (
    | {type: 'title'; kicker?: string; title: string; subtitle?: string}
    | {type: 'statement'; kicker?: string; text: string}
    | {type: 'quote'; quote: string; who: string; role?: string}
    | {type: 'image'; src: string; caption?: string; credit?: string; pan?: 'in' | 'out' | 'left' | 'right'; fit?: 'cover' | 'contain'}
    | {type: 'list'; title?: string; items: string[]}
    | {type: 'stat'; value: number; prefix?: string; suffix?: string; label: string; decimals?: number; commas?: boolean}
    | {type: 'timeline'; title?: string; events: {year: string; text: string}[]}
    | {type: 'compare'; title?: string; left: Side; right: Side}
    | {type: 'end'; text: string; cta?: string}
  );

export type Side = {label: string; text?: string; src?: string};

export type Video = {
  id: string; // letters, numbers and dashes only
  title: string;
  format?: Format;
  theme?: 'paper' | 'dark';
  accent?: string;
  voiceover?: string; // file in public/
  music?: {src: string; volume?: number};
  showProgress?: boolean;
  scenes: Scene[];
};

const words = (s?: string) => (s ?? '').replace(/\*/g, '').split(/\s+/).filter(Boolean).length;

export const sceneSeconds = (s: Scene): number => {
  if (s.seconds) return s.seconds;
  let t: number;
  switch (s.type) {
    case 'title': t = 3.2 + words(s.title) * 0.2 + words(s.subtitle) * 0.25; break;
    case 'statement': t = 1.6 + words(s.text) * 0.36; break;
    case 'quote': t = 2.4 + words(s.quote) * 0.36; break;
    case 'image': t = 2.6 + words(s.caption) * 0.35; break;
    case 'list': t = 2 + s.items.length * 0.9 + s.items.reduce((a, i) => a + words(i), 0) * 0.3; break;
    case 'stat': t = 3.8 + words(s.label) * 0.3; break;
    case 'timeline': t = 2 + s.events.length * 1.2 + s.events.reduce((a, e) => a + words(e.text), 0) * 0.28; break;
    case 'compare': t = 3 + (words(s.left.text) + words(s.right.text)) * 0.3; break;
    case 'end': t = 3.5 + words(s.text) * 0.3; break;
  }
  return Math.max(2.5, t);
};

export const sceneFrames = (s: Scene) => Math.round(sceneSeconds(s) * FPS);
export const totalFrames = (v: Video) => Math.max(1, v.scenes.reduce((a, s) => a + sceneFrames(s), 0));
