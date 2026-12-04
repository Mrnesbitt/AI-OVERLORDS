// Animated scenes: simple characters on simple sets, with a moving camera.
// World units: the world is 2880 wide and 1080 tall; the floor line is at y = 860.
import React, {useId} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Kicker, SANS, SERIF, Text, Theme, useLayout} from './ui';
import {Figure} from './character';
import {CaptionSlip, Ink, PALETTES, PaletteName} from './poster';
import {posterScenery} from './scenery';
import type {Actor} from './character';

export const WORLD_W = 2880;
export const WORLD_H = 1080;
export const GROUND = 860;
const INK = '#2a2723';

export type {Look, Action, Actor, Hair, SkinTone} from "./character";
export type PropKind = 'desk' | 'easel' | 'bookcase' | 'press' | 'stack' | 'counter' | 'plant' | 'lamp' | 'page' | 'sign' | 'boxes' | 'truck';
export type Prop = {kind: PropKind; x: number; to?: number; scale?: number; lift?: number; label?: string; items?: 'typewriter' | 'papers' | 'laptop' | 'color' | 'balloons'; flip?: boolean; front?: boolean}; // front: drawn in front of the characters (e.g. a counter someone stands behind)
export type SetName = 'room' | 'studio' | 'shop' | 'street' | 'factory' | 'stage' | 'plain';
export type Camera = 'still' | 'drift' | 'pan-left' | 'pan-right' | 'push-in' | 'pull-out' | {from: [number, number]; to: [number, number]};
export type SetSceneData = {set: SetName; actors?: Actor[]; props?: Prop[]; camera?: Camera; caption?: string; title?: string; kicker?: string; sign?: string; palette?: PaletteName; zoom?: number}; // zoom < 1 pulls the camera back for a wide vista // palette: Retro Poster ink set

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
const SPINES = ['#c9693f', '#3f5f7a', '#e0a458', '#6d7f5e', '#b4532a', '#2a2723', '#8a6f9e', '#f2e6d0', '#5b8aa6'];

// ---------- sets ----------
const Window: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#cfe3ee" stroke={INK} strokeWidth={6} />
    {[0.15, 0.32, 0.5, 0.68, 0.84].map((p, i) => {
      const top = y + h * (0.45 + rnd(i + x) * 0.25);
      return <rect key={i} x={x + w * p - 22} y={top} width={44} height={y + h - top} fill="#b9cfdc" />;
    })}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={6} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={INK} strokeWidth={5} />
    <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={INK} strokeWidth={5} />
    <rect x={x - 14} y={y + h} width={w + 28} height={14} fill="#e9dcc6" stroke={INK} strokeWidth={4} />
  </g>
);

