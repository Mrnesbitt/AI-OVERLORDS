import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {loadFont as loadNunito} from '@remotion/google-fonts/Nunito';
import {loadFont as loadComic} from '@remotion/google-fonts/ComicNeue';

export const TITLE = loadBangers('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const BODY = loadNunito('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;
export const LETTER = loadComic('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;

export const INK = '#141210';
export const PAPER = '#fffdf8';

export type Theme = {bg: string; dots: string; text: string; muted: string; accent: string; accent2: string; onAccent: string};
const THEMES: Record<'paper' | 'dark', Theme> = {
  paper: {bg: '#f3ead7', dots: 'rgba(120,90,40,0.14)', text: INK, muted: '#6b5f4f', accent: '#e2382b', accent2: '#f4c430', onAccent: '#fff'},
  dark: {bg: '#17171c', dots: 'rgba(255,255,255,0.07)', text: '#f5f1e8', muted: '#a9a39a', accent: '#f4c430', accent2: '#e2382b', onAccent: INK},
};
export const makeTheme = (name?: 'paper' | 'dark', accent?: string): Theme => ({...THEMES[name ?? 'paper'], ...(accent ? {accent} : {})});

// 1 unit = 1px on a 1080-wide frame; scales with the short side of the video.
const unit = (width: number, height: number) => (Math.min(width, height) / 1080) * (width > height * 1.2 ? 1.12 : 1);
export const useU = () => {
  const {width, height} = useVideoConfig();
  return unit(width, height);
};
export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const u = unit(width, height);
  const portrait = height > width * 1.2;
  const landscape = width > height * 1.2;
  const pad = portrait ? {top: 200 * u, bottom: 280 * u, side: 80 * u} : landscape ? {top: 110 * u, bottom: 120 * u, side: 150 * u} : {top: 110 * u, bottom: 130 * u, side: 90 * u};
  return {u, width, height, portrait, landscape, pad};
};

export const usePop = (delay = 0, config = {damping: 13, stiffness: 170}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config});
};

export const Halftone: React.FC<{T: Theme}> = ({T}) => {
  const f = useCurrentFrame();
  const u = useU();
  const s = 26 * u;
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        backgroundImage: `radial-gradient(${T.dots} ${3.2 * u}px, transparent ${3.6 * u}px)`,
        backgroundSize: `${s}px ${s}px`,
        backgroundPosition: `${f * 0.25 * u}px ${f * 0.15 * u}px`,
        maskImage: 'radial-gradient(ellipse at center, transparent 35%, black 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 35%, black 100%)',
      }}
    />
  );
};

