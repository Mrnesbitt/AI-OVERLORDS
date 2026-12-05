// Talking-head edit: jump cuts with alternating punch-ins, (optional) a cream flash on each chapter cut, and overlays timed to
// the words (name/topic tags, punchy pop words, comic covers sliding in with stamps, a stat card, an end card).
// Everything is driven by src/edit.json (what the editor writes) and src/timeline.json (written by cut.mjs).
import React from 'react';
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import { loadFont as loadBangers } from '@remotion/google-fonts/Bangers';
import { loadFont as loadMont } from '@remotion/google-fonts/Montserrat';
import TL from './timeline.json';
import EDIT from './edit.json';

const { fontFamily: BANG } = loadBangers();
const { fontFamily: MONT } = loadMont('normal', { weights: ['600', '800'] });

const C = { red: '#b8483c', cream: '#efe3c8', ink: '#231c16', green: '#8fae7f', gold: '#d6a64c', ...(EDIT as any).colors }; // muted palette the user prefers
const color = (c?: string) => (c && (C as any)[c]) || c || C.cream;

type Seg = { id: string; in: number; out: number; from: number; frames: number; chapter?: string; zoom?: number };
const SEGS = TL.segments as Seg[];
const seg = (id: string) => { const s = SEGS.find((x) => x.id === id); if (!s) throw new Error(`no segment ${id}`); return s; };
/** a moment in the edit: [segId, sourceSeconds] -> that frame; [segId] -> the end of that segment */
type Mark = [string, number?];
const F = ([id, t]: Mark) => { const s = seg(id); return t === undefined ? s.from + s.frames : s.from + Math.round((t - s.in) * TL.fps); };

// ---------- talking head ----------
const zoomFor = (s: Seg, i: number) => {
  if (s.zoom) return s.zoom;
  if (i === 0 || s.chapter) return 1;           // each chapter opens wide
  let k = 0; for (let j = i; j > 0 && !SEGS[j].chapter; j--) k++;
  return k % 2 ? 1.12 : 1.24;                    // then punch in, tighter, in, tighter...
};
const Clip: React.FC<{ s: Seg; zoom: number }> = ({ s, zoom }) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, s.frames], [0, 0.025]);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: 'black' }}>
      <OffthreadVideo src={staticFile(`seg/${s.id}.mp4`)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom + drift})`, transformOrigin: `50% ${(EDIT as any).faceY ?? 32}%` }} />
    </AbsoluteFill>
  );
};
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: C.cream, opacity: interpolate(f, [0, 2, 9], [0.9, 0.55, 0], { extrapolateRight: 'clamp' }) }} />;
};

// ---------- motion helpers ----------
const usePop = (delay = 0) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping: 13, stiffness: 160, mass: 0.7 } }); };
const useOut = (dur: number, len = 8) => interpolate(useCurrentFrame(), [dur - len, dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });

// ---------- overlays ----------
const Tag: React.FC<{ dur: number; top: string; main: string }> = ({ dur, top, main }) => {
  const p = usePop(); const out = useOut(dur);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 0 110px 110px', opacity: out }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', transform: `translateX(${interpolate(p, [0, 1], [-80, 0])}px)`, opacity: p }}>
        <div style={{ background: C.red, color: 'white', fontFamily: MONT, fontWeight: 800, fontSize: 30, padding: '8px 18px', letterSpacing: 2, textTransform: 'uppercase' }}>{top}</div>
        <div style={{ background: C.cream, color: C.ink, fontFamily: BANG, fontSize: 78, padding: '6px 26px 2px', letterSpacing: 2, boxShadow: '0 14px 30px rgba(0,0,0,.35)' }}>{main}</div>
      </div>
    </AbsoluteFill>
  );
};

const PopWord: React.FC<{ text: string; delay: number; c?: string }> = ({ text, delay, c }) => {
  const f = useCurrentFrame(); const p = usePop(delay);
  if (f < delay) return null;
  return (
    <div style={{ fontFamily: BANG, fontSize: 150, color: color(c), lineHeight: 1, letterSpacing: 3, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `8px 8px 0 ${C.ink}`,
      transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(${interpolate(p, [0, 1], [-8, -3])}deg)` }}>{text}</div>
  );
};
const Pops: React.FC<{ dur: number; words: { text: string; delay: number; color?: string }[]; place?: 'top' | 'center' }> = ({ dur, words, place = 'top' }) => (
  <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', alignItems: place === 'top' ? 'flex-start' : 'center', paddingTop: 90, gap: 40, opacity: useOut(dur) }}>
    {words.map((w, i) => <PopWord key={i} text={w.text} delay={w.delay} c={w.color} />)}
  </AbsoluteFill>
);

