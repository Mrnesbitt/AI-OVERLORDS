// Retro Poster scenery: designed places built from a few big flat shapes, in the silkscreen travel-poster manner.
// Layers (drawn by SetScene at their own depth): sky (farthest), far, mid, near (the floor the cast stands on), and
// front (screen-space foreground framing). World units: 2880 wide, floor line G = 860.
import React from 'react';
import {DotPattern, Hills, PALETTES, rnd, SkyBands, Sun, Starburst} from './poster';
import {shade} from './ui';

type Pal = (typeof PALETTES)['noon'];
export type Layers = {sky: React.ReactNode; far?: React.ReactNode; mid?: React.ReactNode; near: React.ReactNode; front?: (screenW: number, screenH: number, shift: number) => React.ReactNode};

// ---------- shared pieces ----------
// A floor plane in one-point perspective: boards (or tiles) converge on a vanishing point above the floor.
const Floor: React.FC<{P: Pal; G: number; color: string; line: string; vpX: number; kind?: 'boards' | 'check' | 'concrete'; check2?: string}> = ({P, G, color, line, vpX, kind = 'boards', check2}) => {
  const X0 = -1600, X1 = 4480, B = 1700, vpY = G - 900;
  const at = (xg: number, y: number) => vpX + (xg - vpX) * ((y - vpY) / (G - vpY));
  const rows = Array.from({length: 9}, (_, i) => G + (B - G) * Math.pow(i / 8, 1.7));
  const cols = Array.from({length: 46}, (_, i) => X0 + i * 140);
  const els: React.ReactNode[] = [<rect key="bg" x={X0} y={G} width={X1 - X0} height={B - G} fill={color} />];
  if (kind === 'check') {
    for (let r = 0; r < rows.length - 1; r++) {
      for (let c = 0; c < cols.length - 1; c++) {
        if ((r + c) % 2) continue;
        const y0 = rows[r], y1 = rows[r + 1];
        els.push(<polygon key={`${r}-${c}`} points={`${at(cols[c], y0)},${y0} ${at(cols[c + 1], y0)},${y0} ${at(cols[c + 1], y1)},${y1} ${at(cols[c], y1)},${y1}`} fill={check2 ?? line} />);
      }
    }
  } else {
    cols.forEach((xg, i) => els.push(<line key={`c${i}`} x1={xg} y1={G} x2={at(xg, B)} y2={B} stroke={line} strokeWidth={kind === 'concrete' ? 3 : 4} />));
    if (kind === 'boards') rows.slice(1).forEach((y, i) => els.push(<line key={`r${i}`} x1={X0} y1={y} x2={X1} y2={y} stroke={line} strokeWidth={3} />));
  }
  els.push(<rect key="edge" x={X0} y={G - 6} width={X1 - X0} height={12} fill={P.near} />);
  return <g>{els}</g>;
};

// A mini travel poster inside a frame (on a wall, or seen through a window).
const Vista: React.FC<{P: Pal; x: number; y: number; w: number; h: number; id: string; frame?: number}> = ({P, x, y, w, h, id, frame = 14}) => (
  <g>
    <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <SkyBands P={P} top={y} bottom={y + h} x0={x} x1={x + w} />
      <circle cx={x + w * 0.68} cy={y + h * 0.42} r={Math.min(w, h) * 0.13} fill={P.accent} />
      <DecoSkyline color={P.far} x0={x - 20} x1={x + w + 20} base={y + h * 0.86} scale={h / 900} seed={4} />
      <Hills color={P.mid} seed={5} base={y + h + 6} amp={h * 0.13} x0={x - 40} x1={x + w + 40} />
    </g>
    <rect x={x - frame / 2} y={y - frame / 2} width={w + frame} height={h + frame} fill="none" stroke={P.near} strokeWidth={frame} />
  </g>
);

