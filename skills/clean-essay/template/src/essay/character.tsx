// Simple cartoon characters: outlined limbs, a shaped body, an expressive face.
// Origin is between the feet; the figure is about 430 world units tall at scale 1.
import React, {useId} from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {SANS, Theme} from './ui';

const INK = '#2a2723';

export const SKIN = {
  deep: '#5a3622',
  dark: '#6e4229',
  brown: '#8a5534',
  medium: '#a46a42',
  caramel: '#bd8456',
  tan: '#d6a275',
  light: '#ecc6a0',
} as const;
export type SkinTone = keyof typeof SKIN;

export type Hair = 'none' | 'bald' | 'short' | 'fade' | 'afro' | 'puffs' | 'locs' | 'braids' | 'curly' | 'long' | 'bob' | 'bun' | 'headwrap' | 'cap';
export type Outfit = 'tee' | 'hoodie' | 'jacket' | 'sweater' | 'overalls' | 'dress' | 'apron';
export type Build = 'slim' | 'average' | 'broad' | 'round';
export type Look = {
  skin?: SkinTone | string;
  hair?: Hair;
  hairColor?: string;
  wrap?: string; // headwrap color
  outfit?: Outfit;
  shirt?: string; // main clothing color
  shirt2?: string; // inner shirt (jacket) or stripes (sweater)
  pants?: string;
  shoes?: string;
  build?: Build;
  head?: 'round' | 'oval' | 'square';
  glasses?: boolean;
  beard?: boolean;
  earrings?: boolean;
};
export type Action = 'idle' | 'talk' | 'wave' | 'point' | 'write' | 'draw' | 'think' | 'read' | 'cheer' | 'walk';
export type Actor = {
  x: number; // 0..1 across the set
  to?: number; // walk to this x
  walkAt?: number; // seconds before starting to walk (default 0.3)
  action?: Action; // what they do (after arriving, if walking)
  facing?: 'left' | 'right';
  look?: Look;
  say?: string; // speech bubble
  sayAt?: number; // seconds (default 0.8)
  scale?: number;
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

type Ang = [number, number];
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const lerpA = (p: Ang, q: Ang, k: number): Ang => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];

// Talking uses a few held gesture poses that change on the beat (like a real speaker), not a constant wave.
const TALK: Ang[] = [[30, 62], [52, 38], [18, 86], [44, 70], [62, 34]];
const talkPose = (t: number, i: number): Ang => {
  const beat = 1.3, tt = t + i * 0.45;
  const n = Math.floor(tt / beat);
  const cur = TALK[(n * 3 + i) % TALK.length], prev = TALK[(((n - 1) * 3 + i) % TALK.length + TALK.length) % TALK.length];
  return lerpA(prev, cur, ease(Math.min(1, (tt - n * beat) / 0.32)));
};

// Arm angles, in degrees: [upper arm from hanging straight down (positive = toward the way they face), elbow bend].
// The front arm never swings behind the body (it would cross over the torso); the back arm is hidden behind it.
const arms = (action: Action, t: number, i: number, held: boolean): {front: Ang; back: Ang} => {
  const sway = held ? 0 : Math.sin(t * 2 + i) * 3;
  switch (action) {
    case 'talk': return {front: talkPose(t, i), back: [-6 + sway, 14]};
    case 'wave': return {front: [158, -10 + 22 * Math.sin(t * 8)], back: [-6, 14]};
    case 'point': return {front: [86, 4], back: [-6 + sway, 14]};
    case 'write': return {front: [48, 62], back: [26, 70]};
    case 'draw': return {front: [100, 30], back: [-6, 14]};
    case 'think': return {front: [32, 142], back: [-4 + sway, 16]};
    case 'read': return {front: [40, 80], back: [34, 86]};
    case 'cheer': return {front: [148 + 8 * Math.sin(t * 7), 14], back: [-148 - 8 * Math.sin(t * 7 + 1), -14]};
    case 'walk': {
      const w = Math.sin(t * Math.PI * 2 * 1.7 + i) * 20;
      return {front: [Math.max(-4, w) + 4, 16], back: [-w, 16]};
    }
    case 'idle':
    default: return {front: [8 + sway, 14], back: [-6 - sway, 14]};
  }
};