const Cover: React.FC<{ dur: number; src: string; label: string; side?: 'left' | 'right'; stamp?: { text: string; delay: number; color?: string } }> = ({ dur, src, label, side = 'right', stamp }) => {
  const f = useCurrentFrame(); const p = usePop(); const out = useOut(dur, 10); const sp = usePop(stamp?.delay ?? 0);
  const dir = side === 'right' ? 1 : -1;
  const x = interpolate(p, [0, 1], [700 * dir, 0]) + interpolate(out, [0, 1], [700 * dir, 0]);
  const rot = interpolate(p, [0, 1], [12 * dir, 4 * dir]) + Math.sin(f / 22) * 0.6;
  const sc = color(stamp?.color ?? 'red');
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: side === 'right' ? 'flex-end' : 'flex-start', padding: '0 150px' }}>
      <div style={{ transform: `translateX(${x}px) rotate(${rot}deg)`, position: 'relative' }}>
        <Img src={staticFile(src)} style={{ height: 760, display: 'block', border: `10px solid ${C.cream}`, boxShadow: '0 30px 60px rgba(0,0,0,.55)', borderRadius: 6 }} />
        <div style={{ position: 'absolute', left: -30, bottom: -36, background: C.ink, color: C.cream, fontFamily: MONT, fontWeight: 800, fontSize: 34, padding: '12px 22px', letterSpacing: 1, textTransform: 'uppercase', boxShadow: `6px 6px 0 ${C.red}` }}>{label}</div>
        {stamp && f >= stamp.delay && (
          <div style={{ position: 'absolute', top: '38%', left: '50%', fontFamily: BANG, fontSize: 120, color: sc, lineHeight: 1, border: `10px solid ${sc}`, padding: '6px 28px', background: 'rgba(246,238,220,.92)', whiteSpace: 'nowrap',
            transform: `translate(-50%,-50%) rotate(-14deg) scale(${interpolate(sp, [0, 1], [2.4, 1])})`, opacity: Math.min(1, sp * 1.5) }}>{stamp.text}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Stat: React.FC<{ dur: number; kicker: string; rows: { label: string; value: string; delay: number; color?: string; countTo?: number; prefix?: string }[] }> = ({ dur, kicker, rows }) => {
  const f = useCurrentFrame(); const p = usePop(); const out = useOut(dur);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-end', padding: '0 140px', opacity: out }}>
      <div style={{ background: C.cream, padding: '30px 50px', minWidth: 560, boxShadow: `14px 14px 0 ${C.ink}`, transform: `rotate(2deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: p }}>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 28, color: C.red, letterSpacing: 4, marginBottom: 6, textTransform: 'uppercase' }}>{kicker}</div>
        {rows.map((r, i) => <StatRow key={i} {...r} f={f} />)}
      </div>
    </AbsoluteFill>
  );
};
const StatRow: React.FC<{ label: string; value: string; delay: number; color?: string; countTo?: number; prefix?: string; f: number }> = ({ label, value, delay, color: c, countTo, prefix = '', f }) => {
  const k = usePop(delay);
  if (f < delay) return null;
  const v = countTo === undefined ? value : `${prefix}${Math.round(interpolate(f, [delay, delay + 20], [0, countTo], { extrapolateRight: 'clamp' })).toLocaleString('en-US')}`;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 50, transform: `translateX(${interpolate(k, [0, 1], [300, 0])}px)`, opacity: k }}>
      <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: C.ink, letterSpacing: 3, textTransform: 'uppercase' }}>{label}</span>
      <span style={{ fontFamily: BANG, fontSize: 120, color: color(c ?? 'ink'), lineHeight: 1 }}>{v}</span>
    </div>
  );
};

const EndCard: React.FC<{ dur: number; image: string; kicker: string; title: string; subtitle?: string; cta?: string }> = ({ dur, image, kicker, title, subtitle, cta }) => {
  const f = useCurrentFrame(); const p = usePop(8);
  const o = interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp' }) * interpolate(f, [dur - 12, dur], [1, 0], { extrapolateLeft: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: 'black' }}>
      <Img src={staticFile(image)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + f / 900})` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.75) 0%, rgba(0,0,0,.2) 55%, rgba(0,0,0,0) 100%)' }} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 120px' }}>
        <div style={{ transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`, opacity: p }}>
          <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 36, color: C.red, letterSpacing: 5, background: C.cream, display: 'inline-block', padding: '6px 16px', textTransform: 'uppercase' }}>{kicker}</div>
          <div style={{ fontFamily: BANG, fontSize: 150, color: C.cream, lineHeight: 1, marginTop: 14, textShadow: `8px 8px 0 ${C.ink}` }}>{title}</div>
          {subtitle && <div style={{ fontFamily: BANG, fontSize: 90, color: C.cream, lineHeight: 1, textShadow: `6px 6px 0 ${C.ink}` }}>{subtitle}</div>}
          {cta && <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 38, color: C.cream, marginTop: 24 }}>{cta}</div>}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- overlay list from edit.json ----------
type Overlay = { type: 'tag' | 'pops' | 'cover' | 'stat'; at: Mark; to: Mark; [k: string]: any };
/** words/stamps/rows give their own moment as `at: [seg, t]`; turn that into a delay inside the overlay */
const rel = (start: number, m?: Mark) => (m ? F(m) - start : 0);
const renderOverlay = (o: Overlay, dur: number, start: number) => {
  switch (o.type) {
    case 'tag': return <Tag dur={dur} top={o.top} main={o.main} />;
    case 'pops': return <Pops dur={dur} place={o.place} words={o.words.map((w: any) => ({ ...w, delay: rel(start, w.at) }))} />;
    case 'cover': return <Cover dur={dur} src={o.src} label={o.label} side={o.side} stamp={o.stamp && { ...o.stamp, delay: rel(start, o.stamp.at) }} />;
    case 'stat': return <Stat dur={dur} kicker={o.kicker} rows={o.rows.map((r: any) => ({ ...r, delay: rel(start, r.at) }))} />;
  }
};

export const Edit: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: 'black' }}>
    {SEGS.map((s, i) => (
      <Sequence key={s.id} from={s.from} durationInFrames={s.frames}>
        <Clip s={s} zoom={zoomFor(s, i)} />
        {i > 0 && s.chapter && (EDIT as any).flash && <Flash />}
      </Sequence>
    ))}
    {((EDIT as any).overlays as Overlay[]).map((o, i) => {
      const start = F(o.at), end = F(o.to) - (o.trim ?? 0);
      return <Sequence key={i} from={start} durationInFrames={Math.max(1, end - start)} layout="none">{renderOverlay(o, end - start, start)}</Sequence>;
    })}
    {TL.endFrames > 0 && (EDIT as any).endCard && (
      <Sequence from={TL.endFrom} durationInFrames={TL.endFrames}><EndCard dur={TL.endFrames} {...(EDIT as any).endCard} /></Sequence>
    )}
  </AbsoluteFill>
);
