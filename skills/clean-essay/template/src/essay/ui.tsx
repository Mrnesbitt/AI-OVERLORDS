import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadOleo} from '@remotion/google-fonts/OleoScript';
import {loadFont as loadAlfa} from '@remotion/google-fonts/AlfaSlabOne';
import {loadFont as loadJost} from '@remotion/google-fonts/Jost';

export const SERIF = loadSerif('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
loadSerif('italic', {weights: ['400'], subsets: ['latin']});
export const SANS = loadInter('normal', {weights: ['400', '500', '600'], subsets: ['latin']}).fontFamily;
const SCRIPT_50S = loadOleo('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const SLAB_50S = loadAlfa('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const SANS_50S = loadJost('normal', {weights: ['500', '600'], subsets: ['latin']}).fontFamily;

export type Look = 'clean' | 'poster';
export type Theme = {
  bg: string; text: string; muted: string; rule: string; accent: string; card: string;
  serif: string; sans: string; script: string; look: Look;
  plate: string; // offset colour plate behind titles (poster)
  grounds: string[]; // scene ground colours
  channel?: string;
};
const BASE = {serif: SERIF, sans: SANS, script: SANS, look: 'clean' as Look, plate: 'transparent', grounds: ['#efe6d8']};
const THEMES: Record<'light' | 'dark', Theme> = {
  light: {...BASE, bg: '#f6f3ee', text: '#1c1b19', muted: '#6f6a62', rule: '#d9d3c7', accent: '#b4532a', card: '#ffffff'},
  dark: {...BASE, bg: '#141517', text: '#ecebe7', muted: '#9a978f', rule: '#303237', accent: '#e0a458', card: '#1d1f22'},
};
// Retro Poster look (1950s type and palette, pop-art shapes, silkscreen travel-poster scenery): warm paper, warm near-black ink, soft atomic-age complements. Nothing pure or neon.
const POSTER: Theme = {
  bg: '#f2e6cc', text: '#2b2118', muted: '#6d5b47', rule: '#cdb68f', accent: '#d9583e', card: '#fbf3e1',
  serif: SLAB_50S, sans: SANS_50S, script: SCRIPT_50S, look: 'poster', plate: '#e8b64a',
  grounds: ['#e8836b', '#e6b84a', '#5fb0a8', '#9fbcd0', '#b9ba6c', '#c996ad'],
};
export const makeTheme = (name?: 'light' | 'dark', accent?: string, look?: Look): Theme =>
  ({...(look === 'poster' ? POSTER : THEMES[name ?? 'light']), ...(accent ? {accent} : {})});

// Hold a frame number on twos (12 drawings a second at 24/30 fps), for the limited-animation look.
export const onTwos = (f: number, T: Theme) => (T.look === 'poster' ? f - (f % 2) : f);

// Mix a hex colour toward white (amt > 0) or black (amt < 0).
export const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)));
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
};

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const portrait = height > width * 1.2;
  const landscape = width > height * 1.2;
  const pad = landscape ? {top: 130 * u, bottom: 130 * u, side: 170 * u} : portrait ? {top: 220 * u, bottom: 300 * u, side: 90 * u} : {top: 110 * u, bottom: 120 * u, side: 100 * u};
  return {u, width, height, portrait, landscape, pad};
};

