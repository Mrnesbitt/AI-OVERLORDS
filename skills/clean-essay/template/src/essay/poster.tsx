// Retro Poster look: silkscreen travel-poster scenery, pop-art shapes, 1950s type and palette.
// Scenery is flat opaque ink with no outlines and no gradients (skies are stepped bands); each ink layer is printed
// slightly off register. People and props keep a key line and get an offset colour plate behind them (pop art).
import React, {useId} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {Kicker, shade, Text, Theme, useLayout} from './ui';
import {DecoSkyline, WaterTower} from './scenery';

export type PaletteName = 'noon' | 'dawn' | 'dusk' | 'harbor' | 'night';
// Six inks by role: light sky, deep sky / bands, far, mid, near (darkest), one bright accent.
export const PALETTES: Record<PaletteName, {sky: string; band: string; far: string; mid: string; near: string; accent: string}> = {
  noon: {sky: '#f3e3bf', band: '#9fc3d3', far: '#cdb48c', mid: '#3e8f8a', near: '#22313d', accent: '#e2583e'},
  dawn: {sky: '#fbe6b4', band: '#eeb066', far: '#e8836b', mid: '#5f7f8c', near: '#2b2a3a', accent: '#d9483a'},
  dusk: {sky: '#f6cd98', band: '#ee9a73', far: '#9a7fa8', mid: '#3e7079', near: '#1e3b3f', accent: '#f2c14e'},
  harbor: {sky: '#e8f0f2', band: '#7fb3c8', far: '#d9c7a3', mid: '#2f6e8e', near: '#173247', accent: '#e8553d'},
  night: {sky: '#f0dfb8', band: '#5c6f9b', far: '#3f4f78', mid: '#2b3658', near: '#151c30', accent: '#f2c14e'},
};

export const rnd = (i: number) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- registration: draw an ink layer slightly off, with a darker overprint sliver ----------
export const Ink: React.FC<{off?: [number, number]; ghost?: string; children: React.ReactNode}> = ({off = [2, 1.5], ghost, children}) => (
  <g>
    {ghost && <g transform={`translate(${off[0] + 2.5} ${off[1] + 2.5})`} style={{mixBlendMode: 'multiply'}} opacity={0.16} className="ink-ghost">{children}</g>}
    <g transform={`translate(${off[0]} ${off[1]})`}>{children}</g>
  </g>
);

// ---------- pop-art dot screen ----------
export const DotPattern: React.FC<{id: string; color: string; size?: number; density?: number}> = ({id, color, size = 22, density = 0.6}) => (
  <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <circle cx={size / 2} cy={size / 2} r={(size / 2) * Math.sqrt(density) * 0.92} fill={color} />
  </pattern>
);

export const Starburst: React.FC<{x: number; y: number; r: number; points?: number; fill: string; spin?: number; inner?: number}> = ({x, y, r, points = 16, fill, spin = 0, inner = 0.72}) => {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 + (spin * Math.PI) / 180;
    const rr = i % 2 ? r * inner : r;
    pts.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} />;
};

// ---------- silkscreen scenery ----------
export const SkyBands: React.FC<{P: (typeof PALETTES)['noon']; top: number; bottom: number; x0: number; x1: number}> = ({P, top, bottom, x0, x1}) => {
  const h = bottom - top;
  const solid = top + h * 0.34;
  const stripes: React.ReactNode[] = [];
  let y = solid;
  for (let i = 0; i < 9; i++) {
    const th = Math.max(3, 26 - i * 3);
    stripes.push(<rect key={i} x={x0} y={y} width={x1 - x0} height={th} fill={P.band} />);
    y += th + 10 + i * 4;
  }
  return (
    <g>
      <rect x={x0} y={top} width={x1 - x0} height={h} fill={P.sky} />
      <rect x={x0} y={top} width={x1 - x0} height={solid - top} fill={P.band} />
      {stripes}
    </g>
  );
};