const BUILD: Record<Build, {wt: number; wb: number; sh: number; hip: number}> = {
  slim: {wt: 40, wb: 38, sh: 18, hip: 12},
  average: {wt: 48, wb: 50, sh: 22, hip: 14},
  broad: {wt: 64, wb: 56, sh: 30, hip: 18},
  round: {wt: 50, wb: 72, sh: 22, hip: 20},
};
const LONG_SLEEVES: Outfit[] = ['hoodie', 'jacket', 'sweater'];

export type Target = {kind: string; x: number};

export const Figure: React.FC<{a: Actor; idx: number; T: Theme; groundY: number; worldW: number; targets?: Target[]}> = ({a, idx, T, groundY, worldW, targets = []}) => {
  const fRaw = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clipId = useId().replace(/:/g, '');
  const held = T.look === 'poster'; // Retro Poster: limited animation on twos, body held still while the hands work
  const f = held ? fRaw - (fRaw % 2) : fRaw;
  const t = f / fps;
  const L = {skin: 'brown', hair: 'short' as Hair, hairColor: '#1f1714', outfit: 'tee' as Outfit, shirt: '#5b8aa6', shirt2: '#f2e6d0', pants: '#3a3a40', shoes: INK, build: 'average' as Build, head: 'round', ...a.look};
  const skin = (SKIN as Record<string, string>)[L.skin] ?? L.skin;
  const B = BUILD[L.build];
  const sc = a.scale ?? 1;

  // position and facing. Walking speed matches the stride, so feet don't slide.
  const SPEED = 300;
  let x = a.x * worldW;
  let dir = (a.facing ?? 'right') === 'right' ? 1 : -1;
  let walking = false;
  let walkEnd = -999;
  if (a.to !== undefined) {
    const x0 = a.x * worldW, x1 = a.to * worldW;
    const start = (a.walkAt ?? 0.3) * fps;
    const len = Math.max(1, (Math.abs(x1 - x0) / SPEED) * fps);
    walkEnd = start + len;
    const k = clamp((fRaw - start) / len);
    walking = fRaw >= start && k < 1;
    x = lerp(x0, x1, k);
    const travel = x1 >= x0 ? 1 : -1;
    dir = fRaw < walkEnd ? travel : a.facing ? (a.facing === 'right' ? 1 : -1) : travel;
  }
  const action: Action = walking ? 'walk' : a.action ?? 'idle';
  const ph = t * Math.PI * 2 * 1.7 + idx;
  const bob = action === 'walk' ? -Math.abs(Math.sin(ph)) * (held ? 6 : 9) : action === 'cheer' ? -Math.abs(Math.sin(t * 7)) * 20 : held ? 0 : Math.sin(t * 2 + idx) * 2;

  // limbs
  const vec = (deg: number): [number, number] => [dir * Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const limb = (sx: number, sy: number, ang: Ang, l1: number, l2: number) => {
    const bend = Math.max(-25, Math.min(150, ang[1])); // elbows only bend the natural way
    const [ax, ay] = vec(ang[0]);
    const ex = sx + ax * l1, ey = sy + ay * l1;
    const [bx, by] = vec(ang[0] + bend);
    return {sx, sy, ex, ey, hx: ex + bx * l2, hy: ey + by * l2};
  };
  type Limb = ReturnType<typeof limb>;
  const mixLimb = (p: Limb, q: Limb, k: number): Limb => ({sx: p.sx, sy: p.sy, ex: lerp(p.ex, q.ex, k), ey: lerp(p.ey, q.ey, k), hx: lerp(p.hx, q.hx, k), hy: lerp(p.hy, q.hy, k)});
  // two-bone reach: put the hand on a point (local units), elbow bending down and back like a real arm
  const reach = (sx: number, sy: number, tx: number, ty: number, l1: number, l2: number): Limb => {
    let dx = tx - sx, dy = ty - sy;
    let d = Math.hypot(dx, dy);
    const max = (l1 + l2) * 0.985;
    if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const base = Math.atan2(dy, dx);
    const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    const th = Math.acos(c);
    const e1 = [sx + Math.cos(base + th) * l1, sy + Math.sin(base + th) * l1];
    const e2 = [sx + Math.cos(base - th) * l1, sy + Math.sin(base - th) * l1];
    const e = e1[1] >= e2[1] ? e1 : e2; // the elbow hangs below the line to the hand
    return {sx, sy, ex: e[0], ey: e[1], hx: sx + dx, hy: sy + dy};
  };

  const shY = -262;
  const posePair = (act: Action, tt: number) => {
    const A = arms(act, tt, idx, held);
    return {front: limb(dir * B.sh, shY, A.front, 70, 66), back: limb(-dir * B.sh, shY, A.back, 70, 66)};
  };
  let {front: fs, back: bs} = posePair(action, t);

  // hands that touch things: draw on the easel, write on the desk, point at the nearest prop they face
  if (!walking && (action === 'draw' || action === 'write' || action === 'point')) {
    const want = action === 'draw' ? ['easel'] : action === 'write' ? ['desk'] : null;
    const cands = targets
      .filter((p) => (want ? want.includes(p.kind) : true))
      .map((p) => ({p, dx: (p.x * worldW - x) * dir}))
      .filter((c) => c.dx > 0 && c.dx < (want ? 520 : 1400))
      .sort((m, n) => m.dx - n.dx);
    if (cands.length) {
      const px = cands[0].p.x * worldW;
      let tx: number, ty: number;
      if (action === 'draw') { tx = px - dir * 70 + Math.cos(t * 3) * 34; ty = groundY - 370 + Math.sin(t * 4.3) * 40; }
      else if (action === 'write') { tx = px - dir * 90 + Math.sin(t * 9) * 12; ty = groundY - 168; }
      else { tx = px; ty = groundY - 300; }
      const lx = (tx - x) / sc, ly = (ty - groundY - bob) / sc;
      fs = action === 'point'
        ? (() => { const r = reach(dir * B.sh, shY, lx, ly, 70, 66); const d = Math.hypot(r.hx - r.sx, r.hy - r.sy) || 1; const k = 136 / d; return {...r, ex: r.sx + (r.hx - r.sx) * k * 0.51, ey: r.sy + (r.hy - r.sy) * k * 0.51, hx: r.sx + (r.hx - r.sx) * k, hy: r.sy + (r.hy - r.sy) * k}; })()
        : reach(dir * B.sh, shY, lx, ly, 70, 66);
      if (action === 'write') bs = reach(-dir * B.sh, shY, lx - dir * 40, ly + 4, 70, 66);
    }
  }
  // blend out of a walk into the next pose over a quarter second, instead of snapping
  if (!walking && fRaw >= walkEnd && fRaw < walkEnd + 8) {
    const from = posePair('walk', walkEnd / fps);
    const k = ease((fRaw - walkEnd) / 8);
    fs = mixLimb(from.front, fs, k);
    bs = mixLimb(from.back, bs, k);
  }
  const legA = action === 'walk' ? Math.sin(ph) * 18 : 3;
  const legs = [limb(dir * B.hip, -150, [legA, 0], 150, 0), limb(-dir * B.hip, -150, [-legA, 0], 150, 0)];
  const sleeve = L.outfit === 'jacket' ? L.shirt : L.shirt;
  const forearm = LONG_SLEEVES.includes(L.outfit) ? sleeve : skin;
  const arm = (s: ReturnType<typeof limb>) => (
    <g>
      <path d={`M ${s.sx} ${s.sy} L ${s.ex} ${s.ey} L ${s.hx} ${s.hy}`} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${s.ex} ${s.ey} L ${s.hx} ${s.hy}`} fill="none" stroke={forearm} strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${s.sx} ${s.sy} L ${s.ex} ${s.ey}`} fill="none" stroke={sleeve} strokeWidth={14} strokeLinecap="round" />
      <circle cx={s.hx} cy={s.hy} r={13} fill={skin} stroke={INK} strokeWidth={5} />
    </g>
  );

  // body
  const {wt, wb} = B;
  const bodyD = `M ${-wt} -248 Q ${-wt} -302 0 -302 Q ${wt} -302 ${wt} -248 L ${wb} -168 Q ${wb} -132 ${wb * 0.55} -132 L ${-wb * 0.55} -132 Q ${-wb} -132 ${-wb} -168 Z`;
  const outfitLayer = (() => {
    switch (L.outfit) {
      case 'hoodie':
        return (
          <g>
            <path d="M -12 -292 L -12 -252 M 12 -292 L 12 -252" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <path d={`M -34 -200 L 34 -200 L 28 -166 L -28 -166 Z`} fill="none" stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'jacket':
        return (
          <g clipPath={`url(#${clipId})`}>
            <path d="M -16 -302 L 16 -302 L 12 -132 L -12 -132 Z" fill={L.shirt2} stroke={INK} strokeWidth={3} />
            <path d="M -16 -300 L -6 -250 M 16 -300 L 6 -250" stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'sweater':
        return (
          <g clipPath={`url(#${clipId})`}>
            {[-262, -226, -190].map((y) => <rect key={y} x={-100} y={y} width={200} height={14} fill={L.shirt2} />)}
          </g>
        );
      case 'overalls':
        return (
          <g>
            <g clipPath={`url(#${clipId})`}><rect x={-100} y={-182} width={200} height={60} fill={L.pants} stroke={INK} strokeWidth={3} /></g>
            <rect x={-30} y={-248} width={60} height={70} rx={6} fill={L.pants} stroke={INK} strokeWidth={3} />
            <path d={`M -24 -246 L ${-wt + 10} -296 M 24 -246 L ${wt - 10} -296`} stroke={L.pants} strokeWidth={10} strokeLinecap="round" />
            <circle cx={-20} cy={-238} r={4} fill="#e0b44a" />
            <circle cx={20} cy={-238} r={4} fill="#e0b44a" />
          </g>
        );
      case 'dress':
        return <path d={`M ${-wb} -170 L ${wb} -170 L ${wb + 42} -78 Q 0 -66 ${-wb - 42} -78 Z`} fill={L.shirt} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
      case 'apron':
        return (
          <g>
            <path d={`M -28 -262 L 28 -262 L ${wb * 0.85} -118 L ${-wb * 0.85} -118 Z`} fill="#efe9df" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -28 -262 Q 0 -300 28 -262" fill="none" stroke="#efe9df" strokeWidth={6} />
            <rect x={-20} y={-200} width={40} height={28} fill="none" stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'tee':
      default:
        return <path d="M -18 -300 Q 0 -280 18 -300" fill={skin} stroke={INK} strokeWidth={3} />;
    }
  })();

  // head
  const headCy = -358;
  const head = L.head === 'oval' ? <ellipse cx={0} cy={headCy} rx={52} ry={64} fill={skin} stroke={INK} strokeWidth={5} />
    : L.head === 'square' ? <rect x={-56} y={headCy - 58} width={112} height={114} rx={34} fill={skin} stroke={INK} strokeWidth={5} />
    : <circle cx={0} cy={headCy + 3} r={58} fill={skin} stroke={INK} strokeWidth={5} />;
  const H = L.hairColor;
  const cap = <path d={`M -61 -352 C -66 -432 66 -432 61 -352 Q ${dir * 10} -392 -61 -352 Z`} fill={H} stroke={INK} strokeWidth={5} />;
  const fadeCap = <path d="M -59 -364 C -61 -426 61 -426 59 -364 Q 0 -386 -59 -364 Z" fill={H} stroke={INK} strokeWidth={4} />;
  const hairBack = (() => {
    switch (L.hair) {
      case 'afro': return <circle cx={-dir * 4} cy={-384} r={86} fill={H} stroke={INK} strokeWidth={5} />;
      case 'puffs': return <g>{[-1, 1].map((s) => <circle key={s} cx={s * 58} cy={-414} r={38} fill={H} stroke={INK} strokeWidth={5} />)}</g>;
      case 'locs': return (
        <g>
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
            const d = `M ${i * 17} -392 Q ${i * 20 - dir * 6} -320 ${i * 19 - dir * 10} ${-236 + Math.abs(i) * 10}`;
            return <g key={i}><path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d={d} fill="none" stroke={H} strokeWidth={13} strokeLinecap="round" /></g>;
          })}
        </g>
      );
      case 'braids': return (
        <g>
          {[-2, -1, 1, 2].map((i) => {
            const ex = i * 26 - dir * 8, ey = -232 + Math.abs(i) * 6;
            return (
              <g key={i}>
                <path d={`M ${i * 22} -390 L ${ex} ${ey}`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
                <path d={`M ${i * 22} -390 L ${ex} ${ey}`} stroke={H} strokeWidth={8} strokeLinecap="round" strokeDasharray="10 4" />
                <circle cx={ex} cy={ey + 6} r={7} fill={T.accent} stroke={INK} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      );
      case 'long': return <path d="M -66 -360 C -72 -300 -60 -250 -40 -240 L 40 -240 C 60 -250 72 -300 66 -360 Z" fill={H} stroke={INK} strokeWidth={5} />;
      case 'bob': return <path d="M -68 -372 C -72 -330 -66 -306 -50 -298 L 50 -298 C 66 -306 72 -330 68 -372 Z" fill={H} stroke={INK} strokeWidth={5} />;
      default: return null;
    }
  })();
  const hairTop = (() => {
    switch (L.hair) {
      case 'none': return null;
      case 'bald': return <path d={`M ${-dir * 34} -398 Q ${-dir * 14} -410 ${dir * 6} -404`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.3} />;
      case 'fade': case 'afro': case 'puffs': return fadeCap;
      case 'braids': return <g>{fadeCap}{[-24, 0, 24].map((o) => <path key={o} d={`M ${o + dir * 14} -414 Q ${o} -396 ${o - dir * 10} -372`} fill="none" stroke={INK} strokeWidth={2.5} />)}</g>;
      case 'bun': return <g><circle cx={-dir * 18} cy={-428} r={26} fill={H} stroke={INK} strokeWidth={5} />{cap}</g>;
      case 'curly': return <g>{[-165, -135, -105, -75, -45, -15].map((d, i) => <circle key={i} cx={Math.cos((d * Math.PI) / 180) * 58} cy={-358 + Math.sin((d * Math.PI) / 180) * 58} r={24} fill={H} stroke={INK} strokeWidth={4} />)}</g>;
      case 'cap': return <g><path d="M -60 -360 C -62 -432 62 -432 60 -360 Z" fill={T.accent} stroke={INK} strokeWidth={5} /><ellipse cx={dir * 58} cy={-362} rx={46} ry={11} fill={T.accent} stroke={INK} strokeWidth={5} /></g>;
      case 'headwrap': {
        const w = L.wrap ?? T.accent;
        return (
          <g>
            <path d="M -62 -352 C -74 -478 74 -478 62 -352 Q 0 -376 -62 -352 Z" fill={w} stroke={INK} strokeWidth={5} />
            <path d="M -50 -400 Q 0 -420 50 -400" fill="none" stroke={INK} strokeWidth={3} />
            <circle cx={dir * 30} cy={-452} r={20} fill={w} stroke={INK} strokeWidth={5} />
          </g>
        );
      }
      case 'locs': case 'long': case 'bob': case 'short': default: return cap;
    }
  })();

  // face
  const fx = dir * 14;
  const blink = (f + idx * 37) % 110 < 5;
  const sayAt = (a.sayAt ?? 0.8) * fps;
  const talking = action === 'talk' || (a.say && f >= sayAt && f < sayAt + 1.6 * fps);
  const mouthOpen = talking ? 3 + 7 * Math.abs(Math.sin(t * 13)) : 0;
  const brow = action === 'cheer' || action === 'wave' || talking ? -6 : action === 'think' ? 3 : 0;
  const eye = (ex: number) => blink ? (
    <path d={`M ${ex - 9} -360 Q ${ex} -356 ${ex + 9} -360`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  ) : (
    <g>
      <ellipse cx={ex} cy={-361} rx={10} ry={11} fill="#fffdf8" stroke={INK} strokeWidth={2.5} />
      <circle cx={ex + dir * 3} cy={-360} r={5.5} fill={INK} />
    </g>
  );

  // speech bubble and thought dots
  let bubble: React.ReactNode = null;
  if (a.say) {
    const k = interpolate(f, [sayAt, sayAt + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
    if (k > 0) {
      const top = L.hair === 'afro' || L.hair === 'puffs' || L.hair === 'headwrap' ? 490 : 450;
      bubble = (
        <foreignObject x={x - 300} y={groundY - top * sc - 300 + bob} width={600} height={290}>
          <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
            <div style={{position: 'relative', background: '#fffdf8', border: `5px solid ${INK}`, borderRadius: 34, padding: '16px 28px', fontFamily: T.sans, fontWeight: 600, fontSize: 36, lineHeight: 1.2, color: INK, maxWidth: 520, textAlign: 'center', transform: `scale(${k})`, transformOrigin: 'bottom center', opacity: clamp(k * 2)}}>
              {a.say}
              <div style={{position: 'absolute', left: '50%', bottom: -16, width: 26, height: 26, background: '#fffdf8', borderRight: `5px solid ${INK}`, borderBottom: `5px solid ${INK}`, transform: 'translateX(-50%) rotate(45deg)'}} />
            </div>
          </div>
        </foreignObject>
      );
    }
  }
  const thought = action === 'think' && (
    <g>
      {[0, 1, 2].map((i) => {
        const k = clamp((t * 1.5 - i * 0.4) % 2.4);
        return <circle key={i} cx={dir * (40 + i * 30)} cy={-450 - i * 40} r={8 + i * 6} fill="#fffdf8" stroke={INK} strokeWidth={4} opacity={k} />;
      })}
    </g>
  );

  return (
    <g>
      <g transform={`translate(${x} ${groundY + bob}) scale(${sc})`}>
        <defs><clipPath id={clipId}><path d={bodyD} /></clipPath></defs>
        <ellipse cx={0} cy={-bob / sc} rx={70 + (wb - 50)} ry={12} fill="#000" opacity={0.12} />
        {legs.map((l, i) => (
          <g key={i}>
            <line x1={l.sx} y1={-150} x2={l.ex} y2={l.ey} stroke={INK} strokeWidth={32} strokeLinecap="round" />
            <line x1={l.sx} y1={-150} x2={l.ex} y2={l.ey} stroke={L.pants} strokeWidth={22} strokeLinecap="round" />
            <ellipse cx={l.ex + dir * 10} cy={l.ey + 2} rx={24} ry={11} fill={L.shoes} stroke={INK} strokeWidth={L.shoes === INK ? 0 : 4} />
          </g>
        ))}
        {arm(bs)}
        {L.outfit === 'hoodie' && <ellipse cx={-dir * 10} cy={-304} rx={60} ry={30} fill={L.shirt} stroke={INK} strokeWidth={5} />}
        {hairBack}
        <path d={bodyD} fill={L.shirt} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {outfitLayer}
        {action === 'read' && <rect x={dir * 40 - 40} y={-250} width={80} height={100} rx={4} fill={T.accent} stroke={INK} strokeWidth={5} transform={`rotate(${dir * -8} ${dir * 40} -200)`} />}
        {head}
        {L.earrings && <circle cx={-dir * 50} cy={-326} r={8} fill="none" stroke="#e0b44a" strokeWidth={4} />}
        {L.beard && <path d={`M -54 -350 Q -50 -292 0 -286 Q 50 -292 54 -350 Q 34 -318 0 -316 Q -34 -318 -54 -350 Z`} fill={H} stroke={INK} strokeWidth={4} />}
        {hairTop}
        {eye(fx - 19)}
        {eye(fx + 19)}
        <path d={`M ${fx - 30} ${-384 + brow} Q ${fx - 19} ${-392 + brow} ${fx - 8} ${-385 + brow} M ${fx + 8} ${-385 + brow} Q ${fx + 19} ${-392 + brow} ${fx + 30} ${-384 + brow}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d={`M ${fx + dir * 2} -350 q ${dir * 9} 9 0 13`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        {L.glasses && (
          <g fill="none" stroke={INK} strokeWidth={4}>
            <circle cx={fx - 19} cy={-361} r={17} />
            <circle cx={fx + 19} cy={-361} r={17} />
            <line x1={fx - 2} y1={-363} x2={fx + 2} y2={-363} />
          </g>
        )}
        {mouthOpen > 0
          ? <ellipse cx={fx} cy={-326} rx={11} ry={mouthOpen} fill="#5a1f1a" stroke={INK} strokeWidth={3} />
          : <path d={`M ${fx - 12} -330 Q ${fx} -318 ${fx + 12} -330 Q ${fx} -324 ${fx - 12} -330 Z`} fill="#6b2c25" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />}
        {arm(fs)}
        {thought}
      </g>
      {bubble}
    </g>
  );
};
