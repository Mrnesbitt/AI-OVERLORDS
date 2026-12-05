import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Cover, EndCard, Pops, Stat, Tag, RED } from './Edit';
import FT from './full.json';
import { Spot } from './Spot';

// Full-length edit of the Kickstarter talk, cut from public/full.mp4 (the clean SDR copy).
const SAGE = '#9dbb8a', MUSTARD = '#dcae55';
type Seg = (typeof FT.segments)[number];

/** output frame for a moment in the source recording (a moment inside a removed pause maps to the next shot) */
const at = (t: number) => {
  for (const s of FT.segments) {
    if (t < s.in) return s.from;
    if (t < s.out) return s.from + Math.round((t - s.in) * 30);
  }
  return FT.endFrom;
};

const Clip: React.FC<{ s: Seg }> = ({ s }) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, s.frames], [0, 0.02]);
  const vol = (fr: number) => Math.min(1, (fr + 1) / 2, (s.frames - fr) / 2); // 2-frame fades: no clicks at cuts
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: 'black' }}>
      <OffthreadVideo
        src={staticFile(`full/${s.id}.mp4`)}
        volume={vol}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.zoom + drift})`, transformOrigin: '50% 32%' }}
      />
    </AbsoluteFill>
  );
};

// [start, end] in source seconds, and what to show
type Ov = [number, number, (d: number) => React.ReactNode];
const OVERLAYS: Ov[] = [
  [2.0, 6.5, (d) => <Tag top="Simple but Complex" main="STEVE" dur={d} />],
  [8.9, 13.2, (d) => <Pops dur={d} words={[{ text: "LET'S TALK", at: 0 }, { text: 'KICKSTARTER', at: 16, color: SAGE }]} />],
  [15.0, 17.3, (d) => <Pops dur={d} words={[{ text: 'FAILURES', at: 0, color: RED }, { text: '& SUCCESSES', at: 30, color: SAGE }]} />],
  // Kickstarter #1
  [43.9, 64.5, (d) => <Cover src="bite-the-dust.jpg" label="Bite the Dust" dur={d} stamp={{ text: 'NOT FUNDED', at: at(62.0) - at(43.9), color: RED }} />],
  [48.3, 53.6, (d) => <Tag top="Shameless plug" main="SIMPLEBUTCOMPLEX.COM" dur={d} />],
  [84.3, 95.0, (d) => <Stat dur={d} second={at(90.9) - at(84.3)} />],
  [137.5, 142.5, (d) => <Tag top="Nobody talks about this" main="IT'S EMOTIONAL" dur={d} />],
  [152.9, 157.0, (d) => <Pops dur={d} words={[{ text: '$10K', at: 0 }, { text: '$20K', at: 12 }, { text: '$30K', at: 24, color: SAGE }]} />],
  [157.2, 161.0, (d) => <Tag top="Me" main="NOT EVEN HALF..." dur={d} />],
  [168.1, 171.5, (d) => <Pops dur={d} words={[{ text: 'DRAWING BOARD', at: 0, color: MUSTARD }]} />],
  [179.7, 184.0, (d) => <Pops dur={d} words={[{ text: '~1,000 FOLLOWERS', at: 0 }]} />],
  [241.9, 247.0, (d) => <Tag top="Lesson" main="BE INTENTIONAL" dur={d} />],
  // Kickstarter #2
  [274.7, 281.0, (d) => <Pops dur={d} words={[{ text: 'PRE-SAVES', at: 0 }, { text: 'PRE-LAUNCH', at: Math.round((278.0 - 274.7) * 30), color: SAGE }]} />],
  [289.8, 296.0, (d) => <Tag top="Biggest lesson" main="HAVE A FINISHED PRODUCT" dur={d} />],
  [318.5, 322.5, (d) => <Pops dur={d} words={[{ text: 'TANGIBLE.', at: 0, color: MUSTARD }]} />],
  [326.2, 330.0, (d) => <Pops dur={d} words={[{ text: 'SHOW UP', at: 0 }, { text: '& SHOW OUT', at: 34, color: SAGE }]} />],
  [353.6, 359.0, (d) => <Tag top="The rule" main="FINISH THE BOOK FIRST" dur={d} />],
  [402.7, 407.5, (d) => <Tag top="Lesson" main="SET THE GOAL LOW" dur={d} />],
  [407.7, 421.0, (d) => <Cover src="through-the-red-moon.png" label="Through the Red Moon" side="left" dur={d} stamp={{ text: 'FUNDED', at: at(415.0) - at(407.7), color: '#5f8f52' }} />],
  [459.7, 463.0, (d) => <Pops dur={d} words={[{ text: 'DELIVER.', at: 0, color: MUSTARD }]} />],
  [474.3, 476.3, (d) => <Pops dur={d} words={[{ text: 'GOT IT RIGHT', at: 0, color: SAGE }]} />],
  // advice
  [485.8, 492.0, (d) => <Tag top="Tip #1" main="BE REAL WITH YOURSELF" dur={d} />],
  [515.0, 520.0, (d) => <Tag top="Tip #2" main="BE CALCULATED" dur={d} />],
  [528.9, 533.5, (d) => <Tag top="My story" main="MOSTLY FAILURES" dur={d} />],
  [542.6, 546.5, (d) => <Pops dur={d} words={[{ text: 'PART OF THE PROCESS', at: 0 }]} />],
  // what's next
  [567.0, 580.0, (d) => <Cover src="gems-journeys-3.png" label="Gems & Journeys · Ch. 3" dur={d} />],
  [582.1, 588.0, (d) => <Tag top="Next Kickstarter" main="VOLUME 1" dur={d} />],
  [602.4, 606.5, (d) => <Pops dur={d} words={[{ text: 'FIRST HARDCOVER', at: 0, color: MUSTARD }]} />],
  [624.1, 630.0, (d) => <Tag top="Volume 1" main="NEW COVER + REDRAWN PAGES" dur={d} />],
  [637.5, 647.0, (d) => <Tag top="Join the email list" main="SIMPLEBUTCOMPLEX.COM" dur={d} />],
  [672.8, 677.5, (d) => <Pops dur={d} words={[{ text: 'WHAT', at: 0 }, { text: 'WHY', at: 36 }, { text: 'HOW', at: 72, color: SAGE }]} />],

  // spot graphics on the wall, matching the point being made
  [24.0, 28.5, (d) => <Spot name="compass" label="Going forward" dur={d} plate={SAGE} />],
  [76.4, 81.0, (d) => <Spot name="target" label="Goal too high" dur={d} />],
  [97.8, 102.5, (d) => <Spot name="megaphone" label="Marketing?" dur={d} plate={MUSTARD} />],
  [118.2, 123.0, (d) => <Spot name="scribble" label="All over the place" dur={d} />],
  [141.5, 146.0, (d) => <Spot name="heart" label="It's your baby" dur={d} />],
  [202.8, 208.0, (d) => <Spot name="people" label="Follower ≠ buyer" dur={d} plate={SAGE} />],
  [236.4, 241.2, (d) => <Spot name="calendar" label="365-day plan?" dur={d} plate={MUSTARD} />],
  [281.2, 285.8, (d) => <Spot name="trail" label="Build it slowly" dur={d} plate={SAGE} />],
  [304.9, 310.0, (d) => <Spot name="phone" label="Just pictures" dur={d} />],
  [339.8, 345.0, (d) => <Spot name="pencil" label="Write · draw · publish" dur={d} plate={MUSTARD} />],
  [370.3, 375.0, (d) => <Spot name="spines" label="Indie comics fans" dur={d} plate={SAGE} />],
  [384.5, 389.5, (d) => <Spot name="box" label="Ships right away" dur={d} />],
  [449.4, 454.0, (d) => <Spot name="book" label="Get it read" dur={d} plate={MUSTARD} />],
  [498.5, 503.0, (d) => <Spot name="dominoes" label="No magic formula" dur={d} plate={SAGE} />],
  [548.2, 553.0, (d) => <Spot name="checklist" label="Have a plan" dur={d} />],
  [588.8, 594.5, (d) => <Spot name="volume" label="Issues → volume" dur={d} plate={MUSTARD} />],
  [597.6, 601.8, (d) => <Spot name="standing" label="Bookstore shelves" dur={d} plate={SAGE} />],
  [612.9, 617.5, (d) => <Spot name="three" label="3 books in 1" dur={d} />],
  [648.3, 653.0, (d) => <Spot name="bulb" label="Your ideas" dur={d} plate={MUSTARD} />],
  [690.2, 695.0, (d) => <Spot name="pencil" label="Back to drawing" dur={d} />],
];

export const Full: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: 'black' }}>
    {FT.segments.map((s) => (
      <Sequence key={s.id} from={s.from} durationInFrames={s.frames}><Clip s={s} /></Sequence>
    ))}
    {/* part titles, lower left, 4.5 s */}
    {FT.chapters.map((c) => {
      const f0 = at(c.t);
      return <Sequence key={c.main} from={f0} durationInFrames={135} layout="none"><Tag top={c.top} main={c.main} dur={135} /></Sequence>;
    })}
    {OVERLAYS.map(([a, b, el], i) => {
      const f0 = at(a), f1 = at(b);
      return f1 > f0 ? <Sequence key={i} from={f0} durationInFrames={f1 - f0} layout="none">{el(f1 - f0)}</Sequence> : null;
    })}
    <Sequence from={FT.endFrom} durationInFrames={FT.endFrames}><EndCard dur={FT.endFrames} /></Sequence>
  </AbsoluteFill>
);