// Art-deco towers: stacked setbacks, a spire, a lit face on one side, window slits.
export const DecoSkyline: React.FC<{color: string; x0: number; x1: number; base: number; scale?: number; seed: number; lit?: string; windows?: string}> = ({color, x0, x1, base, scale = 1, seed, lit, windows}) => {
  const els: React.ReactNode[] = [];
  let x = x0, i = 0;
  while (x < x1) {
    const w = (110 + rnd(seed + i) * 130) * scale;
    const h = (220 + rnd(seed + i * 3) * 380) * scale;
    const tiers = 1 + Math.floor(rnd(seed + i * 5) * 3);
    let tw = w, ty = base - h, tx = x;
    els.push(<rect key={`b${i}`} x={x} y={ty} width={w} height={h + 4} fill={color} />);
    if (lit) els.push(<rect key={`l${i}`} x={x + w * 0.72} y={ty} width={w * 0.28} height={h} fill={lit} />);
    if (windows && w > 60) for (let c = 0; c < 3; c++) els.push(<rect key={`w${i}${c}`} x={x + w * (0.18 + c * 0.2)} y={ty + 24 * scale} width={5 * Math.max(scale, 0.6)} height={h * 0.75} fill={windows} />);
    for (let t = 0; t < tiers; t++) {
      tw *= 0.7; tx = x + (w - tw) / 2; const th = (50 + rnd(seed + i + t) * 70) * scale; ty -= th;
      els.push(<rect key={`t${i}${t}`} x={tx} y={ty} width={tw} height={th + 2} fill={color} />);
      if (lit) els.push(<rect key={`tl${i}${t}`} x={tx + tw * 0.72} y={ty} width={tw * 0.28} height={th} fill={lit} />);
    }
    if (rnd(seed + i * 7) > 0.45) els.push(<polygon key={`s${i}`} points={`${tx + tw / 2 - 6 * scale},${ty} ${tx + tw / 2 + 6 * scale},${ty} ${tx + tw / 2},${ty - 90 * scale}`} fill={color} />);
    x += w + (rnd(seed + i * 9) * 30 - 6) * scale;
    i++;
  }
  return <g>{els}</g>;
};

export const WaterTower: React.FC<{x: number; base: number; color: string; s?: number}> = ({x, base, color, s = 1}) => (
  <g transform={`translate(${x} ${base}) scale(${s})`}>
    {[-40, 40].map((lx) => <rect key={lx} x={lx - 4} y={-120} width={8} height={120} fill={color} />)}
    <rect x={-56} y={-210} width={112} height={92} fill={color} />
    <polygon points="-62,-210 62,-210 0,-262" fill={color} />
  </g>
);

const Lamppost: React.FC<{x: number; G: number; color: string; glow: string; s?: number}> = ({x, G, color, glow, s = 1}) => (
  <g transform={`translate(${x} ${G}) scale(${s})`}>
    <rect x={-9} y={-560} width={18} height={560} fill={color} />
    <rect x={-22} y={-40} width={44} height={40} fill={color} />
    <path d="M -9 -560 Q -9 -600 40 -600 L 60 -600" fill="none" stroke={color} strokeWidth={14} />
    <circle cx={64} cy={-584} r={22} fill={glow} />
    <path d="M 36 -602 L 92 -602 L 82 -582 L 46 -582 Z" fill={color} />
  </g>
);

const Tree: React.FC<{x: number; G: number; P: Pal; dots: string; s?: number}> = ({x, G, P, dots, s = 1}) => (
  <g transform={`translate(${x} ${G}) scale(${s})`}>
    <rect x={-14} y={-260} width={28} height={260} fill={P.near} />
    <circle cx={0} cy={-330} r={130} fill={P.mid} />
    <circle cx={-80} cy={-280} r={90} fill={P.mid} />
    <circle cx={85} cy={-275} r={95} fill={P.mid} />
    <circle cx={40} cy={-300} r={110} fill={`url(#${dots})`} />
  </g>
);

