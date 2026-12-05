// Simple poster-style spot graphics that pop in on the wall (upper left) to match a point.
// Flat ink drawings on a cream disc with an offset colour plate, plus a short label tab.
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { BANG, MONT } from './Edit';

const K = '#231c16';
const CREAM = '#efe3c8';
const RED = '#b8483c', SAGE = '#8fae7f', MUST = '#d6a64c', SLATE = '#5d6f86', SKY = '#a9c3cc', TAN = '#c8b08a', PINK = '#d98c72';
const ink = { stroke: K, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const T = (x: number, y: number, s: string, size = 30, fill = K, anchor: 'middle' | 'start' = 'middle') => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontFamily={BANG} letterSpacing={1} fill={fill}>{s}</text>
);
const Star: React.FC<{ x: number; y: number; r: number; fill: string }> = ({ x, y, r, fill }) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; p.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`); }
  return <polygon points={p.join(' ')} fill={fill} {...ink} />;
};
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

export type SpotName =
  | 'compass' | 'target' | 'megaphone' | 'scribble' | 'heart' | 'people' | 'calendar' | 'trail' | 'phone' | 'pencil'
  | 'spines' | 'box' | 'book' | 'dominoes' | 'checklist' | 'volume' | 'standing' | 'three' | 'bulb';

const icon = (name: SpotName, f: number): React.ReactNode => {
  const bob = Math.sin(f / 14) * 4;
  switch (name) {
    case 'compass':
      return (<g>
        <circle cx={200} cy={200} r={120} fill={MUST} {...ink} /><circle cx={200} cy={200} r={94} fill={CREAM} {...ink} strokeWidth={4} />
        {T(200, 140, 'N', 34)}
        <g transform={`rotate(${interpolate(f, [0, 30], [-120, 28], { ...clamp, easing: Easing.out(Easing.back(1.4)) }) + Math.sin(f / 12) * 6} 200 200)`}>
          <path d="M200 120 L 222 200 L 178 200 Z" fill={RED} {...ink} strokeWidth={4} /><path d="M200 280 L 222 200 L 178 200 Z" fill={SLATE} {...ink} strokeWidth={4} />
        </g><circle cx={200} cy={200} r={10} fill={K} />
      </g>);
    case 'target': { // goal set too high: the target sits way up, the arrow falls short
      const fly = interpolate(f, [6, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
      return (<g>
        <g transform={`translate(0 ${bob * 0.5})`}>
          <circle cx={250} cy={110} r={62} fill={CREAM} {...ink} /><circle cx={250} cy={110} r={40} fill={RED} {...ink} /><circle cx={250} cy={110} r={16} fill={CREAM} {...ink} />
        </g>
        <g transform={`translate(${-60 + fly * 80} ${40 - fly * 30}) rotate(${-30 + fly * 40} 160 290)`}>
          <line x1={100} y1={300} x2={200} y2={270} {...ink} strokeWidth={8} /><path d="M200 270 L 184 260 L 190 284 Z" fill={K} {...ink} />
        </g>
        <path d="M70 330 L 330 330" {...ink} />
      </g>);
    }
    case 'megaphone':
      return (<g transform={`rotate(-10 200 200) translate(0 ${bob * 0.4})`}>
        <path d="M110 170 L 260 100 L 260 300 L 110 230 Z" fill={RED} {...ink} />
        <rect x={80} y={164} width={36} height={72} rx={8} fill={MUST} {...ink} />
        <path d="M130 232 L 150 300 L 180 296 L 168 244" fill={SLATE} {...ink} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${290 + i * 24} ${150 - i * 10} C ${305 + i * 26} 180 ${305 + i * 26} 220 ${290 + i * 24} ${250 + i * 10}`} fill="none" {...ink} opacity={0.5 + 0.5 * Math.sin(f / 5 - i)} />)}
      </g>);
    case 'scribble': { // all over the place: a tangled line being drawn
      const len = interpolate(f, [4, 40], [0, 1], clamp);
      return (<g>
        <path d="M90 250 C 120 80 220 330 240 160 C 255 40 340 160 280 250 C 220 330 130 120 190 120 C 260 120 140 300 110 200 C 90 140 300 90 320 280"
          fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - len)} />
        <text x={300} y={120 + bob} fontSize={70} fontFamily={BANG} fill={SLATE} stroke={K} strokeWidth={3}>?</text>
      </g>);
    }
    case 'heart':
      return (<g>
        <Star x={200} y={200} r={150} fill={MUST} />
        <g transform={`translate(200 ${206 + bob}) scale(${1 + Math.sin(f / 7) * 0.04}) translate(-200 -206)`}>
          <path d="M200 300 C 120 240 92 200 92 158 C 92 120 120 96 152 96 C 176 96 192 110 200 128 C 208 110 224 96 248 96 C 280 96 308 120 308 158 C 308 200 280 240 200 300 Z" fill={RED} {...ink} />
          <path d="M130 150 C 132 132 144 122 158 120" fill="none" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
        </g>
      </g>);
    case 'people': { // many followers, only one buys
      const ppl = [[110, 230], [170, 210], [230, 230], [290, 210], [140, 290], [260, 290]];
      const lit = interpolate(f, [10, 20], [0, 1], clamp);
      return (<g>
        {ppl.map(([x, y], i) => (<g key={i} opacity={i === 2 ? 1 : 0.9}>
          <circle cx={x} cy={y - 46} r={20} fill={i === 2 ? (lit > 0.5 ? MUST : TAN) : TAN} {...ink} strokeWidth={4} />
          <path d={`M${x - 30} ${y + 20} C ${x - 30} ${y - 18} ${x + 30} ${y - 18} ${x + 30} ${y + 20} Z`} fill={i === 2 ? (lit > 0.5 ? MUST : SKY) : SKY} {...ink} strokeWidth={4} />
        </g>))}
        <g opacity={lit} transform={`translate(0 ${bob * 0.6})`}><rect x={196} y={92} width={68} height={50} rx={6} fill={RED} {...ink} strokeWidth={4} />{T(230, 128, '$', 36, CREAM)}</g>
      </g>);
    }
    case 'calendar': {
      const n = Math.round(interpolate(f, [4, 34], [1, 365], clamp));
      return (<g transform={`rotate(-4 200 200)`}>
        <rect x={90} y={100} width={220} height={210} rx={14} fill={CREAM} {...ink} />
        <rect x={90} y={100} width={220} height={56} rx={14} fill={RED} {...ink} />
        <line x1={140} y1={80} x2={140} y2={120} {...ink} strokeWidth={10} /><line x1={260} y1={80} x2={260} y2={120} {...ink} strokeWidth={10} />
        {T(200, 145, 'DAY', 34, CREAM)}{T(200, 262, String(n), 96)}
      </g>);
    }
    case 'trail': {
      const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [100 + t * 160 + Math.sin(t * 6) * 18, 300 - t * 160 + Math.cos(t * 5) * 8]; });
      const shown = Math.floor(interpolate(f, [4, 36], [0, 9], clamp));
      return (<g>
        {pts.slice(0, shown).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={13} ry={9} fill={TAN} {...ink} strokeWidth={4} transform={`rotate(${i * 23} ${x} ${y})`} />)}
        <Star x={290} y={122 + bob} r={46} fill={MUST} />
      </g>);
    }
    case 'phone': // just pictures on a phone
      return (<g transform={`rotate(${-6 + Math.sin(f / 16) * 2} 200 200)`}>
        <rect x={130} y={70} width={140} height={260} rx={22} fill={K} />
        <rect x={142} y={96} width={116} height={206} rx={6} fill={CREAM} />
        {[[148, 104], [204, 104], [148, 170], [204, 170], [148, 236], [204, 236]].map(([x, y], i) => <rect key={i} x={x} y={y} width={48} height={58} fill={[SKY, PINK, MUST, SAGE, TAN, SKY][i]} stroke={K} strokeWidth={3} />)}
        <text x={300} y={130 + bob} fontSize={70} fontFamily={BANG} fill={RED} stroke={K} strokeWidth={3}>?</text>
      </g>);
    case 'pencil': {
      const len = interpolate(f, [4, 30], [0, 1], clamp);
      return (<g>
        <path d="M80 300 C 130 240 170 320 220 250 C 250 210 280 250 310 220" fill="none" stroke={SLATE} strokeWidth={8} strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - len)} />
        <g transform={`translate(${-60 + len * 60} ${len * -10}) rotate(-40 230 180)`}>
          <rect x={150} y={160} width={170} height={40} fill={MUST} {...ink} />
          <rect x={300} y={160} width={30} height={40} fill={PINK} {...ink} /><rect x={290} y={160} width={14} height={40} fill={TAN} {...ink} strokeWidth={4} />
          <path d="M150 160 L 110 180 L 150 200 Z" fill={TAN} {...ink} /><path d="M124 173 L 110 180 L 124 187 Z" fill={K} />
        </g>
      </g>);
    }
    case 'spines': {
      const cols = [RED, SAGE, MUST, SLATE, PINK, SKY, TAN]; const hs = [170, 150, 190, 160, 180, 140, 175];
      return (<g>
        {cols.map((c, i) => <g key={i}><rect x={76 + i * 36} y={300 - hs[i]} width={32} height={hs[i]} rx={3} fill={c} {...ink} strokeWidth={5} /><rect x={82 + i * 36} y={318 - hs[i]} width={20} height={8} fill={K} opacity={0.6} /></g>)}
        <rect x={60} y={300} width={280} height={22} fill="#8a5a3c" {...ink} />
      </g>);
    }
    case 'box': { // a shipping box with motion lines
      const x = interpolate(f, [4, 22], [-120, 0], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
      return (<g transform={`translate(${x} 0)`}>
        {[0, 1, 2].map((i) => <line key={i} x1={40} y1={170 + i * 40} x2={100 - i * 12} y2={170 + i * 40} {...ink} opacity={0.6} />)}
        <path d="M120 150 L 220 110 L 320 150 L 220 190 Z" fill={TAN} {...ink} />
        <path d="M120 150 L 120 270 L 220 310 L 220 190 Z" fill={MUST} {...ink} /><path d="M320 150 L 320 270 L 220 310 L 220 190 Z" fill={TAN} {...ink} />
        <path d="M170 130 L 270 170 L 270 210" fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" />
      </g>);
    }
    case 'book': // an open book with a reader's glow
      return (<g transform={`translate(0 ${bob * 0.5})`}>
        <path d="M200 140 C 160 110 110 110 70 124 L 70 300 C 110 286 160 286 200 314 Z" fill={CREAM} {...ink} />
        <path d="M200 140 C 240 110 290 110 330 124 L 330 300 C 290 286 240 286 200 314 Z" fill={CREAM} {...ink} />
        <rect x={92} y={150} width={84} height={56} fill={SKY} stroke={K} strokeWidth={3} /><rect x={224} y={150} width={84} height={56} fill={PINK} stroke={K} strokeWidth={3} />
        <rect x={92} y={216} width={84} height={56} fill={MUST} stroke={K} strokeWidth={3} /><rect x={224} y={216} width={84} height={56} fill={SAGE} stroke={K} strokeWidth={3} />
        <line x1={200} y1={140} x2={200} y2={314} {...ink} />
        <Star x={318} y={86} r={22} fill={MUST} /><Star x={92} y={80} r={16} fill={MUST} />
      </g>);
    case 'dominoes': {
      const fall = interpolate(f, [6, 40], [0, 1], clamp);
      return (<g>
        <line x1={60} y1={300} x2={340} y2={300} {...ink} />
        {[0, 1, 2, 3, 4].map((i) => { const x = 80 + i * 56; const a = interpolate(fall * 5 - i, [0, 1], [0, 32], { ...clamp, easing: Easing.in(Easing.quad) });
          return (<g key={i} transform={`rotate(${a} ${x + 34} 300)`}><rect x={x} y={170} width={34} height={130} rx={5} fill={i === 4 ? RED : CREAM} {...ink} />
            <line x1={x + 4} y1={235} x2={x + 30} y2={235} {...ink} strokeWidth={4} /><circle cx={x + 17} cy={202} r={5} fill={K} /><circle cx={x + 17} cy={268} r={5} fill={K} /></g>); })}
        <text x={300} y={130 + bob} fontSize={64} fontFamily={BANG} fill={SLATE} stroke={K} strokeWidth={3}>?</text>
      </g>);
    }
    case 'checklist': {
      const n = Math.floor(interpolate(f, [6, 36], [0, 4], clamp));
      return (<g transform="rotate(3 200 200)">
        <rect x={110} y={80} width={190} height={250} rx={8} fill={CREAM} {...ink} /><rect x={160} y={66} width={90} height={30} rx={8} fill={SLATE} {...ink} />
        {[0, 1, 2, 3].map((i) => (<g key={i}>
          <rect x={132} y={120 + i * 50} width={30} height={30} fill={CREAM} {...ink} strokeWidth={4} />
          <line x1={176} y1={135 + i * 50} x2={276} y2={135 + i * 50} stroke={TAN} strokeWidth={7} strokeLinecap="round" />
          {i < n && <path d={`M136 ${134 + i * 50} L 146 ${146 + i * 50} L 168 ${116 + i * 50}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
        </g>))}
      </g>);
    }
    case 'volume': { // thin issues slide together into one thick book
      const k = interpolate(f, [8, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      return (<g>
        {[0, 1, 2].map((i) => <rect key={i} x={70 + i * 50 + k * (60 - i * 0)} y={130} width={36} height={150} fill={[SKY, PINK, SAGE][i]} {...ink} opacity={1 - k} transform={`rotate(${(i - 1) * 8 * (1 - k)} ${88 + i * 50} 205)`} />)}
        <g opacity={k} transform={`translate(${(1 - k) * -30} 0)`}>
          <rect x={150} y={110} width={150} height={190} rx={6} fill={RED} {...ink} /><rect x={150} y={110} width={34} height={190} fill={K} opacity={0.35} />
          {T(242, 196, 'VOL', 34, CREAM)}{T(242, 246, '1', 56, CREAM)}
        </g>
      </g>);
    }
    case 'standing':
      return (<g>
        <path d="M200 40 L 300 320 L 100 320 Z" fill={MUST} opacity={0.4} />
        <ellipse cx={200} cy={322} rx={110} ry={16} fill={TAN} {...ink} />
        <rect x={152} y={124} width={96} height={196} rx={6} fill={RED} {...ink} /><line x1={170} y1={124} x2={170} y2={320} {...ink} strokeWidth={4} />
        <rect x={184} y={160} width={50} height={14} fill={CREAM} /><rect x={184} y={184} width={38} height={10} fill={CREAM} />
        <Star x={112} y={150 + bob} r={18} fill={MUST} /><Star x={292} y={120 - bob} r={22} fill={MUST} />
      </g>);
    case 'three': { // three books = one
      const k = interpolate(f, [10, 24], [0, 1], clamp);
      return (<g>
        {[0, 1, 2].map((i) => <rect key={i} x={70 + i * 46} y={150} width={38} height={120} rx={4} fill={[SKY, PINK, SAGE][i]} {...ink} strokeWidth={5} />)}
        {T(230, 228, '=', 64)}
        <g opacity={k} transform={`scale(${0.8 + 0.2 * k}) translate(${(1 - k) * 60} ${(1 - k) * 40})`}><rect x={262} y={130} width={72} height={160} rx={6} fill={RED} {...ink} />{T(298, 222, '1', 54, CREAM)}</g>
      </g>);
    }
    case 'bulb':
      return (<g transform={`translate(0 ${bob * 0.5})`}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (-150 + i * 20) * Math.PI / 180; return <line key={i} x1={200 + Math.cos(a) * 118} y1={170 + Math.sin(a) * 118} x2={200 + Math.cos(a) * 150} y2={170 + Math.sin(a) * 150} {...ink} opacity={0.5 + 0.5 * Math.sin(f / 4 + i)} />; })}
        <path d="M200 80 C 140 80 110 126 110 168 C 110 210 150 228 156 262 L 244 262 C 250 228 290 210 290 168 C 290 126 260 80 200 80 Z" fill={MUST} {...ink} />
        <rect x={156} y={262} width={88} height={22} fill={TAN} {...ink} /><rect x={164} y={284} width={72} height={20} fill={TAN} {...ink} /><path d="M182 304 L 218 304 L 210 322 L 190 322 Z" fill={K} />
        <path d="M150 150 C 156 124 172 110 190 106" fill="none" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
      </g>);
  }
};

/** a spot graphic in the upper left with a label tab, popping in and out */
export const Spot: React.FC<{ name: SpotName; label?: string; dur: number; plate?: string; side?: 'left' | 'right' }> = ({ name, label, dur, plate = RED, side = 'left' }) => {
  const f = useCurrentFrame();
  const inK = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const outK = interpolate(f, [dur - 8, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const k = Math.min(inK, outK);
  const size = 300;
  return (
    <div style={{ position: 'absolute', top: 80, [side]: 90, width: size, display: 'flex', flexDirection: 'column', alignItems: 'center',
      transform: `scale(${0.4 + 0.6 * k}) rotate(${(1 - k) * -12 + Math.sin(f / 30) * 1.2}deg)`, opacity: Math.min(1, k * 1.4), transformOrigin: '50% 40%' }}>
      <svg viewBox="0 0 400 400" width={size} height={size} style={{ overflow: 'visible', filter: 'drop-shadow(0 14px 22px rgba(0,0,0,.35))' }}>
        <defs><clipPath id={`spot-${name}`}><circle cx={200} cy={200} r={176} /></clipPath></defs>
        <circle cx={214} cy={212} r={180} fill={plate} />
        <circle cx={200} cy={200} r={180} fill={CREAM} stroke={K} strokeWidth={7} />
        <g clipPath={`url(#spot-${name})`}>{icon(name, f)}</g>
      </svg>
      {label && (
        <div style={{ marginTop: -10, background: K, color: CREAM, fontFamily: MONT, fontWeight: 800, fontSize: 26, letterSpacing: 2, padding: '8px 16px',
          textTransform: 'uppercase', whiteSpace: 'nowrap', boxShadow: `5px 5px 0 ${plate}`, transform: 'rotate(-2deg)' }}>{label}</div>
      )}
    </div>
  );
};
