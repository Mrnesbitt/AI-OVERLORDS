// Simple poster-style spot graphics for text cards: flat ink shapes on a cream disc with an offset colour plate.
import React, {useId} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {useLayout} from './ui';

const K = '#2b2118'; // key line
const CREAM = '#fbf3e1';
const RED = '#e2583e', TEAL = '#3e8f8a', YEL = '#f2c14e', BLUE = '#5c6f9b', SKY = '#9fc3d3', PINK = '#ee9a73', TAN = '#cdb48c';
const SW = 6;
const ink = {stroke: K, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export type ArtName =
  | 'stack' | 'tv' | 'flag' | 'mask' | 'note' | 'trail' | 'homework' | 'historian' | 'dominoes' | 'jar'
  | 'nested' | 'newspaper' | 'rope' | 'sleepy' | 'standing' | 'compass' | 'heart' | 'spines';

const Star: React.FC<{x: number; y: number; r: number; fill: string}> = ({x, y, r, fill}) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    p.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
  }
  return <polygon points={p.join(' ')} fill={fill} {...ink} />;
};

const icon = (name: ArtName, f: number): React.ReactNode => {
  const bob = Math.sin(f / 14) * 4;
  switch (name) {
    case 'stack': { // a teetering pile of books, with a question mark on top
      const books = [[110, 290, 180, -2, RED], [125, 254, 160, 4, TEAL], [100, 218, 175, -5, YEL], [130, 182, 150, 7, BLUE], [115, 146, 160, -8, PINK]] as const;
      return (
        <g>
          {books.map(([x, y, w, r, c], i) => (
            <g key={i} transform={`rotate(${r + (i > 2 ? Math.sin(f / 9 + i) * 2 : 0)} ${x + w / 2} ${y + 17})`}>
              <rect x={x} y={y} width={w} height={34} rx={4} fill={c} {...ink} />
              <line x1={x + 18} y1={y + 6} x2={x + 18} y2={y + 28} {...ink} strokeWidth={4} />
            </g>
          ))}
          <text x={262} y={128 + bob} fontSize={96} fontWeight={900} fontFamily="Georgia, serif" fill={RED} stroke={K} strokeWidth={4}>?</text>
        </g>
      );
    }
    case 'tv': // an old TV showing "S10"
      return (
        <g>
          <line x1={170} y1={118} x2={130} y2={62} {...ink} /><line x1={230} y1={118} x2={272} y2={66} {...ink} />
          <rect x={85} y={118} width={230} height={170} rx={22} fill={TEAL} {...ink} />
          <rect x={108} y={140} width={150} height={124} rx={14} fill={CREAM} {...ink} />
          <text x={183} y={222} textAnchor="middle" fontSize={52} fontWeight={900} fontFamily="Georgia, serif" fill={RED}>S10</text>
          <circle cx={287} cy={170} r={11} fill={YEL} {...ink} /><circle cx={287} cy={214} r={11} fill={YEL} {...ink} />
          <line x1={120} y1={288} x2={108} y2={322} {...ink} /><line x1={280} y1={288} x2={292} y2={322} {...ink} />
        </g>
      );
    case 'flag': // a start flag planted in the ground
      return (
        <g>
          <ellipse cx={200} cy={318} rx={120} ry={20} fill={TAN} {...ink} />
          <line x1={150} y1={318} x2={150} y2={86} {...ink} strokeWidth={9} />
          <path d={`M150 92 C 200 ${72 + bob} 230 ${120 - bob} 300 100 L 300 190 C 230 ${210 - bob} 200 ${162 + bob} 150 182 Z`} fill={RED} {...ink} />
          <text x={226} y={157} textAnchor="middle" fontSize={30} fontWeight={900} fontFamily="Georgia, serif" fill={CREAM}>START</text>
          <circle cx={150} cy={84} r={10} fill={YEL} {...ink} />
        </g>
      );
    case 'mask': // a superhero domino mask with a "1" badge
      return (
        <g>
          <path d="M70 200 C 70 140 140 130 200 160 C 260 130 330 140 330 200 C 330 250 270 262 230 236 C 215 226 185 226 170 236 C 130 262 70 250 70 200 Z" fill={RED} {...ink} />
          <path d="M108 196 C 112 172 150 170 170 190 C 160 214 120 222 108 196 Z" fill={CREAM} {...ink} />
          <path d="M292 196 C 288 172 250 170 230 190 C 240 214 280 222 292 196 Z" fill={CREAM} {...ink} />
          <circle cx={300} cy={110 + bob} r={42} fill={YEL} {...ink} />
          <text x={300} y={128 + bob} textAnchor="middle" fontSize={54} fontWeight={900} fontFamily="Georgia, serif" fill={K}>1</text>
        </g>
      );
    case 'note': // an editor's caption box
      return (
        <g transform="rotate(-5 200 200)">
          <rect x={70} y={130} width={260} height={140} fill={YEL} {...ink} />
          <text x={92} y={186} fontSize={34} fontStyle="italic" fontWeight={700} fontFamily="Georgia, serif" fill={K}>*See issue</text>
          <text x={92} y={236} fontSize={34} fontStyle="italic" fontWeight={700} fontFamily="Georgia, serif" fill={K}>#___ —Ed.</text>
        </g>
      );
    case 'trail': { // a breadcrumb trail leading to a star
      const pts = Array.from({length: 9}, (_, i) => {
        const t = i / 8;
        return [112 + t * 150 + Math.sin(t * 6) * 18, 296 - t * 150 + Math.cos(t * 5) * 8];
      });
      const shown = Math.floor(interpolate(f, [6, 40], [0, 9], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
      return (
        <g>
          {pts.slice(0, shown).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={13} ry={9} fill={TAN} {...ink} strokeWidth={4} transform={`rotate(${i * 23} ${x} ${y})`} />)}
          <Star x={282} y={128 + bob} r={46} fill={YEL} />
        </g>
      );
    }
    case 'homework': // homework sheet with a "no" sign over it
      return (
        <g>
          <g transform="rotate(4 200 200)">
            <rect x={120} y={88} width={170} height={225} fill={CREAM} {...ink} />
            {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={142} y1={136 + i * 28} x2={i % 2 ? 248 : 268} y2={136 + i * 28} stroke={SKY} strokeWidth={6} strokeLinecap="round" />)}
            <text x={142} y={122} fontSize={17} fontWeight={800} fontFamily="Georgia, serif" fill={K}>HOMEWORK</text>
          </g>
          <circle cx={205} cy={200} r={128} fill="none" stroke={RED} strokeWidth={22} />
          <line x1={115} y1={110} x2={295} y2={290} stroke={RED} strokeWidth={22} strokeLinecap="round" />
        </g>
      );
    case 'historian': // a simple historian: glasses, white whiskers, tweed jacket, holding a scroll
      return (
        <g>
          <path d="M80 360 C 86 280 130 250 200 250 C 270 250 314 280 320 360 Z" fill="#8a5a3c" {...ink} />
          <path d="M180 252 L 200 300 L 220 252" fill={CREAM} {...ink} strokeWidth={5} />
          <circle cx={200} cy={170} r={70} fill="#c98b5e" {...ink} />
          <path d="M136 150 C 126 120 140 104 156 112 M264 150 C 274 120 260 104 244 112" fill="none" stroke={CREAM} strokeWidth={18} strokeLinecap="round" />
          <circle cx={174} cy={166} r={20} fill={CREAM} fillOpacity={0.6} {...ink} />
          <circle cx={226} cy={166} r={20} fill={CREAM} fillOpacity={0.6} {...ink} />
          <line x1={194} y1={166} x2={206} y2={166} {...ink} />
          <circle cx={174} cy={168} r={4} fill={K} /><circle cx={226} cy={168} r={4} fill={K} />
          <path d="M168 206 C 184 196 216 196 232 206 C 220 214 180 214 168 206 Z" fill={CREAM} {...ink} strokeWidth={4} />
          <g transform={`rotate(${-12 + bob * 0.5} 270 300)`}>
            <rect x={228} y={276} width={110} height={48} fill={CREAM} {...ink} />
            <circle cx={228} cy={300} r={16} fill={TAN} {...ink} /><circle cx={338} cy={300} r={16} fill={TAN} {...ink} />
            <line x1={252} y1={294} x2={316} y2={294} stroke={TAN} strokeWidth={5} strokeLinecap="round" />
            <line x1={252} y1={308} x2={300} y2={308} stroke={TAN} strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      );
    case 'dominoes': { // a row of dominoes tipping over
      const fall = interpolate(f, [6, 46], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return (
        <g>
          <line x1={60} y1={300} x2={340} y2={300} {...ink} />
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 80 + i * 56;
            const a = interpolate(fall * 5 - i, [0, 1], [0, 32], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
            return (
              <g key={i} transform={`rotate(${a} ${x + 34} 300)`}>
                <rect x={x} y={170} width={34} height={130} rx={5} fill={i === 4 ? RED : CREAM} {...ink} />
                <line x1={x + 4} y1={235} x2={x + 30} y2={235} {...ink} strokeWidth={4} />
                <circle cx={x + 17} cy={202} r={5} fill={K} /><circle cx={x + 17} cy={268} r={5} fill={K} />
              </g>
            );
          })}
        </g>
      );
    }
    case 'jar': // an empty jar: a vessel
      return (
        <g>
          <rect x={140} y={86} width={120} height={36} rx={6} fill={TEAL} {...ink} />
          <path d="M150 122 L 150 140 C 110 156 104 180 104 210 L 104 300 C 104 320 118 330 138 330 L 262 330 C 282 330 296 320 296 300 L 296 210 C 296 180 290 156 250 140 L 250 122 Z" fill={SKY} fillOpacity={0.55} {...ink} />
          <path d="M130 200 L 130 290" stroke={CREAM} strokeWidth={12} strokeLinecap="round" />
          <text x={200} y={258} textAnchor="middle" fontSize={34} fontWeight={800} fontFamily="Georgia, serif" fill={K} opacity={0.75}>empty</text>
        </g>
      );
    case 'nested': { // a comic page whose panel holds a comic page, whose panel holds a comic page...
      const page = (x: number, y: number, w: number, h: number, depth: number): React.ReactNode => (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={CREAM} {...ink} strokeWidth={Math.max(2, SW - depth * 1.6)} />
          <rect x={x + w * 0.08} y={y + h * 0.06} width={w * 0.38} height={h * 0.26} fill={[PINK, SKY, YEL][depth % 3]} stroke={K} strokeWidth={Math.max(1.5, 4 - depth)} />
          <rect x={x + w * 0.54} y={y + h * 0.06} width={w * 0.38} height={h * 0.26} fill={[SKY, YEL, PINK][depth % 3]} stroke={K} strokeWidth={Math.max(1.5, 4 - depth)} />
          {depth < 3 ? page(x + w * 0.08, y + h * 0.38, w * 0.84, h * 0.56, depth + 1) : <rect x={x + w * 0.08} y={y + h * 0.38} width={w * 0.84} height={h * 0.56} fill={RED} />}
        </g>
      );
      return <g>{page(108, 68, 184, 264, 0)}</g>;
    }
    case 'newspaper': // a generic newspaper
      return (
        <g transform="rotate(-6 200 200)">
          <rect x={86} y={92} width={228} height={220} fill={CREAM} {...ink} />
          <rect x={104} y={108} width={192} height={34} fill={K} />
          <text x={200} y={134} textAnchor="middle" fontSize={24} fontWeight={900} letterSpacing={3} fontFamily="Georgia, serif" fill={CREAM}>THE NEWS</text>
          <rect x={104} y={156} width={192} height={18} fill={RED} />
          <rect x={104} y={186} width={84} height={70} fill={SKY} stroke={K} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={200} y1={194 + i * 18} x2={292} y2={194 + i * 18} stroke={TAN} strokeWidth={6} strokeLinecap="round" />)}
          {[0, 1].map((i) => <line key={i} x1={104} y1={276 + i * 18} x2={292} y2={276 + i * 18} stroke={TAN} strokeWidth={6} strokeLinecap="round" />)}
        </g>
      );
    case 'rope': // velvet rope and a "members only" sign
      return (
        <g>
          <rect x={120} y={84 + bob * 0.5} width={160} height={58} rx={6} fill={K} />
          <text x={200} y={110 + bob * 0.5} textAnchor="middle" fontSize={18} fontWeight={800} letterSpacing={2} fontFamily="Georgia, serif" fill={YEL}>MEMBERS</text>
          <text x={200} y={132 + bob * 0.5} textAnchor="middle" fontSize={18} fontWeight={800} letterSpacing={2} fontFamily="Georgia, serif" fill={YEL}>ONLY</text>
          {[90, 310].map((x) => (
            <g key={x}>
              <rect x={x - 9} y={190} width={18} height={130} fill={YEL} {...ink} />
              <circle cx={x} cy={186} r={16} fill={YEL} {...ink} />
              <ellipse cx={x} cy={322} rx={36} ry={10} fill={YEL} {...ink} />
            </g>
          ))}
          <path d="M100 200 C 160 286 240 286 300 200" fill="none" stroke={K} strokeWidth={22} strokeLinecap="round" />
          <path d="M100 200 C 160 286 240 286 300 200" fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" />
        </g>
      );
    case 'sleepy': // a film clapperboard nodding off
      return (
        <g>
          <rect x={90} y={170} width={220} height={140} rx={6} fill={K} />
          <rect x={104} y={188} width={192} height={18} fill={CREAM} />
          <line x1={104} y1={238} x2={296} y2={238} stroke={CREAM} strokeWidth={4} /><line x1={104} y1={272} x2={296} y2={272} stroke={CREAM} strokeWidth={4} />
          <g transform={`rotate(${-16 + Math.sin(f / 10) * 6} 92 166)`}>
            <rect x={90} y={134} width={220} height={34} fill={CREAM} {...ink} />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${104 + i * 42} 136 L ${124 + i * 42} 136 L ${110 + i * 42} 166 L ${90 + i * 42} 166 Z`} fill={K} />)}
          </g>
          <text x={262} y={118 + bob} fontSize={40} fontWeight={900} fontFamily="Georgia, serif" fill={BLUE}>Z</text>
          <text x={292} y={86 + bob * 1.4} fontSize={30} fontWeight={900} fontFamily="Georgia, serif" fill={BLUE}>z</text>
          <text x={316} y={62 + bob * 1.8} fontSize={22} fontWeight={900} fontFamily="Georgia, serif" fill={BLUE}>z</text>
        </g>
      );
    case 'standing': // one book standing on its own, in a spotlight
      return (
        <g>
          <path d="M200 40 L 300 320 L 100 320 Z" fill={YEL} opacity={0.45} />
          <ellipse cx={200} cy={322} rx={110} ry={16} fill={TAN} {...ink} />
          <rect x={152} y={124} width={96} height={196} rx={6} fill={RED} {...ink} />
          <line x1={170} y1={124} x2={170} y2={320} {...ink} strokeWidth={4} />
          <rect x={184} y={160} width={50} height={14} fill={CREAM} /><rect x={184} y={184} width={38} height={10} fill={CREAM} />
          <Star x={112} y={150 + bob} r={18} fill={YEL} /><Star x={292} y={120 - bob} r={22} fill={YEL} />
        </g>
      );
    case 'compass':
      return (
        <g>
          <circle cx={200} cy={200} r={120} fill={YEL} {...ink} />
          <circle cx={200} cy={200} r={94} fill={CREAM} {...ink} strokeWidth={4} />
          <text x={200} y={136} textAnchor="middle" fontSize={30} fontWeight={900} fontFamily="Georgia, serif" fill={K}>N</text>
          <g transform={`rotate(${28 + Math.sin(f / 12) * 10} 200 200)`}>
            <path d="M200 120 L 222 200 L 178 200 Z" fill={RED} {...ink} strokeWidth={4} />
            <path d="M200 280 L 222 200 L 178 200 Z" fill={BLUE} {...ink} strokeWidth={4} />
          </g>
          <circle cx={200} cy={200} r={10} fill={K} />
        </g>
      );
    case 'heart': // a heart over a comic burst
      return (
        <g>
          <Star x={200} y={200} r={150} fill={YEL} />
          <g transform={`translate(200 ${206 + bob}) scale(${1 + Math.sin(f / 7) * 0.03}) translate(-200 -206)`}>
            <path d="M200 300 C 120 240 92 200 92 158 C 92 120 120 96 152 96 C 176 96 192 110 200 128 C 208 110 224 96 248 96 C 280 96 308 120 308 158 C 308 200 280 240 200 300 Z" fill={RED} {...ink} />
            <path d="M130 150 C 132 132 144 122 158 120" fill="none" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
          </g>
        </g>
      );
    case 'spines': { // a shelf of differently coloured comic spines
      const cols = [RED, TEAL, YEL, BLUE, PINK, SKY, TAN];
      const hs = [170, 150, 190, 160, 180, 140, 175];
      return (
        <g>
          {cols.map((c, i) => (
            <g key={i}>
              <rect x={76 + i * 36} y={300 - hs[i]} width={32} height={hs[i]} rx={3} fill={c} {...ink} strokeWidth={5} />
              <rect x={82 + i * 36} y={318 - hs[i]} width={20} height={8} fill={K} opacity={0.6} />
            </g>
          ))}
          <rect x={60} y={300} width={280} height={22} fill="#8a5a3c" {...ink} />
        </g>
      );
    }
  }
};

export const PosterArt: React.FC<{name: ArtName; size?: number; plate?: string; delay?: number}> = ({name, size = 460, plate = RED, delay = 6}) => {
  const f = useCurrentFrame();
  const {u} = useLayout();
  const id = 'art' + useId().replace(/:/g, '');
  if (f < delay) return <div style={{width: size * u, height: size * u}} />;
  const k = interpolate(f, [delay, delay + 9], [0.86, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8))});
  const g = f - delay;
  return (
    <div style={{width: size * u, height: size * u, transform: `scale(${k}) rotate(${Math.sin(g / 30) * 1.2}deg)`}}>
      <svg viewBox="0 0 400 400" width="100%" height="100%" style={{overflow: 'visible'}}>
        <defs><clipPath id={id}><circle cx={200} cy={200} r={176} /></clipPath></defs>
        <circle cx={214} cy={212} r={180} fill={plate} />
        <circle cx={200} cy={200} r={180} fill={CREAM} stroke={K} strokeWidth={7} />
        <g clipPath={`url(#${id})`}>{icon(name, g)}</g>
      </svg>
    </div>
  );
};
