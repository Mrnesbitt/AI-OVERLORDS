import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BANG, MONT, RED, CREAM, INK } from './Edit';

// YouTube cover (thumbnail) for the full Kickstarter talk. Render with:
//   npx remotion still src/index.ts Thumb out/cover/cover.png
const SAGE = '#8fae7f';

const Book: React.FC<{ src: string; x: number; y: number; rot: number; stamp: string; color: string; plate: string }> = ({ src, x, y, rot, stamp, color, plate }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)` }}>
    <div style={{ position: 'absolute', left: 16, top: 16, width: 270, height: 405, background: plate, border: `6px solid ${INK}` }} />
    <Img src={staticFile(src)} style={{ position: 'relative', width: 270, height: 405, objectFit: 'cover', border: `6px solid ${INK}`, display: 'block' }} />
    <div style={{
      position: 'absolute', left: '50%', top: '74%', transform: 'translate(-50%,-50%) rotate(-14deg)',
      border: `8px solid ${color}`, color, background: 'rgba(239,227,200,0.92)', padding: '6px 18px',
      fontFamily: MONT, fontWeight: 800, fontSize: 40, letterSpacing: 2, whiteSpace: 'nowrap', borderRadius: 8,
    }}>{stamp}</div>
  </div>
);

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
    {/* Steve, pushed in and to the right */}
    <Img src={staticFile('cover-frame.png')} style={{ position: 'absolute', width: 2880, height: 1620, left: -60, top: -170 }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(24,19,15,0.9) 0%, rgba(24,19,15,0.72) 34%, rgba(24,19,15,0) 60%)' }} />

    {/* headline */}
    <div style={{ position: 'absolute', left: 70, top: 56 }}>
      <div style={{ display: 'inline-block', background: CREAM, color: INK, fontFamily: MONT, fontWeight: 800, fontSize: 44, letterSpacing: 3, padding: '8px 22px', border: `5px solid ${INK}`, boxShadow: `8px 8px 0 ${RED}` }}>
        MY KICKSTARTERS
      </div>
      {[['FAILED...', RED], ['THEN FUNDED', SAGE]].map(([t, c], i) => (
        <div key={t} style={{
          fontFamily: BANG, fontSize: 168, lineHeight: 0.98, marginTop: i ? 0 : 18, color: c, letterSpacing: 2,
          WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 8px 0 ${INK}`,
        }}>{t}</div>
      ))}
    </div>

    {/* the two books */}
    <Book src="bite-the-dust.jpg" x={78} y={600} rot={-6} stamp="NOT FUNDED" color={RED} plate={RED} />
    <svg width={150} height={110} viewBox="0 0 150 110" style={{ position: 'absolute', left: 372, top: 735 }}>
      <path d="M8 40 H88 V12 L142 55 L88 98 V70 H8 Z" fill={CREAM} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </svg>
    <Book src="through-the-red-moon.png" x={510} y={590} rot={5} stamp="FUNDED" color="#5f8f52" plate={SAGE} />
  </AbsoluteFill>
);