const PanelPage: React.FC<{x: number; y: number; w: number; h: number; seed?: number; tilt?: number}> = ({x, y, w, h, seed = 1, tilt = 0}) => {
  const g = 10;
  const rows = [[1], [2, 1], [1, 1, 1]][Math.floor(rnd(seed) * 3)];
  const rowH = (h - g * 4) / 3;
  return (
    <g transform={`rotate(${tilt} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} fill="#fffdf8" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((r) => {
        const cols = r === 1 ? rows : [1, 1].slice(0, 1 + (r % 2));
        const sum = cols.reduce((a, b) => a + b, 0);
        let cx = x + g;
        return cols.map((c, i) => {
          const cw = ((w - g * (cols.length + 1)) * c) / sum;
          const el = <rect key={`${r}-${i}`} x={cx} y={y + g + r * (rowH + g)} width={cw} height={rowH} fill={rnd(seed + r * 3 + i) > 0.6 ? '#e8dcc8' : '#f6efe2'} stroke={INK} strokeWidth={3} />;
          cx += cw + g;
          return el;
        });
      })}
    </g>
  );
};

const Shelf: React.FC<{x: number; y: number; w: number; seed: number}> = ({x, y, w, seed}) => {
  const spines: React.ReactNode[] = [];
  let cx = x + 10;
  let i = 0;
  while (cx < x + w - 30) {
    const sw = 18 + rnd(seed + i) * 18;
    const sh = 110 + rnd(seed + i * 7) * 40;
    spines.push(<rect key={i} x={cx} y={y - sh} width={sw} height={sh} fill={SPINES[Math.floor(rnd(seed + i * 3) * SPINES.length)]} stroke={INK} strokeWidth={2.5} />);
    cx += sw + 3;
    i++;
  }
  return (
    <g>
      {spines}
      <rect x={x} y={y} width={w} height={16} fill="#a77b55" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const Backdrop: React.FC<{set: SetName; T: Theme; sign?: string}> = ({set, T, sign}) => {
  const f = useCurrentFrame();
  const floor = (fill: string) => <rect x={-400} y={GROUND} width={WORLD_W + 800} height={WORLD_H - GROUND + 400} fill={fill} />;
  const wall = (fill: string) => <rect x={-400} y={-400} width={WORLD_W + 800} height={GROUND + 400} fill={fill} />;
  const base = <rect x={-400} y={GROUND - 18} width={WORLD_W + 800} height={18} fill="#cdbb9f" stroke={INK} strokeWidth={3} />;
  switch (set) {
    case 'room':
      return (
        <g>
          {wall('#efe6d8')}
          <Window x={380} y={230} w={340} h={300} />
          <Window x={2140} y={230} w={340} h={300} />
          <PanelPage x={1180} y={260} w={170} h={230} seed={3} tilt={-2} />
          <PanelPage x={1420} y={280} w={150} h={200} seed={7} tilt={2} />
          {base}
          {floor('#d8c6a8')}
        </g>
      );
    case 'studio':
      return (
        <g>
          {wall('#e8e3da')}
          {[260, 560, 860, 1700, 2000, 2300, 2600].map((x, i) => (
            <g key={i}>
              <PanelPage x={x} y={250 + rnd(i) * 40} w={150} h={200} seed={i + 2} tilt={(rnd(i * 5) - 0.5) * 8} />
              <circle cx={x + 75} cy={258 + rnd(i) * 40} r={7} fill={T.accent} />
            </g>
          ))}
          <Window x={1180} y={220} w={380} h={320} />
          {base}
          {floor('#cfbfa5')}
        </g>
      );
    case 'shop':
      return (
        <g>
          {wall('#f1e1c6')}
          {[0, 1].map((r) => [140, 1000, 1880].map((x, i) => <Shelf key={`${r}${i}`} x={x} y={430 + r * 200} w={820} seed={r * 50 + i * 13} />))}
          <g>
            <rect x={1240} y={90} width={400} height={110} rx={10} fill="#fffdf8" stroke={INK} strokeWidth={6} />
            <text x={1440} y={168} textAnchor="middle" fontFamily={T.serif} fontSize={74} fill={T.accent}>{sign ?? 'Comics'}</text>
          </g>
          {base}
          {floor('#cbb89b')}
          {Array.from({length: 30}).map((_, i) => (
            <rect key={i} x={-200 + i * 110} y={GROUND} width={55} height={WORLD_H - GROUND} fill="#c2ad8e" opacity={0.5} />
          ))}
        </g>
      );
    case 'street': {
      const clouds = [0, 1, 2, 3, 4].map((i) => {
        const cx = ((rnd(i) * WORLD_W + f * (0.6 + rnd(i + 9) * 0.6)) % (WORLD_W + 600)) - 300;
        const cy = 110 + rnd(i * 3) * 160;
        return (
          <g key={i} opacity={0.95}>
            <ellipse cx={cx} cy={cy} rx={110} ry={38} fill="#fff" />
            <ellipse cx={cx + 50} cy={cy - 22} rx={60} ry={36} fill="#fff" />
          </g>
        );
      });
      return (
        <g>
          <rect x={-400} y={-400} width={WORLD_W + 800} height={GROUND + 400} fill="#cfe3ee" />
          {clouds}
          {Array.from({length: 16}).map((_, i) => (
            <rect key={i} x={-200 + i * 200} y={330 + rnd(i) * 160} width={170} height={600} fill="#b7cad6" />
          ))}
          {Array.from({length: 9}).map((_, i) => {
            const x = -100 + i * 340;
            const h = 380 + rnd(i + 40) * 160;
            const c = ['#e3d3bd', '#d7b9a0', '#cdd6c4', '#e6c9b4'][i % 4];
            return (
              <g key={i}>
                <rect x={x} y={GROUND - h} width={300} height={h} fill={c} stroke={INK} strokeWidth={5} />
                {Array.from({length: 6}).map((__, j) => (
                  <rect key={j} x={x + 40 + (j % 3) * 80} y={GROUND - h + 50 + Math.floor(j / 3) * 120} width={50} height={70} fill="#9fbccc" stroke={INK} strokeWidth={3} />
                ))}
              </g>
            );
          })}
          <rect x={-400} y={GROUND} width={WORLD_W + 800} height={70} fill="#c9c2b8" stroke={INK} strokeWidth={4} />
          <rect x={-400} y={GROUND + 70} width={WORLD_W + 800} height={400} fill="#8c8a86" />
          {Array.from({length: 24}).map((_, i) => (
            <rect key={i} x={-200 + i * 140} y={GROUND + 140} width={70} height={10} fill="#e9e4da" />
          ))}
        </g>
      );
    }
    case 'factory':
      return (
        <g>
          {wall('#dfe3e6')}
          {[200, 900, 1600, 2300].map((x, i) => (
            <g key={i}>
              <rect x={x} y={120} width={420} height={260} fill="#c9dbe6" stroke={INK} strokeWidth={6} />
              {[1, 2, 3].map((k) => <line key={k} x1={x + k * 105} y1={120} x2={x + k * 105} y2={380} stroke={INK} strokeWidth={4} />)}
              <line x1={x} y1={250} x2={x + 420} y2={250} stroke={INK} strokeWidth={4} />
            </g>
          ))}
          <rect x={-400} y={470} width={WORLD_W + 800} height={26} fill="#a9b2b9" stroke={INK} strokeWidth={4} />
          {floor('#b9b6b0')}
          {Array.from({length: 40}).map((_, i) => (
            <rect key={i} x={-300 + i * 90} y={GROUND} width={45} height={16} fill="#e0b44a" />
          ))}
        </g>
      );
    case 'stage':
      return (
        <g>
          <rect x={-400} y={-400} width={WORLD_W + 800} height={WORLD_H + 800} fill={T.bg} />
          <ellipse cx={WORLD_W / 2} cy={GROUND + 20} rx={520} ry={70} fill={T.accent} opacity={0.12} />
          <line x1={-400} y1={GROUND} x2={WORLD_W + 400} y2={GROUND} stroke={T.rule} strokeWidth={4} />
        </g>
      );
    case 'plain':
    default:
      return (
        <g>
          <rect x={-400} y={-400} width={WORLD_W + 800} height={WORLD_H + 800} fill={T.bg} />
          <line x1={-400} y1={GROUND} x2={WORLD_W + 400} y2={GROUND} stroke={T.rule} strokeWidth={4} />
        </g>
      );
  }
};

// ---------- props (origin: bottom center, on the floor) ----------
const PropView: React.FC<{p: Prop; T: Theme; dur: number}> = ({p, T, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  let x = p.x * WORLD_W;
  let moving = false;
  if (p.to !== undefined) {
    const k = interpolate(f, [0.3 * fps, dur - 0.5 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
    moving = k > 0 && k < 1;
    x = lerp(x, p.to * WORLD_W, k);
  }
  const s = p.scale ?? 1;
  const flip = p.flip ? -1 : 1;
  const y = GROUND - (p.lift ?? 0);
  let el: React.ReactNode = null;
  switch (p.kind) {
    case 'desk':
      el = (
        <g>
          <rect x={-150} y={-150} width={300} height={20} fill="#a77b55" stroke={INK} strokeWidth={5} />
          <rect x={-136} y={-130} width={16} height={130} fill="#8a6446" stroke={INK} strokeWidth={4} />
          <rect x={120} y={-130} width={16} height={130} fill="#8a6446" stroke={INK} strokeWidth={4} />
          {p.items === 'typewriter' && (
            <g>
              <rect x={-55} y={-235} width={90} height={70} fill="#fffdf8" stroke={INK} strokeWidth={4} />
              <path d="M -80 -150 L -70 -200 L 60 -200 L 70 -150 Z" fill="#3f5f55" stroke={INK} strokeWidth={5} />
              {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-48 + i * 24} cy={-168} r={5} fill="#e9e4da" />)}
            </g>
          )}
          {p.items === 'papers' && (
            <g>
              <rect x={-90} y={-162} width={120} height={12} fill="#fffdf8" stroke={INK} strokeWidth={3} />
              <rect x={-80} y={-172} width={120} height={10} fill="#f2e6d0" stroke={INK} strokeWidth={3} transform="rotate(-3 -20 -167)" />
              <line x1={50} y1={-160} x2={110} y2={-175} stroke={T.accent} strokeWidth={8} strokeLinecap="round" />
            </g>
          )}
          {p.items === 'laptop' && (
            <g>
              <path d="M -70 -150 L 70 -150 L 60 -160 L -60 -160 Z" fill="#9aa3a9" stroke={INK} strokeWidth={4} />
              <rect x={-55} y={-250} width={110} height={90} rx={6} fill="#c9dbe6" stroke={INK} strokeWidth={5} />
            </g>
          )}
        </g>
      );
      break;
    case 'easel': {
      const prog = clamp(f / Math.max(1, dur * 0.85));
      const panels = [
        [-130, -500, 260, 90],
        [-130, -400, 125, 90],
        [5, -400, 125, 90],
        [-130, -300, 260, 80],
      ];
      el = (
        <g>
          <line x1={0} y1={-540} x2={-120} y2={0} stroke="#8a6446" strokeWidth={14} strokeLinecap="round" />
          <line x1={0} y1={-540} x2={120} y2={0} stroke="#8a6446" strokeWidth={14} strokeLinecap="round" />
          <rect x={-150} y={-520} width={300} height={330} fill="#fffdf8" stroke={INK} strokeWidth={6} />
          {p.items === 'color' && panels.map(([px, py, pw, ph], i) => {
            // colorist: the line art is already there; flat colors wipe in panel by panel
            const k = clamp(prog * panels.length - i);
            return <rect key={`c${i}`} x={px} y={py} width={pw * k} height={ph} fill={['#e0a458', '#9fc3d6', '#c9693f', '#b7c9a0'][i]} opacity={0.85} />;
          })}
          {panels.map(([px, py, pw, ph], i) => {
            const k = p.items === 'color' ? 1 : clamp(prog * panels.length - i);
            return <rect key={i} x={px} y={py} width={pw} height={ph} fill="none" stroke={INK} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />;
          })}
          {(prog > 0.6 || p.items === 'color') && (
            <g opacity={p.items === 'color' ? 1 : clamp((prog - 0.6) / 0.3)} stroke={INK} strokeWidth={3} fill="none">
              <circle cx={-60} cy={-470} r={14} />
              <line x1={-60} y1={-456} x2={-60} y2={-425} />
              <path d="M 20 -360 q 30 -30 60 0" />
              <path d="M -100 -260 l 60 -20 l 50 15 l 60 -25" />
            </g>
          )}
          <rect x={-160} y={-195} width={320} height={14} fill="#8a6446" stroke={INK} strokeWidth={4} />
        </g>
      );
      break;
    }
    case 'bookcase':
      el = (
        <g>
          <rect x={-190} y={-480} width={380} height={480} fill="#b08560" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={-170} y={-460 + r * 150} width={340} height={130} fill="#8a6446" />
              <Shelf x={-170} y={-330 + r * 150} w={340} seed={r * 11 + p.x * 100} />
            </g>
          ))}
        </g>
      );
      break;
    case 'press': {
      const rot = f * 7;
      const cycle = (f % 36) / 36;
      const done = Math.min(12, Math.floor(f / 36));
      el = (
        <g>
          <rect x={-300} y={-420} width={600} height={420} rx={14} fill="#6d7f8c" stroke={INK} strokeWidth={6} />
          <rect x={-260} y={-380} width={520} height={60} fill="#56656f" stroke={INK} strokeWidth={4} />
          {[-160, 0, 160].map((cx) => (
            <g key={cx} transform={`translate(${cx} -230) rotate(${rot})`}>
              <circle r={62} fill="#9aa8b2" stroke={INK} strokeWidth={6} />
              <line x1={-55} y1={0} x2={55} y2={0} stroke={INK} strokeWidth={5} />
              <line x1={0} y1={-55} x2={0} y2={55} stroke={INK} strokeWidth={5} />
            </g>
          ))}
          <rect x={-300} y={-120} width={600} height={24} fill="#e0b44a" stroke={INK} strokeWidth={4} />
          <rect x={lerp(240, 460, cycle)} y={-150 - cycle * 10} width={120} height={8} fill="#fffdf8" stroke={INK} strokeWidth={3} />
          {Array.from({length: done}).map((_, i) => (
            <rect key={i} x={420} y={-12 - i * 9} width={130} height={9} fill={i % 2 ? '#fffdf8' : '#f2e6d0'} stroke={INK} strokeWidth={2.5} />
          ))}
        </g>
      );
      break;
    }
    case 'stack':
      el = (
        <g>
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={-70 + (rnd(i) - 0.5) * 16} y={-22 - i * 20} width={140} height={20} fill={SPINES[i % SPINES.length]} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
      break;
    case 'counter':
      el = (
        <g>
          <rect x={-240} y={-190} width={480} height={206} fill="#b4532a" stroke={INK} strokeWidth={6} />
          <rect x={-260} y={-210} width={520} height={24} fill="#8a6446" stroke={INK} strokeWidth={5} />
          <rect x={90} y={-290} width={120} height={80} rx={8} fill="#56656f" stroke={INK} strokeWidth={5} />
          <rect x={110} y={-275} width={80} height={26} fill="#c9dbe6" stroke={INK} strokeWidth={3} />
        </g>
      );
      break;
    case 'plant': {
      const sway = Math.sin(f / 30) * 3;
      el = (
        <g>
          <path d="M -50 -110 L 50 -110 L 38 0 L -38 0 Z" fill="#c9693f" stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${sway} 0 -110)`}>
            {[-40, -15, 15, 40].map((a, i) => (
              <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 70} cy={-190 - Math.cos((a * Math.PI) / 180) * 30} rx={26} ry={72} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 70} ${-190})`} fill="#6d7f5e" stroke={INK} strokeWidth={4} />
            ))}
          </g>
        </g>
      );
      break;
    }
    case 'lamp':
      el = (
        <g>
          <ellipse cx={0} cy={-6} rx={60} ry={12} fill={INK} />
          <line x1={0} y1={0} x2={0} y2={-520} stroke={INK} strokeWidth={10} />
          <path d="M -80 -520 L 80 -520 L 50 -620 L -50 -620 Z" fill="#e0a458" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-470} rx={120} ry={40} fill="#ffe9b0" opacity={0.25} />
        </g>
      );
      break;
    case 'page': {
      // items: 'balloons' pops lettering onto the page one balloon at a time, in reading order
      const spots: [number, number, number][] = [[-90, -425, -1], [70, -300, 1], [-60, -150, -1], [80, -70, 1]];
      el = (
        <g>
          <PanelPage x={-170} y={-460} w={340} h={460} seed={9} />
          {p.items === 'balloons' && spots.map(([bx, by, side], i) => {
            const at = (0.8 + i * 0.7) * fps;
            const k = interpolate(f, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8))});
            return k > 0 && (
              <g key={i} transform={`translate(${bx} ${by}) scale(${k})`}>
                <path d={`M ${side * 10} 18 L ${side * 26} 42 L ${side * 26} 16 Z`} fill="#fffdf8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
                <ellipse cx={0} cy={0} rx={52} ry={26} fill="#fffdf8" stroke={INK} strokeWidth={3} />
                <path d={`M ${side * 10} 16 L ${side * 26} 16`} stroke="#fffdf8" strokeWidth={5} />
                <line x1={-30} y1={-6} x2={30} y2={-6} stroke={INK} strokeWidth={3} strokeLinecap="round" />
                <line x1={-22} y1={7} x2={22} y2={7} stroke={INK} strokeWidth={3} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'sign': {
      // A-frame sidewalk sign that sizes itself to the label
      const w = Math.max(260, (p.label ?? '').length * 25 + 70);
      el = (
        <g>
          <line x1={-w / 2 + 30} y1={0} x2={-w / 2 + 50} y2={-200} stroke="#8a6446" strokeWidth={12} strokeLinecap="round" />
          <line x1={w / 2 - 30} y1={0} x2={w / 2 - 50} y2={-200} stroke="#8a6446" strokeWidth={12} strokeLinecap="round" />
          <rect x={-w / 2} y={-300} width={w} height={120} rx={10} fill="#fffdf8" stroke={INK} strokeWidth={6} />
          <text x={0} y={-224} textAnchor="middle" fontFamily={T.sans} fontWeight={600} fontSize={44} fill={INK}>{p.label ?? ''}</text>
        </g>
      );
      break;
    }
    case 'boxes':
      el = (
        <g>
          {[[-130, 0], [10, 0], [-60, -120]].map(([bx, by], i) => (
            <g key={i}>
              <rect x={bx} y={by - 120} width={130} height={120} fill="#c9a36f" stroke={INK} strokeWidth={5} />
              <line x1={bx + 65} y1={by - 120} x2={bx + 65} y2={by - 80} stroke="#8a6446" strokeWidth={10} />
            </g>
          ))}
        </g>
      );
      break;
    case 'truck': {
      const spin = moving ? f * 12 : 0;
      const bounce = moving ? Math.sin(f / 2) * 2 : 0;
      el = (
        <g transform={`translate(0 ${bounce})`}>
          <rect x={-260} y={-300} width={360} height={240} rx={10} fill="#fffdf8" stroke={INK} strokeWidth={6} />
          <text x={-80} y={-165} textAnchor="middle" fontFamily={T.serif} fontSize={56} fill={T.accent}>{p.label ?? 'Comics'}</text>
          <path d="M 100 -230 L 200 -230 L 250 -150 L 250 -60 L 100 -60 Z" fill={T.accent} stroke={INK} strokeWidth={6} />
          <path d="M 120 -215 L 190 -215 L 228 -155 L 120 -155 Z" fill="#c9dbe6" stroke={INK} strokeWidth={4} />
          {/* driver */}
          <circle cx={160} cy={-178} r={22} fill="#6e4229" stroke={INK} strokeWidth={4} />
          <path d="M 139 -182 C 138 -208 182 -208 181 -182 Q 160 -194 139 -182 Z" fill="#1a1412" stroke={INK} strokeWidth={3} />
          <circle cx={170} cy={-178} r={3.5} fill={INK} />
          <path d="M 120 -155 L 120 -160 Q 160 -172 200 -160 L 200 -155 Z" fill="#5b8aa6" stroke={INK} strokeWidth={3} />
          {[-160, 170].map((wx) => (
            <g key={wx} transform={`translate(${wx} -50) rotate(${spin})`}>
              <circle r={48} fill={INK} />
              <circle r={20} fill="#9aa8b2" />
              <line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </g>
      );
      break;
    }
  }
  return <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>{el}</g>;
};

// ---------- camera + scene ----------
const camFor = (s: SetSceneData, k: number, viewW: number, base: number) => {
  const xs = [...(s.actors ?? []).flatMap((a) => [a.x, a.to ?? a.x]), ...(s.props ?? []).map((p) => p.x)];
  const focus = (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0.5) * WORLD_W;
  const cam = s.camera ?? 'drift';
  let from: [number, number], to: [number, number];
  if (typeof cam === 'object') { from = [cam.from[0] * WORLD_W, cam.from[1]]; to = [cam.to[0] * WORLD_W, cam.to[1]]; }
  else {
    switch (cam) {
      case 'still': from = to = [focus, 1]; break;
      case 'pan-right': from = [focus - 260, 1.05]; to = [focus + 260, 1.05]; break;
      case 'pan-left': from = [focus + 260, 1.05]; to = [focus - 260, 1.05]; break;
      case 'push-in': from = [focus, 1]; to = [focus, 1.35]; break;
      case 'pull-out': from = [focus, 1.4]; to = [focus, 1]; break;
      case 'drift': default: from = [focus - 50, 1.02]; to = [focus + 50, 1.08]; break;
    }
  }
  const z = lerp(from[1], to[1], k);
  let cx = lerp(from[0], to[0], k);
  const half = viewW / (2 * base * z);
  cx = Math.max(half, Math.min(WORLD_W - half, cx));
  const cy = lerp(540, 600, clamp((z - 1) / 0.4));
  return {cx, cy, z};
};

export const SetScene: React.FC<{s: SetSceneData; T: Theme; dur: number}> = ({s, T, dur}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {u, pad} = useLayout();
  const uid = useId().replace(/:/g, '');
  const base = height / WORLD_H;
  const k = interpolate(f, [0, dur], [0, 1], {easing: Easing.inOut(Easing.cubic)});
  const camRaw = camFor(s, k, width, base);
  // Retro Poster streets are framed wide, like a travel poster: small figures in a big vista with open sky for the title.
  const zoomMul = s.zoom ?? (T.look === 'poster' && s.set === 'street' ? 0.66 : 1);
  const z = camRaw.z * zoomMul;
  const sc = base * z;
  const halfW = width / (2 * sc);
  const cx = zoomMul < 1 ? Math.max(halfW - 1200, Math.min(WORLD_W + 1200 - halfW, camRaw.cx)) : camRaw.cx;
  const cy = camRaw.cy;
  const cyClamped = zoomMul < 1 ? GROUND + 230 - height / (2 * sc) : Math.max(height / (2 * sc), Math.min(WORLD_H - height / (2 * sc), cy));
  const cap = interpolate(f, [12, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const poster = T.look === 'poster';
  // camera transform for a layer at a given depth (1 = moves with the world, smaller = farther away)
  const cam = (depth: number) => {
    const pcx = WORLD_W / 2 + (cx - WORLD_W / 2) * depth;
    return `translate(${width / 2} ${height / 2}) scale(${sc}) translate(${-pcx} ${-cyClamped})`;
  };
  const people = (
    <>
      {(s.props ?? []).filter((p) => !p.front).map((p, i) => <PropView key={i} p={p} T={T} dur={dur} />)}
      {(s.actors ?? []).map((a, i) => <Figure key={i} a={a} idx={i} T={T} groundY={GROUND} worldW={WORLD_W} targets={(s.props ?? []).map((p) => ({kind: p.kind, x: p.to ?? p.x}))} />)}
      {(s.props ?? []).filter((p) => p.front).map((p, i) => <PropView key={`f${i}`} p={p} T={T} dur={dur} />)}
    </>
  );
  if (poster) {
    const pal = s.palette ?? ({street: 'dusk', stage: 'dusk', factory: 'harbor', shop: 'dawn', studio: 'noon', room: 'noon'} as Record<string, PaletteName>)[s.set] ?? 'noon';
    const P = PALETTES[pal];
    const L = posterScenery(s.set, P, `s${uid}`, f, WORLD_W, GROUND);
    const reg = (n: number): [number, number] => [(rnd(Math.floor(f / 2) + n) - 0.5) * 2.4, (rnd(Math.floor(f / 2) + n + 9) - 0.5) * 2];
    const shift = (cx - WORLD_W / 2) * sc;
    return (
      <AbsoluteFill style={{background: P.sky}}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
          <defs>
            <style>{`.plate${uid} * { fill: ${P.accent} !important; stroke: ${P.accent} !important; } .plate${uid} foreignObject, .plate${uid} text { display: none; }`}</style>
          </defs>
          <g transform={cam(0.2)}><Ink off={reg(1)}>{L.sky}</Ink></g>
          {L.far && <g transform={cam(0.5)}><Ink off={reg(2)} ghost="1">{L.far}</Ink></g>}
          {L.mid && <g transform={cam(0.78)}><Ink off={reg(3)} ghost="1">{L.mid}</Ink></g>}
          <g transform={cam(1)}>
            <Ink off={reg(4)}>{L.near}</Ink>
            {/* pop art: an offset colour plate peeking out behind people and props */}
            <g className={`plate${uid}`} transform="translate(9 7)">{people}</g>
            {people}
          </g>
          {L.front && <Ink off={reg(5)}>{L.front(width, height, shift)}</Ink>}
        </svg>
        {(s.title || s.kicker) && (
          <div style={{position: 'absolute', left: pad.side, top: pad.top * 0.62, display: 'flex', flexDirection: 'column', gap: 6 * u}}>
            {s.kicker && <Kicker text={s.kicker} T={{...T, accent: P.near}} />}
            {s.title && <Text text={s.title} T={{...T, text: P.near, plate: P.accent}} size={96} delay={6} stagger={2} lineHeight={1.02} maxWidth={1200} />}
          </div>
        )}
        {s.caption && <CaptionSlip text={s.caption} T={T} plate={P.accent} delay={10} />}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
        <g transform={cam(1)}>
          <Backdrop set={s.set} T={T} sign={s.sign} />
          {people}
        </g>
      </svg>
      {(s.title || s.kicker) && (
        <div style={{position: 'absolute', left: pad.side, top: pad.top * 0.7, display: 'flex', flexDirection: 'column', gap: 10 * u, background: 'rgba(255,253,248,0.9)', padding: `${18 * u}px ${28 * u}px`, borderRadius: 6 * u}}>
          {s.kicker && <Kicker text={s.kicker} T={T} />}
          {s.title && <Text text={s.title} T={T} size={74} delay={6} stagger={2} lineHeight={1.05} />}
        </div>
      )}
      {s.caption && (
        <div style={{position: 'absolute', left: pad.side, right: pad.side, bottom: pad.bottom * 0.55, display: 'flex', justifyContent: 'center', opacity: cap, transform: `translateY(${(1 - cap) * 14 * u}px)`}}>
          <div style={{background: 'rgba(255,253,248,0.94)', borderLeft: `${6 * u}px solid ${T.accent}`, padding: `${16 * u}px ${28 * u}px`, borderRadius: 4 * u, maxWidth: 1400 * u, boxShadow: '0 6px 24px rgba(0,0,0,0.12)'}}>
            <Text text={s.caption} T={T} size={38} font={T.sans} weight={500} delay={14} stagger={0.7} lineHeight={1.3} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
