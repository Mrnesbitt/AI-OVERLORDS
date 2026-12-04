// A vertical (9:16) Short cut from the finished 16:9 video: headline on top, the scene in the middle,
// big word-by-word captions below, kept clear of the TikTok / Shorts buttons (bottom ~22%, right edge).
import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadAlfa} from '@remotion/google-fonts/AlfaSlabOne';
import {loadFont as loadJost} from '@remotion/google-fonts/Jost';
import type {ShortClip} from './clips';

const SLAB = loadAlfa('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const JOST = loadJost('normal', {weights: ['600', '800'], subsets: ['latin']}).fontFamily;
const INK = '#2b2118', CREAM = '#f6ecd9', GOLD = '#f2c14e', RED = '#e2583e';

// group the words into short caption lines (max 3 words, break after punctuation)
const chunk = (words: ShortClip['words']) => {
  const out: ShortClip['words'][] = [];
  let cur: ShortClip['words'] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.,?!;:]$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

export const Short: React.FC<{clip: ShortClip}> = ({clip}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = f / fps;
  const ease = (a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
  const groups = chunk(clip.words);
  const g = groups.find((gr, i) => t >= gr[0].t0 - 0.05 && t < (groups[i + 1] ? groups[i + 1][0].t0 - 0.05 : 1e9));
  const gIn = g ? interpolate(t, [g[0].t0 - 0.05, g[0].t0 + 0.07], [0.85, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const ctaAt = durationInFrames - 3.2 * fps;
  const cta = ease(ctaAt, ctaAt + 10);
  const head = ease(0, 12);
  const trim = Math.round(clip.from * fps);
  const SRC = clip.src;
  // video frame: 1000 x 562 at y 640, an ink border and an offset colour plate like the poster cards
  const VX = 40, VY = 690, VW = 1000, VH = 562;
  return (
    <AbsoluteFill style={{background: INK}}>
      {/* blurred, darkened copy of the scene fills the background */}
      <AbsoluteFill style={{filter: 'blur(40px) brightness(0.45) saturate(1.2)', transform: 'scale(1.3)'}}>
        <OffthreadVideo src={staticFile(SRC)} trimBefore={trim} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* halftone dots */}
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${CREAM}22 2.2px, transparent 2.6px)`, backgroundSize: '22px 22px'}} />

      {/* header */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: head, transform: `translateY(${(1 - head) * -30}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          {clip.logo && <Img src={staticFile(clip.logo)} style={{width: 64, height: 64, borderRadius: '50%', background: '#fff', border: `3px solid ${CREAM}`}} />}
          {clip.channel && <div style={{fontFamily: JOST, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: GOLD, textTransform: 'uppercase'}}>{clip.channel}</div>}
        </div>
        <div style={{fontFamily: SLAB, fontSize: 74, lineHeight: 1.08, color: CREAM, textAlign: 'center', textShadow: `5px 5px 0 ${RED}`}}>{clip.title}</div>
      </div>

      {/* the scene */}
      <div style={{position: 'absolute', left: VX + 16, top: VY + 16, width: VW, height: VH, background: RED, borderRadius: 10}} />
      <div style={{position: 'absolute', left: VX, top: VY, width: VW, height: VH, border: `6px solid ${INK}`, borderRadius: 10, overflow: 'hidden', boxSizing: 'content-box', marginLeft: -6, marginTop: -6}}>
        <OffthreadVideo src={staticFile(SRC)} trimBefore={trim} style={{width: VW, height: VH}} />
      </div>

      {/* captions */}
      {g && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1290, height: 200, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', columnGap: 22, transform: `scale(${gIn})`}}>
          {g.map((w, i) => {
            const on = t >= w.t0 - 0.03;
            const now = on && t < w.t1 + 0.05;
            return (
              <span key={i} style={{fontFamily: JOST, fontWeight: 800, fontSize: 84, lineHeight: 1.12, textTransform: 'uppercase', color: now ? GOLD : CREAM, opacity: on ? 1 : 0.55,
                WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 6px 0 ${INK}`}}>{w.w}</span>
            );
          })}
        </div>
      )}

      {/* call to action at the end */}
      {f >= ctaAt && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 584, display: 'flex', justifyContent: 'center', transform: `scale(${cta})`}}>
          <div style={{background: GOLD, border: `5px solid ${INK}`, borderRadius: 40, padding: '10px 30px', fontFamily: JOST, fontWeight: 800, fontSize: 34, color: INK, letterSpacing: 1}}>
            ▶ Full video on the channel
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