// A shopfront at street scale (the cast is ~430 tall): a 560-tall ground floor with the awning above head height,
// upper floors with window rows, a cornice; one side shaded with pop-art dots.
const Storefront: React.FC<{x: number; w: number; h: number; G: number; color: string; P: Pal; dots: string; seed: number; sign?: string; roof?: 'flat' | 'gable' | 'tank'}> = ({x, w, h, G, color, P, dots, seed, sign, roof = 'flat'}) => {
  const top = G - h;
  const cols = Math.max(2, Math.floor(w / 120));
  const ground = 560;
  const floors = Math.max(1, Math.floor((h - ground - 40) / 150));
  const awnY = G - ground + 40;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={color} />
      {roof === 'gable' && <polygon points={`${x - 10},${top} ${x + w + 10},${top} ${x + w / 2},${top - 130}`} fill={color} />}
      {roof === 'tank' && <WaterTower x={x + w * 0.7} base={top} color={P.near} s={0.8} />}
      <rect x={x - 10} y={top - 4} width={w + 20} height={22} fill={P.near} />
      <rect x={x} y={top} width={w * 0.2} height={h} fill={`url(#${dots})`} />
      {Array.from({length: floors}).map((_, r) => Array.from({length: cols}).map((__, c) => (
        <rect key={`${r}-${c}`} x={x + 30 + c * ((w - 60) / cols) + 10} y={top + 60 + r * 150} width={(w - 60) / cols - 20} height={90} fill={rnd(seed + r * 5 + c) > 0.72 ? P.accent : P.near} />
      )))}
      <rect x={x} y={awnY - 30} width={w} height={14} fill={P.near} />
      <rect x={x + 24} y={awnY + 60} width={w - 48} height={ground - 100} fill={P.near} />
      <rect x={x + 40} y={awnY + 76} width={(w - 80) * 0.62} height={ground - 150} fill={shade(P.sky, -0.04)} />
      <rect x={x + 40 + (w - 80) * 0.66} y={awnY + 76} width={(w - 80) * 0.34} height={ground - 116} fill={shade(color, -0.25)} />
      {Array.from({length: Math.ceil(w / 44)}).map((_, i) => (
        <polygon key={i} points={`${x - 12 + i * 44},${awnY} ${x + 32 + i * 44},${awnY} ${x + 42 + i * 44},${awnY + 56} ${x - 2 + i * 44},${awnY + 56}`} fill={i % 2 ? P.sky : P.accent} />
      ))}
      {sign && (
        <g>
          <rect x={x + w / 2 - 130} y={awnY - 104} width={260} height={64} rx={6} fill={P.sky} />
          <text x={x + w / 2} y={awnY - 58} textAnchor="middle" fontFamily="'Alfa Slab One'" fontSize={40} fill={P.near}>{sign}</text>
        </g>
      )}
    </g>
  );
};

// Mid-century pendant cone lamp hanging from the ceiling.
const Pendant: React.FC<{x: number; y: number; color: string; dots: string; cord: string}> = ({x, y, color, dots, cord}) => (
  <g>
    <rect x={x - 2} y={-600} width={4} height={y + 600} fill={cord} />
    <polygon points={`${x - 70},${y + 90} ${x + 70},${y + 90} ${x + 18},${y} ${x - 18},${y}`} fill={color} />
    <polygon points={`${x - 70},${y + 90} ${x + 70},${y + 90} ${x + 18},${y} ${x - 18},${y}`} fill={`url(#${dots})`} />
  </g>
);

const Sparkle: React.FC<{x: number; y: number; r: number; fill: string}> = ({x, y, r, fill}) => (
  <path d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`} fill={fill} />
);

// Atomic-age wallpaper: a sparse grid of 4-point sparkles and boomerangs, one tone off the wall.
const Wallpaper: React.FC<{color: string; y0: number; y1: number}> = ({color, y0, y1}) => {
  const els: React.ReactNode[] = [];
  for (let r = 0, y = y0 + 60; y < y1; r++, y += 170) {
    for (let c = 0, x = -400 + (r % 2) * 120; x < 3300; c++, x += 240) {
      els.push(c % 3 === 1
        ? <path key={`${r}-${c}`} d={`M ${x - 30} ${y + 8} Q ${x} ${y - 28} ${x + 30} ${y + 8} Q ${x} ${y - 8} ${x - 30} ${y + 8} Z`} fill={color} />
        : <Sparkle key={`${r}-${c}`} x={x} y={y} r={16} fill={color} />);
    }
  }
  return <g>{els}</g>;
};

const PanelPage: React.FC<{x: number; y: number; w: number; h: number; P: Pal; tilt?: number; pin?: boolean}> = ({x, y, w, h, P, tilt = 0, pin = true}) => (
  <g transform={`rotate(${tilt} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x} y={y} width={w} height={h} fill="#fbf3e1" />
    <rect x={x + 10} y={y + 10} width={w - 20} height={h * 0.3} fill={P.band} />
    <rect x={x + 10} y={y + 18 + h * 0.3} width={(w - 30) / 2} height={h * 0.3} fill={P.far} />
    <rect x={x + 20 + (w - 30) / 2} y={y + 18 + h * 0.3} width={(w - 30) / 2} height={h * 0.3} fill={P.mid} />
    <rect x={x + 10} y={y + 26 + h * 0.6} width={w - 20} height={h * 0.32} fill={P.sky} />
    {pin && <circle cx={x + w / 2} cy={y + 6} r={9} fill={P.accent} />}
  </g>
);