export const useReveal = (delay = 0, dur = 20) => {
  const f = useCurrentFrame();
  return interpolate(f, [delay, delay + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
};

export const Reveal: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number}> = ({delay = 0, children, style, dist = 18}) => {
  const {u} = useLayout();
  const r = useReveal(delay, 24);
  return <div style={{opacity: r, transform: `translateY(${(1 - r) * dist * u}px)`, ...style}}>{children}</div>;
};

export const Rule: React.FC<{T: Theme; delay?: number; width: number; color?: string; thick?: number}> = ({T, delay = 0, width, color, thick = 3}) => {
  const {u} = useLayout();
  const r = useReveal(delay, 30);
  return <div style={{height: thick * u, width: width * r, background: color ?? T.accent}} />;
};

export const Kicker: React.FC<{text: string; T: Theme; delay?: number; color?: string}> = ({text, T, delay = 0, color}) => {
  const {u} = useLayout();
  const f = useCurrentFrame();
  if (T.look === 'poster') {
    // a 1950s script kicker that writes on left to right
    const w = interpolate(f, [delay, delay + 22], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return <div style={{fontFamily: T.script, fontWeight: 700, fontSize: 46 * u, color: color ?? T.accent, clipPath: `inset(-20% ${100 - w}% -20% 0)`}}>{text}</div>;
  }
  return (
    <Reveal delay={delay}>
      <div style={{fontFamily: T.sans, fontWeight: 600, fontSize: 26 * u, letterSpacing: 5 * u, textTransform: 'uppercase', color: color ?? T.accent}}>{text}</div>
    </Reveal>
  );
};

// Words fade up one after another. *asterisks* mark accent words with a thin underline.
export const Text: React.FC<{text: string; T: Theme; size: number; font?: string; weight?: number; color?: string; delay?: number; stagger?: number; align?: 'left' | 'center'; lineHeight?: number; italic?: boolean; maxWidth?: number}> = ({
  text, T, size, font: fontIn, weight = 400, color, delay = 0, stagger = 1.4, align = 'left', lineHeight = 1.15, italic: italicIn = false, maxWidth,
}) => {
  const font = fontIn ?? T.serif;
  const mc = T.look === 'poster';
  const italic = mc ? false : italicIn; // the slab has no italic
  const f = onTwos(useCurrentFrame(), T);
  const {u} = useLayout();
  const tokens: {t: string; hi: boolean}[][] = [];
  let cur: {t: string; hi: boolean}[] = [];
  let hiOn = false;
  for (const ch of text) {
    if (ch === '*') { hiOn = !hiOn; continue; }
    if (/\s/.test(ch)) { if (cur.length) tokens.push(cur); cur = []; continue; }
    const last = cur[cur.length - 1];
    if (last && last.hi === hiOn) last.t += ch; else cur.push({t: ch, hi: hiOn});
  }
  if (cur.length) tokens.push(cur);
  return (
    <div style={{fontFamily: font, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', fontSize: size * u, lineHeight, color: color ?? T.text, textAlign: align, maxWidth: maxWidth ? maxWidth * u : undefined, letterSpacing: font === SERIF ? '-0.005em' : mc && font === T.serif ? '0.01em' : '-0.01em',
      // poster titles: ink printed over an offset colour plate
      textShadow: mc && font === T.serif && !color ? `${0.05 * size * u}px ${0.04 * size * u}px 0 ${T.plate}` : undefined}}>
      {tokens.map((tk, i) => {
        const d = delay + i * stagger;
        const r = interpolate(f, [d, d + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
        const line = interpolate(f, [d + 10, d + 34], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.25em', opacity: r, transform: `translateY(${(1 - r) * 0.18 * size * u}px)`}}>
            {tk.map((seg, j) => (
              <span key={j} style={seg.hi ? {color: T.accent, background: `linear-gradient(${T.accent}, ${T.accent}) no-repeat 0 96% / ${line}% ${Math.max(2, 0.045 * size) * u}px`} : undefined}>{seg.t}</span>
            ))}
          </span>
        );
      })}
    </div>
  );
};

export const Source: React.FC<{text?: string; T: Theme; delay?: number}> = ({text, T, delay = 40}) => {
  const {u} = useLayout();
  if (!text) return null;
  return (
    <Reveal delay={delay} dist={6}>
      <div style={{fontFamily: T.sans, fontSize: 20 * u, color: T.muted, letterSpacing: 0.3 * u}}>Source: {text}</div>
    </Reveal>
  );
};

export const fitSize = (text: string, steps: [number, number][]) => {
  const n = text.replace(/\*/g, '').split(/\s+/).filter(Boolean).length;
  for (const [maxWords, size] of steps) if (n <= maxWords) return size;
  return steps[steps.length - 1][1];
};