// Spinning comic "action burst" behind big moments.
export const Burst: React.FC<{T: Theme; size: number; delay?: number; color?: string}> = ({T, size, delay = 0, color}) => {
  const f = useCurrentFrame();
  const p = usePop(delay, {damping: 18, stiffness: 120});
  const rays = 18;
  const pts: string[] = [];
  for (let i = 0; i < rays * 2; i++) {
    const a = (i / (rays * 2)) * Math.PI * 2;
    const r = i % 2 ? 0.62 : 1;
    pts.push(`${50 + Math.cos(a) * 50 * r},${50 + Math.sin(a) * 50 * r}`);
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}
      style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) scale(${p}) rotate(${f * 0.4}deg)`, opacity: 0.9}}>
      <polygon points={pts.join(' ')} fill={color ?? T.accent2} stroke={INK} strokeWidth={0.8} strokeLinejoin="round" />
    </svg>
  );
};

// A comic panel: white, thick ink border, hard offset shadow.
export const Panel: React.FC<{children?: React.ReactNode; delay?: number; tilt?: number; style?: React.CSSProperties; from?: 'up' | 'left' | 'right' | 'pop'}> = ({children, delay = 0, tilt = 0, style, from = 'pop'}) => {
  const u = useU();
  const p = usePop(delay);
  const off = (1 - p) * 120 * u;
  const tr = from === 'left' ? `translateX(${-off}px)` : from === 'right' ? `translateX(${off}px)` : from === 'up' ? `translateY(${off}px)` : `scale(${0.8 + 0.2 * p})`;
  return (
    <div style={{
      position: 'relative', background: PAPER, border: `${6 * u}px solid ${INK}`, boxShadow: `${14 * u}px ${14 * u}px 0 ${INK}`,
      transform: `${tr} rotate(${tilt}deg)`, opacity: interpolate(p, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}), overflow: 'hidden', ...style,
    }}>
      {children}
    </div>
  );
};

// Yellow narration box, comic lettering.
export const CaptionBox: React.FC<{text: string; delay?: number; size?: number; style?: React.CSSProperties; color?: string}> = ({text, delay = 0, size = 40, style, color = '#fff1a8'}) => {
  const u = useU();
  const p = usePop(delay);
  return (
    <div style={{
      display: 'inline-block', background: color, border: `${5 * u}px solid ${INK}`, padding: `${14 * u}px ${24 * u}px`,
      fontFamily: LETTER, fontWeight: 700, fontSize: size * u, lineHeight: 1.2, color: INK, textTransform: 'uppercase',
      boxShadow: `${8 * u}px ${8 * u}px 0 ${INK}`, transform: `translateY(${(1 - p) * 40 * u}px)`, opacity: Math.min(1, p * 2), ...style,
    }}>
      {text}
    </div>
  );
};

export const Kicker: React.FC<{text: string; T: Theme; delay?: number; size?: number}> = ({text, T, delay = 0, size = 34}) => {
  const u = useU();
  const p = usePop(delay);
  return (
    <div style={{fontFamily: BODY, fontWeight: 900, fontSize: size * u, letterSpacing: 4 * u, color: T.accent, textTransform: 'uppercase', opacity: p, transform: `translateY(${(1 - p) * 20 * u}px)`}}>
      {text}
    </div>
  );
};

// Words pop in one by one. *asterisks* mark highlighted words (marker swipe).
export const Words: React.FC<{text: string; T: Theme; size: number; font?: string; weight?: number; color?: string; delay?: number; stagger?: number; align?: 'left' | 'center'; upper?: boolean; lineHeight?: number}> = ({
  text, T, size, font = BODY, weight = 900, color, delay = 0, stagger = 3, align = 'left', upper = false, lineHeight = 1.12,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const u = useU();
  // Each word is a list of segments, so "*credit*." keeps its period attached.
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
    <div style={{fontFamily: font, fontWeight: weight, fontSize: size * u, lineHeight, color: color ?? T.text, textAlign: align, textTransform: upper ? 'uppercase' : 'none'}}>
      {tokens.map((t, i) => {
        const d = delay + i * stagger;
        const p = spring({frame: f - d, fps, config: {damping: 14, stiffness: 200}});
        const swipe = interpolate(f, [d + 6, d + 16], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 0.35 * size * u}px)`}}>
            {t.map((seg, j) => (
              <span key={j} style={seg.hi ? {
                background: `linear-gradient(${T.accent2}, ${T.accent2}) no-repeat 0 88% / ${swipe}% 42%`,
                padding: '0 0.04em',
              } : undefined}>{seg.t}</span>
            ))}
          </span>
        );
      })}
    </div>
  );
};

export const Badge: React.FC<{n: number | string; T: Theme; size?: number; delay?: number}> = ({n, T, size = 70, delay = 0}) => {
  const u = useU();
  const p = usePop(delay);
  return (
    <div style={{
      width: size * u, height: size * u, flex: 'none', borderRadius: '50%', background: T.accent, color: T.onAccent, border: `${5 * u}px solid ${INK}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITLE, fontSize: size * 0.62 * u, transform: `scale(${p})`,
    }}>{n}</div>
  );
};

export const fitSize = (text: string, steps: [number, number][]) => {
  const n = text.replace(/\*/g, '').split(/\s+/).filter(Boolean).length;
  for (const [maxWords, size] of steps) if (n <= maxWords) return size;
  return steps[steps.length - 1][1];
};