// ---------- the sets ----------
export const posterScenery = (set: string, P: Pal, id: string, f: number, W: number, G: number): Layers => {
  const X0 = -1600, X1 = W + 1600;
  const dots = `${id}-dots`, darkDots = `${id}-dk`, softDots = `${id}-sd`;
  const defs = (
    <defs>
      <DotPattern id={dots} color={P.accent} size={22} density={0.42} />
      <DotPattern id={darkDots} color={P.near} size={18} density={0.3} />
      <DotPattern id={softDots} color={shade(P.near, 0)} size={16} density={0.12} />
    </defs>
  );
  const spin = f * 0.12;

  if (set === 'street') {
    return {
      sky: (
        <g>
          {defs}
          <SkyBands P={P} top={-1200} bottom={G} x0={X0} x1={X1} />
          <Sun P={P} x={W * 0.66} y={-160} r={150} dotsId={dots} rays spin={spin} />
          {[[600, -330, 1], [2350, -380, 1.3], [1350, -90, 0.8]].map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx + ((f * 0.25 + i * 300) % 600) - 300} ${cy}) scale(${s})`}>
              <path d="M -170 0 Q -120 -50 -40 -40 Q 0 -90 70 -55 Q 140 -60 170 0 Z" fill={shade(P.sky, 0.55)} />
              <rect x={-150} y={8} width={300} height={8} fill={shade(P.sky, 0.55)} />
            </g>
          ))}
        </g>
      ),
      far: (
        <g>
          {/* the left sky stays open for the title; the towers rise on the right, under the sun */}
          <DecoSkyline color={P.far} lit={shade(P.far, 0.18)} windows={shade(P.far, 0.3)} x0={1250} x1={3400} base={G - 40} scale={1.45} seed={17} />
          <DecoSkyline color={shade(P.far, 0.12)} x0={500} x1={1250} base={G - 40} scale={0.8} seed={29} />
        </g>
      ),
      mid: (
        <g>
          {[
            [-60, 420, 700, 'flat', ''], [360, 360, 640, 'gable', ''], [720, 430, 720, 'flat', 'BOOKS'], [1150, 470, 680, 'flat', 'COMICS'],
            [1620, 380, 760, 'gable', ''], [2000, 440, 660, 'flat', 'NEWS'], [2440, 400, 800, 'tank', ''], [2840, 420, 700, 'gable', ''],
          ].map(([x, w, h, roof, sign], i) => (
            <Storefront key={i} x={x as number} w={w as number} h={h as number} G={G} color={i % 2 ? P.mid : shade(P.mid, -0.18)} P={P} dots={darkDots} seed={i * 13} roof={roof as 'flat'} sign={(sign as string) || undefined} />
          ))}
        </g>
      ),
      near: (
        <g>
          <rect x={X0} y={G} width={X1 - X0} height={86} fill={shade(P.sky, -0.12)} />
          {Array.from({length: 40}).map((_, i) => <rect key={i} x={X0 + i * 160} y={G} width={4} height={86} fill={shade(P.sky, -0.25)} />)}
          <rect x={X0} y={G + 86} width={X1 - X0} height={14} fill={P.near} />
          <rect x={X0} y={G + 100} width={X1 - X0} height={1000} fill={shade(P.near, 0.1)} />
          {Array.from({length: 30}).map((_, i) => <rect key={`d${i}`} x={X0 + i * 260} y={G + 150} width={130} height={10} fill={P.sky} />)}
          <Lamppost x={700} G={G + 60} color={P.near} glow={P.accent} />
          <Lamppost x={2240} G={G + 60} color={P.near} glow={P.accent} />
          <Tree x={250} G={G + 50} P={P} dots={darkDots} />
          <Tree x={2640} G={G + 50} P={P} dots={darkDots} s={1.1} />
        </g>
      ),
    };
  }

  if (set === 'shop') {
    const covers: React.ReactNode[] = [];
    [210, 430, 650].forEach((y, r) => {
      for (let c = 0, x = 120; x < 2760; c++, x += 118) {
        if (x > 1250 && x < 1620 && r === 0) continue; // room for the sign
        const col = [P.accent, P.mid, P.far, P.band, P.near, shade(P.mid, -0.2)][(c * 7 + r * 3) % 6];
        covers.push(
          <g key={`${r}-${c}`}>
            <rect x={x} y={y - 150} width={96} height={140} fill={col} />
            <rect x={x + 8} y={y - 142} width={80} height={22} fill="#fbf3e1" />
            {(c + r) % 3 === 0 ? <circle cx={x + 48} cy={y - 66} r={26} fill="#fbf3e1" /> : (c + r) % 3 === 1 ? <Starburst x={x + 48} y={y - 66} r={30} points={9} fill="#fbf3e1" /> : <rect x={x + 18} y={y - 96} width={60} height={60} fill={`url(#${softDots})`} />}
          </g>,
        );
      }
      covers.push(<rect key={`ledge${r}`} x={80} y={y - 6} width={2720} height={20} fill={P.near} />);
    });
    return {
      sky: <g>{defs}<rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={P.sky} /><Wallpaper color={shade(P.sky, -0.07)} y0={-300} y1={G} /></g>,
      far: (
        <g>
          {covers}
          <Starburst x={1440} y={95} r={150} points={18} fill={P.accent} spin={f * 0.2} />
          <rect x={1270} y={50} width={340} height={96} rx={10} fill={P.near} />
          <text x={1440} y={120} textAnchor="middle" fontFamily="'Alfa Slab One'" fontSize={66} fill={P.sky}>COMICS</text>
        </g>
      ),
      near: <Floor P={P} G={G} color={P.sky} line={P.near} check2={shade(P.far, -0.05)} vpX={1440} kind="check" />,
    };
  }

  if (set === 'studio') {
    return {
      sky: (
        <g>
          {defs}
          <rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={P.sky} />
          <Wallpaper color={shade(P.sky, -0.06)} y0={-300} y1={G - 280} />
          <rect x={X0} y={G - 280} width={X1 - X0} height={280} fill={P.band} />
          {Array.from({length: 60}).map((_, i) => <rect key={i} x={X0 + i * 100} y={G - 280} width={5} height={280} fill={shade(P.band, -0.12)} />)}
          <rect x={X0} y={G - 292} width={X1 - X0} height={16} fill={P.near} />
        </g>
      ),
      far: (
        <g>
          <Vista P={P} x={340} y={150} w={620} h={420} id={`${id}-win`} frame={26} />
          <rect x={340 + 300} y={150} width={18} height={420} fill={P.near} />
          <rect x={310} y={575} width={680} height={22} fill={P.near} />
          <PanelPage x={1650} y={200} w={150} h={200} P={P} tilt={-3} />
          <PanelPage x={1850} y={230} w={150} h={200} P={P} tilt={2} />
          <PanelPage x={2050} y={195} w={150} h={200} P={P} tilt={-1} />
          <rect x={2300} y={330} width={320} height={18} fill={P.near} />
          {Array.from({length: 9}).map((_, i) => <rect key={i} x={2310 + i * 34} y={330 - (70 + rnd(i) * 40)} width={28} height={70 + rnd(i) * 40} fill={[P.accent, P.mid, P.far, P.near][i % 4]} />)}
          <Pendant x={1250} y={60} color={P.accent} dots={darkDots} cord={P.near} />
        </g>
      ),
      near: <Floor P={P} G={G} color={P.far} line={shade(P.far, -0.18)} vpX={1440} />,
      front: (sw, sh, shift) => (
        <g transform={`translate(${-shift * 0.3 + sw * 0.03} ${sh}) scale(${sh / 1000})`}>
          <path d="M -60 -170 L 60 -170 L 45 0 L -45 0 Z" fill={P.accent} />
          {[-38, -12, 14, 38].map((a, i) => <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 120} cy={-300 - Math.cos((a * Math.PI) / 180) * 40} rx={34} ry={120} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 120} -300)`} fill={P.near} />)}
        </g>
      ),
    };
  }

  if (set === 'room') {
    return {
      sky: (
        <g>
          {defs}
          <rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={P.sky} />
          <Wallpaper color={shade(P.sky, -0.07)} y0={-300} y1={G - 250} />
          <rect x={X0} y={G - 250} width={X1 - X0} height={250} fill={P.band} />
          {Array.from({length: 60}).map((_, i) => <rect key={i} x={X0 + i * 100} y={G - 250} width={5} height={250} fill={shade(P.band, -0.12)} />)}
          <rect x={X0} y={G - 262} width={X1 - X0} height={16} fill={P.near} />
        </g>
      ),
      far: (
        <g>
          <Vista P={P} x={420} y={170} w={440} h={380} id={`${id}-win`} frame={24} />
          <g transform="translate(1120 300)">
            {Array.from({length: 12}).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * 60} y1={Math.sin(a) * 60} x2={Math.cos(a) * 125} y2={Math.sin(a) * 125} stroke={P.near} strokeWidth={9} strokeLinecap="round" />;
            })}
            <circle r={54} fill={P.accent} />
            <circle r={8} fill={P.near} />
            <line x1={0} y1={0} x2={0} y2={-38} stroke={P.near} strokeWidth={6} strokeLinecap="round" />
            <line x1={0} y1={0} x2={26} y2={10} stroke={P.near} strokeWidth={6} strokeLinecap="round" />
          </g>
          <Vista P={PALETTES.dusk} x={2120} y={170} w={300} h={360} id={`${id}-poster`} frame={18} />
          <g transform={`translate(2020 ${G})`}>
            <rect x={0} y={-230} width={520} height={160} rx={10} fill={P.mid} />
            <rect x={0} y={-230} width={520} height={160} rx={10} fill={`url(#${darkDots})`} />
            <rect x={256} y={-220} width={8} height={140} fill={P.near} />
            {[20, 480].map((lx) => <polygon key={lx} points={`${lx},-70 ${lx + 22},-70 ${lx + 14},0 ${lx + 6},0`} fill={P.near} />)}
            <rect x={400} y={-320} width={14} height={90} fill={P.near} />
            <polygon points="350,-320 464,-320 440,-390 374,-390" fill={P.accent} />
            <path d="M 90 -230 L 90 -300 Q 120 -340 150 -300 L 150 -230 Z" fill={P.accent} />
          </g>
          <Pendant x={1480} y={20} color={P.accent} dots={darkDots} cord={P.near} />
        </g>
      ),
      near: (
        <g>
          <Floor P={P} G={G} color={P.far} line={shade(P.far, -0.18)} vpX={1440} />
          <ellipse cx={1440} cy={G + 110} rx={520} ry={70} fill={P.band} />
          <ellipse cx={1440} cy={G + 110} rx={520} ry={70} fill={`url(#${darkDots})`} />
        </g>
      ),
    };
  }

  if (set === 'factory') {
    return {
      sky: (
        <g>
          {defs}
          <rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={P.band} />
          {[120, 820, 1520, 2220].map((x, i) => (
            <g key={i}>
              <Vista P={P} x={x} y={90} w={560} h={360} id={`${id}-w${i}`} frame={22} />
              {[1, 2, 3].map((k) => <rect key={k} x={x + k * 140 - 5} y={90} width={10} height={360} fill={P.near} />)}
              <rect x={x} y={265} width={560} height={10} fill={P.near} />
            </g>
          ))}
        </g>
      ),
      far: (
        <g>
          <rect x={X0} y={520} width={X1 - X0} height={30} fill={P.near} />
          <rect x={X0} y={570} width={X1 - X0} height={20} fill={shade(P.near, 0.2)} />
          {Array.from({length: 14}).map((_, i) => <rect key={i} x={X0 + 300 + i * 420} y={520} width={34} height={G - 520} fill={P.near} />)}
        </g>
      ),
      near: (
        <g>
          <Floor P={P} G={G} color={shade(P.far, -0.1)} line={shade(P.far, -0.25)} vpX={1440} kind="concrete" />
          {Array.from({length: 24}).map((_, i) => <polygon key={i} points={`${X0 + i * 260},${G + 40} ${X0 + i * 260 + 120},${G + 40} ${X0 + i * 260 + 90},${G + 62} ${X0 + i * 260 - 30},${G + 62}`} fill={P.accent} />)}
        </g>
      ),
    };
  }

  // stage and plain: a sunburst behind a spotlight disc, a stage floor in perspective
  return {
    sky: (
      <g>
        {defs}
        <rect x={X0} y={-1200} width={X1 - X0} height={3000} fill={P.sky} />
        {Array.from({length: 24}).map((_, i) => {
          const a0 = ((i * 15 + spin) * Math.PI) / 180, a1 = ((i * 15 + 7.5 + spin) * Math.PI) / 180, R = 3200, cx = W / 2, cy = G - 300;
          return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`} fill={P.band} />;
        })}
        <circle cx={W / 2} cy={G - 300} r={360} fill={`url(#${dots})`} />
      </g>
    ),
    near: <Floor P={P} G={G} color={P.mid} line={shade(P.mid, -0.2)} vpX={W / 2} />,
  };
};