export const Sun: React.FC<{P: (typeof PALETTES)['noon']; x: number; y: number; r: number; dotsId: string; rays?: boolean; spin: number}> = ({P, x, y, r, dotsId, rays, spin}) => (
  <g>
    {rays && Array.from({length: 18}).map((_, i) => {
      const a0 = ((i * 20 + spin) * Math.PI) / 180, a1 = ((i * 20 + 9 + spin) * Math.PI) / 180, R = r * 9;
      return <polygon key={i} points={`${x},${y} ${x + Math.cos(a0) * R},${y + Math.sin(a0) * R} ${x + Math.cos(a1) * R},${y + Math.sin(a1) * R}`} fill={P.sky} />;
    })}
    <circle cx={x} cy={y} r={r * 1.45} fill={`url(#${dotsId})`} />
    <circle cx={x} cy={y} r={r} fill={P.accent} />
  </g>
);

export const Skyline: React.FC<{color: string; seed: number; base: number; minH: number; maxH: number; x0: number; x1: number; dome?: boolean}> = ({color, seed, base, minH, maxH, x0, x1, dome}) => {
  const parts: React.ReactNode[] = [];
  let x = x0, i = 0;
  while (x < x1) {
    const w = 80 + rnd(seed + i) * 140;
    const h = minH + rnd(seed + i * 3) * (maxH - minH);
    parts.push(<rect key={i} x={x} y={base - h} width={w + 2} height={h + 4} fill={color} />);
    if (rnd(seed + i * 7) > 0.78) parts.push(<rect key={`s${i}`} x={x + w / 2 - 5} y={base - h - 70} width={10} height={72} fill={color} />);
    if (dome && rnd(seed + i * 11) > 0.85) parts.push(<ellipse key={`d${i}`} cx={x + w / 2} cy={base - h} rx={w / 2} ry={w / 2.4} fill={color} />);
    x += w;
    i++;
  }
  return <g>{parts}</g>;
};

export const Hills: React.FC<{color: string; seed: number; base: number; amp: number; x0: number; x1: number}> = ({color, seed, base, amp, x0, x1}) => {
  let d = `M ${x0} ${base + 400} L ${x0} ${base}`;
  for (let x = x0; x <= x1; x += 240) {
    const y = base - amp * (0.4 + rnd(seed + x) * 0.6);
    d += ` Q ${x + 120} ${y - amp * 0.3} ${x + 240} ${base - amp * rnd(seed + x + 1) * 0.5}`;
  }
  return <path d={`${d} L ${x1} ${base + 400} Z`} fill={color} />;
};

