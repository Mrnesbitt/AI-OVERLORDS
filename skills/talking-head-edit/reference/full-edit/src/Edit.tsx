import React from 'react';
import {
  AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import { loadFont as loadBangers } from '@remotion/google-fonts/Bangers';
import { loadFont as loadMont } from '@remotion/google-fonts/Montserrat';
import TL from './timeline.json';

export const { fontFamily: BANG } = loadBangers();
export const { fontFamily: MONT } = loadMont('normal', { weights: ['600', '800'] });

export const RED = '#b8483c';
export const CREAM = '#efe3c8';
export const INK = '#231c16';

type Seg = (typeof TL.segments)[number];
const seg = (id: string) => TL.segments.find((s) => s.id === id)!;
/** output frame for a source-time moment inside segment `id` */
const at = (id: string, t: number) => { const s = seg(id); return s.from + Math.round((t - s.in) * 30); };
/** first frame of the segment after `id` (to end an overlay at a cut) */
const endOf = (id: string) => { const s = seg(id); return s.from + s.frames; };

// ---------- talking head: jump cuts with alternating punch-ins ----------
const ZOOM: Record<string, number> = { A: 1, B: 1.12, C: 1.24, D: 1, E: 1.12, F: 1.26, G: 1, H: 1.14, I: 1.26, J: 1, K: 1.14 };

const Clip: React.FC<{ s: Seg }> = ({ s }) => {
  const f = useCurrentFrame();
  const base = ZOOM[s.id] ?? 1;
  const drift = interpolate(f, [0, s.frames], [0, 0.025]); // slow push-in so nothing sits still
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: 'black' }}>
      <OffthreadVideo
        src={staticFile(`seg/${s.id}.mp4`)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${base + drift})`, transformOrigin: '50% 32%' }}
      />
    </AbsoluteFill>
  );
};

// ---------- chapter transition: quick flash + whoosh-zoom on the first frames of a chapter ----------
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 4, 16], [0.32, 0.18, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ backgroundColor: CREAM, opacity: o }} />;
};

// ---------- shared overlay pieces ----------
export const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 13, stiffness: 160, mass: 0.7 } });
};
export const useOut = (dur: number, len = 8) => {
  const f = useCurrentFrame();
  return interpolate(f, [dur - len, dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
};

/** a comic cover that slides in from the right, tilted, with a caption tab */
export const Cover: React.FC<{ src: string; label: string; dur: number; side?: 'left' | 'right'; stamp?: { text: string; at: number; color: string } }> = ({ src, label, dur, side = 'right', stamp }) => {
  const f = useCurrentFrame();
  const p = usePop();
  const out = useOut(dur, 10);
  const dir = side === 'right' ? 1 : -1;
  const x = interpolate(p, [0, 1], [700 * dir, 0]) + interpolate(out, [0, 1], [700 * dir, 0]);
  const rot = interpolate(p, [0, 1], [12 * dir, 4 * dir]) + Math.sin(f / 22) * 0.6;
  const sp = usePop(stamp ? stamp.at : 0);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: side === 'right' ? 'flex-end' : 'flex-start', padding: '0 150px' }}>
      <div style={{ transform: `translateX(${x}px) rotate(${rot}deg)`, position: 'relative' }}>
        <Img src={staticFile(src)} style={{ height: 760, display: 'block', border: `10px solid ${CREAM}`, boxShadow: '0 30px 60px rgba(0,0,0,.55)', borderRadius: 6 }} />
        <div style={{ position: 'absolute', left: -30, bottom: -36, background: INK, color: CREAM, fontFamily: MONT, fontWeight: 800, fontSize: 34, padding: '12px 22px', letterSpacing: 1, textTransform: 'uppercase', boxShadow: `6px 6px 0 ${RED}` }}>{label}</div>
        {stamp && f >= stamp.at && (
          <div style={{
            position: 'absolute', top: '38%', left: '50%', fontFamily: BANG, fontSize: 120, color: stamp.color, lineHeight: 1,
            border: `10px solid ${stamp.color}`, padding: '6px 28px', background: 'rgba(239,227,200,.9)', whiteSpace: 'nowrap',
            transform: `translate(-50%,-50%) rotate(-14deg) scale(${interpolate(sp, [0, 1], [2.4, 1])})`, opacity: Math.min(1, sp * 1.5),
          }}>{stamp.text}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** lower-left name / topic tag */
export const Tag: React.FC<{ top: string; main: string; dur: number }> = ({ top, main, dur }) => {
  const p = usePop();
  const out = useOut(dur);
  const w = interpolate(p, [0, 1], [0, 1]);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 0 110px 110px', opacity: out }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', transform: `translateX(${interpolate(p, [0, 1], [-80, 0])}px)`, opacity: w }}>
        <div style={{ display: 'inline-block', background: RED, color: 'white', fontFamily: MONT, fontWeight: 800, fontSize: 30, padding: '8px 18px', letterSpacing: 2, textTransform: 'uppercase' }}>{top}</div>
        <div style={{ background: CREAM, color: INK, fontFamily: BANG, fontSize: 78, padding: '6px 26px 2px', letterSpacing: 2, boxShadow: '0 14px 30px rgba(0,0,0,.35)' }}>{main}</div>
      </div>
    </AbsoluteFill>
  );
};

/** big punchy words that pop in one after another */
export const Pops: React.FC<{ words: { text: string; at: number; color?: string }[]; dur: number; align?: 'top' | 'center' }> = ({ words, dur, align = 'top' }) => {
  const f = useCurrentFrame();
  const out = useOut(dur);
  return (
    <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', alignItems: align === 'top' ? 'flex-start' : 'center', paddingTop: 90, gap: 40, opacity: out }}>
      {words.map((w, i) => <PopWord key={i} {...w} visible={f >= w.at} />)}
    </AbsoluteFill>
  );
};
export const PopWord: React.FC<{ text: string; at: number; color?: string; visible: boolean }> = ({ text, at: a, color = CREAM, visible }) => {
  const p = usePop(a);
  if (!visible) return null;
  return (
    <div style={{
      fontFamily: BANG, fontSize: 150, color, lineHeight: 1, letterSpacing: 3,
      WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 8px 0 ${INK}`,
      transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(${interpolate(p, [0, 1], [-8, -3])}deg)`,
    }}>{text}</div>
  );
};

/** goal vs raised card */
export const Stat: React.FC<{ dur: number; second: number }> = ({ dur, second }) => {
  const f = useCurrentFrame();
  const p = usePop();
  const p2 = usePop(second);
  const out = useOut(dur);
  const raised = Math.round(interpolate(f, [second, second + 20], [0, 450], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const row = (label: string, value: string, color: string, k: number) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 50, transform: `translateX(${interpolate(k, [0, 1], [300, 0])}px)`, opacity: k }}>
      <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: INK, letterSpacing: 3 }}>{label}</span>
      <span style={{ fontFamily: BANG, fontSize: 120, color, lineHeight: 1 }}>{value}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-end', padding: '0 140px', opacity: out }}>
      <div style={{ background: CREAM, padding: '30px 50px', minWidth: 560, boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(2deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: p }}>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 28, color: RED, letterSpacing: 4, marginBottom: 6 }}>BITE THE DUST · KICKSTARTER #1</div>
        {row('GOAL', '$1,200', INK, p)}
        {f >= second && row('RAISED', `~$${raised}`, RED, p2)}
      </div>
    </AbsoluteFill>
  );
};

/** end card: Gems & Journeys art with a slow push and a call to action */
export const EndCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const p = usePop(8);
  const tail = interpolate(f, [dur - 12, dur], [1, 0], { extrapolateLeft: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fade * tail, backgroundColor: 'black' }}>
      <Img src={staticFile('gems-journeys-art.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + f / 900})` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.75) 0%, rgba(0,0,0,.2) 55%, rgba(0,0,0,0) 100%)' }} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 120px' }}>
        <div style={{ transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`, opacity: p }}>
          <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 36, color: RED, letterSpacing: 5, background: CREAM, display: 'inline-block', padding: '6px 16px' }}>COMING TO KICKSTARTER</div>
          <div style={{ fontFamily: BANG, fontSize: 150, color: CREAM, lineHeight: 1, marginTop: 14, textShadow: `8px 8px 0 ${INK}` }}>GEMS & JOURNEYS</div>
          <div style={{ fontFamily: BANG, fontSize: 90, color: CREAM, lineHeight: 1, textShadow: `6px 6px 0 ${INK}` }}>VOLUME 1 · HARDCOVER</div>
          <div style={{ fontFamily: MONT, fontWeight: 600, fontSize: 38, color: CREAM, marginTop: 24 }}>Join the email list to be first in line ↓</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Edit: React.FC = () => {
  const ov = (from: number, to: number, el: (dur: number) => React.ReactNode, key: string) => (
    <Sequence key={key} from={from} durationInFrames={to - from} layout="none">{el(to - from)}</Sequence>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      {TL.segments.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.frames}>
          <Clip s={s} />
        </Sequence>
      ))}

      {/* overlays, timed to the words */}
      {ov(at('A', 1.6), at('A', 6.0), (d) => <Tag top="Simply Complex" main="STEVE" dur={d} />, 'name')}
      {ov(at('A', 8.2), endOf('A'), (d) => <Pops dur={d} words={[{ text: "LET'S TALK", at: 0 }, { text: 'KICKSTARTER', at: 16, color: '#9dbb8a' }]} />, 'title')}
      {ov(at('B', 43.95), endOf('C'), (d) => <Cover src="bite-the-dust.jpg" label="Bite the Dust" dur={d} stamp={{ text: 'NOT FUNDED', at: at('C', 62.9) - at('B', 43.95), color: RED }} />, 'btd')}
      {ov(at('D', 86.5), endOf('D'), (d) => <Stat dur={d} second={at('D', 90.6) - at('D', 86.5)} />, 'stat')}
      {ov(at('E', 152.8), endOf('E'), (d) => <Pops dur={d} words={[{ text: '$10K', at: 0 }, { text: '$20K', at: 12 }, { text: '$30K', at: 23, color: '#9dbb8a' }]} />, 'k')}
      {ov(at('F', 158.4), endOf('F'), (d) => <Tag top="Me" main="NOT EVEN HALF..." dur={d} />, 'half')}
      {ov(at('G', 402.6), at('G', 405.6), (d) => <Tag top="Lesson #1" main="SET THE GOAL LOW" dur={d} />, 'low')}
      {ov(at('G', 407.3), endOf('H') - 60, (d) => <Cover src="through-the-red-moon.png" label="Through the Red Moon" side="left" dur={d} />, 'ttrm')}
      {ov(at('H', 459.9), endOf('H'), (d) => <Pops dur={d} words={[{ text: 'DELIVER.', at: 0, color: '#dcae55' }]} />, 'deliver')}
      {ov(at('I', 473.6), endOf('I'), (d) => <Pops dur={d} words={[{ text: 'GOT IT RIGHT', at: 0, color: '#9dbb8a' }]} />, 'right')}
      {ov(at('J', 567.0), endOf('J'), (d) => <Cover src="gems-journeys-3.png" label="Gems & Journeys · Ch. 3" dur={d} />, 'gj')}
      {ov(at('K', 581.3), endOf('K'), (d) => <Tag top="Next Kickstarter" main="VOLUME 1 · FIRST HARDCOVER" dur={d} />, 'vol')}

      <Sequence from={TL.endFrom} durationInFrames={TL.endFrames}><EndCard dur={TL.endFrames} /></Sequence>
    </AbsoluteFill>
  );
};
