// "A comment is sent through the internet": a phone sends the comment, it flies over the globe, node to node,
// and lands on the channel's screen. Replaces the first chapter card.
import React, {useId} from 'react';
import {AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DotPattern, Ink, PALETTES, SkyBands} from './poster';
import {Kicker, Text, Theme, useLayout} from './ui';

const K = '#2b2118';
const bez = (t: number, a: number, b: number, c: number, d: number) => {
  const m = 1 - t;
  return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
};
const P0 = [330, 300], C1 = [620, -40], C2 = [1240, -40], P3 = [1590, 330];
const at = (t: number) => [bez(t, P0[0], C1[0], C2[0], P3[0]), bez(t, P0[1], C1[1], C2[1], P3[1])];

// lines: the comment text on the phone (about 4 short lines); channel: the name on the receiving screen
export const SendScene: React.FC<{title?: string; kicker?: string; logo?: string; lines?: string[]; channel?: string; T: Theme}> = ({title, kicker, logo, lines, channel, T}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {u} = useLayout();
  const id = useId().replace(/:/g, '');
  const P = PALETTES.harbor;
  const W = 1920, H = 1080;
  const rise = (d: number) => interpolate(f, [d, d + 10], [60, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const press = f >= 14 && f < 20 ? 0.9 : 1;
  const t = interpolate(f, [20, 80], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const flying = f >= 20 && f < 82;
  const arrived = f >= 80;
  const [px, py] = at(t);
  const nodes = [0.18, 0.38, 0.6, 0.8];
  const trail = Array.from({length: 40}, (_, i) => (i + 0.5) / 40).filter((s) => s <= t);
  const badge = interpolate(f, [82, 90], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0}}>
        <defs>
          <DotPattern id={`d${id}`} color={P.accent} size={20} density={0.4} />
          <filter id={`b${id}`}><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <rect width={W} height={H} fill={P.sky} />
        <Ink off={[0, 0]}><SkyBands P={P} top={0} bottom={900} x0={-100} x1={W + 100} /></Ink>
        {/* the globe, rising over the horizon */}
        <g transform={`translate(0 ${rise(0) * 0.6})`}>
          <circle cx={960} cy={1240} r={560} fill={P.mid} stroke={K} strokeWidth={7} />
          {[-360, -200, 0, 200, 360].map((dx) => <ellipse key={dx} cx={960} cy={1240} rx={Math.abs(dx) || 6} ry={560} fill="none" stroke={P.near} strokeWidth={5} opacity={0.5} />)}
          {[820, 920, 1020].map((y) => <line key={y} x1={420} y1={y} x2={1500} y2={y} stroke={P.near} strokeWidth={5} opacity={0.5} />)}
          <path d="M700 760 C 760 720 850 730 880 780 C 900 830 820 860 760 840 C 700 830 660 800 700 760 Z" fill={P.far} />
          <path d="M1060 720 C 1150 700 1240 740 1230 800 C 1210 860 1120 850 1080 820 C 1040 790 1020 740 1060 720 Z" fill={P.far} />
          <circle cx={960} cy={1240} r={560} fill={`url(#d${id})`} opacity={0.25} />
        </g>
        {/* the route over the internet */}
        <path d={`M${P0} C ${C1} ${C2} ${P3}`} fill="none" stroke={K} strokeWidth={4} strokeDasharray="4 18" strokeLinecap="round" opacity={0.35} />
        {trail.map((s, i) => { const [x, y] = at(s); return <circle key={i} cx={x} cy={y} r={6} fill={P.accent} />; })}
        {nodes.map((n, i) => {
          const [x, y] = at(n);
          const lit = t >= n;
          const k = lit ? interpolate(f, [20 + n * 60, 26 + n * 60], [1.5, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
          return <circle key={i} cx={x} cy={y} r={18 * k} fill={lit ? '#f2c14e' : P.sky} stroke={K} strokeWidth={6} />;
        })}
        {/* the phone */}
        <g transform={`translate(0 ${rise(2)})`}>
          <rect x={186} y={300} width={300} height={540} rx={40} fill={K} />
          <rect x={204} y={340} width={264} height={460} rx={18} fill={T.card} />
          <circle cx={238} cy={378} r={18} fill="#9fbcd0" filter={`url(#b${id})`} />
          <rect x={266} y={368} width={110} height={18} rx={6} fill="#6d5b47" filter={`url(#b${id})`} />
          {(lines ?? ['Can you make a', 'video about this?', 'I’ve always', 'wondered…']).slice(0, 5).map((l, i) => (
            <text key={i} x={222} y={440 + i * 36} fontFamily="Jost, Futura, sans-serif" fontSize={26} fontWeight={500} fill={K}>{l}</text>
          ))}
          <g transform={`translate(336 730) scale(${press}) translate(-336 -730)`}>
            <rect x={246} y={700} width={180} height={60} rx={30} fill={P.accent} stroke={K} strokeWidth={5} />
            <text x={336} y={740} textAnchor="middle" fontFamily="Jost, Futura, sans-serif" fontSize={26} fontWeight={700} letterSpacing={2} fill={T.card}>SEND ➤</text>
          </g>
        </g>
        {/* the channel's screen */}
        <g transform={`translate(0 ${rise(4)})`}>
          <rect x={1650} y={610} width={40} height={110} fill={K} />
          <rect x={1580} y={716} width={180} height={22} rx={6} fill={K} />
          <rect x={1460} y={330} width={420} height={290} rx={18} fill={K} />
          <rect x={1478} y={348} width={384} height={254} rx={8} fill={arrived ? '#fff7e6' : T.card} stroke={arrived ? P.accent : 'none'} strokeWidth={8} />
          {logo && <image href={staticFile(logo)} x={1595} y={360} width={150} height={150} />}
          <text x={1670} y={560} textAnchor="middle" fontFamily="Jost, Futura, sans-serif" fontSize={24} fontWeight={700} letterSpacing={2} fill={K}>{(channel ?? '').toUpperCase()}</text>
        </g>
        {/* the comment in flight: a little speech-bubble envelope */}
        {flying && (
          <g transform={`translate(${px} ${py}) rotate(${Math.sin(f / 3) * 6})`}>
            <rect x={-46} y={-34} width={92} height={64} rx={10} fill={T.card} stroke={K} strokeWidth={6} />
            <path d="M-46 -30 L 0 6 L 46 -30" fill="none" stroke={K} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-14 30 L -26 52 L 6 30 Z" fill={T.card} stroke={K} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        {badge > 0 && (
          <g transform={`translate(1840 330) scale(${badge})`}>
            <rect x={-150} y={-36} width={210} height={60} rx={30} fill={P.accent} stroke={K} strokeWidth={5} />
            <text x={-45} y={4} textAnchor="middle" fontFamily="Jost, Futura, sans-serif" fontSize={24} fontWeight={700} fill={T.card}>1 new comment</text>
          </g>
        )}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 80 * u, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * u}}>
        {kicker && <Kicker text={kicker} T={{...T, accent: '#f2c14e'}} delay={2} />}
        {title && <Text text={title} T={{...T, text: P.sky, plate: K}} size={88} delay={4} stagger={2} lineHeight={1} align="center" maxWidth={1300} />}
      </div>
    </AbsoluteFill>
  );
};