// Exterior: sky, sun, far skyline, mid layer, near ground. Each group is drawn by SetScene at its own parallax depth.
export const posterLayers = (set: string, P: (typeof PALETTES)['noon'], ids: {dots: string; floorDots: string}, f: number, W: number, G: number) => {
  const X0 = -1600, X1 = W + 1600;
  const spin = f * 0.15;
  const interior = ['room', 'studio', 'shop', 'factory'].includes(set);
  if (set === 'stage' || set === 'plain') {
    return {
      sky: (
        <g>
          <rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={P.sky} />
          {Array.from({length: 24}).map((_, i) => {
            const a0 = ((i * 15 + spin) * Math.PI) / 180, a1 = ((i * 15 + 7.5 + spin) * Math.PI) / 180, R = 3000, cx = W / 2, cy = G - 280;
            return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`} fill={P.band} opacity={1} />;
          })}
          <circle cx={W / 2} cy={G - 280} r={330} fill={`url(#${ids.dots})`} />
        </g>
      ),
      far: null,
      mid: null,
      near: (
        <g>
          <rect x={X0} y={G} width={X1 - X0} height={800} fill={P.near} />
          <rect x={X0} y={G} width={X1 - X0} height={14} fill={P.mid} />
        </g>
      ),
    };
  }
  if (interior) {
    // A flat wall, a big window onto a poster vista, a halftone shadow band, a floor plane.
    const wall = set === 'factory' ? P.band : P.sky;
    const winW = set === 'shop' ? 760 : 900, winH = 430, winX = W / 2 - winW / 2, winY = 170;
    return {
      sky: <rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={wall} />,
      far: (
        <g>
          <clipPath id={`${ids.dots}-win`}><rect x={winX} y={winY} width={winW} height={winH} /></clipPath>
          <g clipPath={`url(#${ids.dots}-win)`}>
            <SkyBands P={P} top={winY} bottom={winY + winH} x0={winX} x1={winX + winW} />
            <Sun P={P} x={winX + winW * 0.7} y={winY + winH * 0.42} r={56} dotsId={ids.dots} spin={spin} />
            <Skyline color={P.far} seed={3} base={winY + winH + 4} minH={60} maxH={190} x0={winX - 40} x1={winX + winW + 40} />
            <Hills color={P.mid} seed={5} base={winY + winH + 6} amp={60} x0={winX - 40} x1={winX + winW + 40} />
          </g>
          <rect x={winX - 14} y={winY - 14} width={winW + 28} height={winH + 28} fill="none" stroke={P.near} strokeWidth={28} />
          <rect x={winX + winW / 2 - 7} y={winY} width={14} height={winH} fill={P.near} />
          {set === 'shop' && [0, 1].map((r) => (
            <g key={r}>
              {Array.from({length: 26}).map((_, i) => {
                const side = i < 13 ? 0 : 1, k = i % 13;
                const x = side ? winX + winW + 60 + k * 44 : winX - 60 - (k + 1) * 44;
                const h = 120 + rnd(i + r * 30) * 46;
                return <rect key={i} x={x} y={330 + r * 230 - h} width={38} height={h} fill={[P.accent, P.mid, P.far, P.band, P.near][(i + r) % 5]} />;
              })}
              <rect x={winX - 650} y={330 + r * 230} width={winW + 1300} height={18} fill={P.near} />
            </g>
          ))}
        </g>
      ),
      mid: (
        <g>
          <rect x={X0} y={G - 120} width={X1 - X0} height={120} fill={`url(#${ids.floorDots})`} />
        </g>
      ),
      near: (
        <g>
          <rect x={X0} y={G} width={X1 - X0} height={800} fill={set === 'factory' ? P.near : P.mid} />
          <rect x={X0} y={G} width={X1 - X0} height={16} fill={P.near} />
          {set === 'factory' && Array.from({length: 40}).map((_, i) => <rect key={i} x={X0 + i * 120} y={G + 30} width={60} height={14} fill={P.accent} />)}
        </g>
      ),
    };
  }
  // street (and any other outdoor set)
  return {
    sky: (
      <g>
        <SkyBands P={P} top={-1200} bottom={G} x0={X0} x1={X1} />
        <Sun P={P} x={W * 0.62} y={300} r={120} dotsId={ids.dots} rays spin={spin} />
      </g>
    ),
    far: <Skyline color={P.far} seed={11} base={G - 140} minH={120} maxH={360} x0={X0} x1={X1} dome />,
    mid: (
      <g>
        <Hills color={P.mid} seed={21} base={G - 40} amp={120} x0={X0} x1={X1} />
        <Skyline color={P.mid} seed={31} base={G} minH={90} maxH={220} x0={X0} x1={X1} />
      </g>
    ),
    near: (
      <g>
        <rect x={X0} y={G} width={X1 - X0} height={800} fill={P.near} />
        {Array.from({length: 30}).map((_, i) => <rect key={i} x={X0 + i * 260} y={G + 110} width={120} height={10} fill={P.sky} />)}
      </g>
    ),
  };
};

// ---------- paper grain over the whole frame ----------
export const PaperGrain: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const id = useId().replace(/:/g, '');
  const seed = Math.floor(f / 2) % 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.22}}>
        <filter id={`g${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.55 0" />
        </filter>
        <filter id={`m${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={3} />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0 0.3  0 0 0 0.35 0" />
        </filter>
        <rect width={width} height={height} filter={`url(#m${id})`} />
        <rect width={width} height={height} filter={`url(#g${id})`} />
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 62%, rgba(60,40,20,0.16) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------- pop-art caption slip: paper, black frame, an offset plate block behind ----------
export const CaptionSlip: React.FC<{text: string; T: Theme; plate: string; delay?: number}> = ({text, T, plate, delay = 10}) => {
  const f = useCurrentFrame();
  const {u, pad} = useLayout();
  // printed in: the plate lands first, then the slip snaps on (no fades)
  const plateOn = f >= delay, slipOn = f >= delay + 3;
  const k = interpolate(f, [delay + 3, delay + 9], [1.08, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: pad.side, right: pad.side, bottom: pad.bottom * 0.45, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', transform: `rotate(-0.8deg) scale(${k})`, maxWidth: 1350 * u}}>
        {plateOn && <div style={{position: 'absolute', inset: 0, transform: `translate(${12 * u}px, ${10 * u}px)`, background: plate}} />}
        {slipOn && (
          <div style={{position: 'relative', background: T.card, border: `${4.5 * u}px solid #2b2118`, padding: `${16 * u}px ${30 * u}px`}}>
            <Text text={text} T={T} size={38} font={T.sans} weight={600} delay={delay + 4} stagger={0.6} lineHeight={1.28} color="#2b2118" />
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- transitions ----------
// "pull": the next scene is printed across the frame by a squeegee, linear, with a dark ink edge.
const PullPresentation: React.FC<TransitionPresentationComponentProps<{color: string}>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = presentationProgress * 100;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(0 ${100 - p}% 0 0)`}}>{children}</AbsoluteFill>
      {p > 0 && p < 100 && <div style={{position: 'absolute', top: 0, bottom: 0, left: `calc(${p}% - 14px)`, width: 14, background: passedProps.color}} />}
    </AbsoluteFill>
  );
};
export const pull = (color: string): TransitionPresentation<{color: string}> => ({component: PullPresentation, props: {color}});

// "iris": the next scene opens from a circle in the middle of the frame.
const IrisPresentation: React.FC<TransitionPresentationComponentProps<{width: number; height: number; color: string}>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  const r = Math.hypot(passedProps.width, passedProps.height) / 2;
  const rr = presentationProgress * r;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `circle(${rr}px at 50% 50%)`}}>{children}</AbsoluteFill>
      {presentationProgress > 0 && presentationProgress < 1 && (
        <div style={{position: 'absolute', left: '50%', top: '50%', width: rr * 2 + 24, height: rr * 2 + 24, marginLeft: -(rr + 12), marginTop: -(rr + 12), borderRadius: '50%', border: `12px solid ${passedProps.color}`}} />
      )}
    </AbsoluteFill>
  );
};
export const iris = (width: number, height: number, color: string): TransitionPresentation<{width: number; height: number; color: string}> => ({component: IrisPresentation, props: {width, height, color}});

// ---------- poster cards ----------
// A full-bleed travel-poster card for chapters: stepped sky, sun with rays, skyline, the number in a disc,
// the title printed into the sky, and a dark info band at the foot.
export const PosterChapter: React.FC<{title: string; num?: string; T: Theme; palette: PaletteName; channel?: string; kicker?: string; subtitle?: string; footLeft?: string}> = ({title, num, T, palette, channel, kicker, subtitle, footLeft}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {u} = useLayout();
  const P = PALETTES[palette];
  const id = useId().replace(/:/g, '');
  const W = 1920, H = 1080, G = 820;
  const drift = interpolate(f, [0, 150], [0, -40], {extrapolateRight: 'clamp'});
  const disc = interpolate(f, [8, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0}}>
        <defs><DotPattern id={`d${id}`} color={P.accent} size={20} density={0.45} /></defs>
        <Ink off={[0, 0]}><SkyBands P={P} top={0} bottom={G} x0={-100} x1={W + 100} /></Ink>
        <Ink off={[2, 1]}><Sun P={P} x={W * 0.72} y={330} r={130} dotsId={`d${id}`} rays spin={f * 0.12} /></Ink>
        {/* the left sky stays open for the words; art-deco towers rise on the right, under the sun */}
        <g transform={`translate(${drift * 0.4} 0)`}>
          <Ink off={[-1.5, 2]} ghost="1">
            <DecoSkyline color={P.far} lit={shade(P.far, 0.18)} windows={shade(P.far, 0.3)} x0={1180} x1={2100} base={G - 50} scale={0.6} seed={17} />
            <WaterTower x={1290} base={G - 260} color={P.far} s={0.8} />
          </Ink>
        </g>
        <g transform={`translate(${drift} 0)`}><Ink off={[2, -1]} ghost="1"><Hills color={P.mid} seed={9} base={G} amp={110} x0={-200} x1={W + 200} /></Ink></g>
        <rect x={0} y={G} width={W} height={H - G} fill={P.near} />
      </svg>
      <div style={{position: 'absolute', left: 150 * u, top: (num ? 150 : 120) * u, display: 'flex', alignItems: num ? 'center' : 'flex-start', gap: 34 * u}}>
        {num && (
          <div style={{width: 150 * u, height: 150 * u, flex: 'none', borderRadius: '50%', background: P.near, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${disc})`, boxShadow: `${10 * u}px ${8 * u}px 0 ${P.accent}`}}>
            <span style={{fontFamily: T.serif, fontSize: 84 * u, color: P.sky, lineHeight: 1}}>{num}</span>
          </div>
        )}
        <div style={{display: 'flex', flexDirection: 'column', gap: 14 * u}}>
          {kicker && <Kicker text={kicker} T={{...T, accent: P.near}} delay={4} />}
          <Text text={title} T={{...T, text: P.near, plate: P.accent}} size={num ? 104 : 132} delay={12} stagger={3} lineHeight={1} maxWidth={num ? 980 : 1150} />
          {subtitle && <Text text={subtitle} T={{...T, text: P.near}} font={T.sans} weight={600} size={40} delay={30} stagger={1} lineHeight={1.3} maxWidth={1000} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: 150 * u, right: 150 * u, bottom: 0, height: (H - G) * u * 0.72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: T.sans, fontWeight: 600, letterSpacing: 6 * u, fontSize: 26 * u, color: P.sky, textTransform: 'uppercase'}}>
        <span>{footLeft ?? (num ? `Part ${num}` : '')}</span>
        <span style={{width: 520 * u, height: 3 * u, background: P.accent}} />
        <span>{channel ?? ''}</span>
      </div>
    </AbsoluteFill>
  );
};

// Pop-art paper behind the plain cards: a halftone disc and a starburst off to the right, a dark band along the foot.
export const PosterCardBg: React.FC<{T: Theme; palette: PaletteName}> = ({T, palette}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const id = useId().replace(/:/g, '');
  const P = PALETTES[palette];
  const W = 1920, H = 1080;
  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0}}>
        <defs><DotPattern id={`c${id}`} color={P.accent} size={24} density={0.38} /></defs>
        <rect width={W} height={H} fill={T.bg} />
        <Ink off={[2, 1]}><circle cx={1830} cy={880} r={420} fill={`url(#c${id})`} /></Ink>
        <Ink off={[-1, 2]}><circle cx={1760} cy={190} r={170} fill={P.band} /></Ink>
        <Ink off={[1, -1]}><Starburst x={1760} y={190} r={104} points={14} fill={P.accent} spin={f * 0.25} /></Ink>
        <rect x={0} y={H - 46} width={W} height={46} fill={P.near} />
        <rect x={0} y={H - 58} width={W} height={8} fill={P.accent} />
      </svg>
    </AbsoluteFill>
  );
};
