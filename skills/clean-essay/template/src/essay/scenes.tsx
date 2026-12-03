import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene, Side} from './types';
import {EASE, fitSize, Kicker, Reveal, Rule, SANS, SERIF, Source, Text, Theme, useLayout, useReveal} from './ui';
import {SetScene} from './world';

const src = (s: string) => (/^(https?:|data:)/.test(s) ? s : staticFile(s));

const Frame: React.FC<{children: React.ReactNode; center?: boolean; gap?: number; align?: 'flex-start' | 'center'}> = ({children, center = true, gap = 36, align = 'flex-start'}) => {
  const {pad, u} = useLayout();
  return (
    <AbsoluteFill style={{padding: `${pad.top}px ${pad.side}px ${pad.bottom}px`, display: 'flex', flexDirection: 'column', justifyContent: center ? 'center' : 'flex-start', alignItems: align, gap: gap * u}}>
      {children}
    </AbsoluteFill>
  );
};

const Heading: React.FC<{text?: string; T: Theme; delay?: number}> = ({text, T, delay = 0}) =>
  text ? <Text text={text} T={T} size={64} delay={delay} /> : null;

const TitleScene: React.FC<{s: Extract<Scene, {type: 'title'}>; T: Theme}> = ({s, T}) => {
  const {u, landscape} = useLayout();
  return (
    <Frame gap={30}>
      {s.kicker && <Kicker text={s.kicker} T={T} />}
      <Text text={s.title} T={T} size={fitSize(s.title, [[4, landscape ? 150 : 132], [8, landscape ? 124 : 108], [99, 96]])} delay={6} stagger={3} lineHeight={1.02} maxWidth={landscape ? 1500 : undefined} />
      <Rule T={T} width={140 * u} delay={22} />
      {s.subtitle && <Text text={s.subtitle} T={T} size={38} font={SANS} color={T.muted} delay={30} stagger={1} lineHeight={1.4} maxWidth={1100} />}
    </Frame>
  );
};

const ChapterScene: React.FC<{s: Extract<Scene, {type: 'chapter'}>; T: Theme; n: number}> = ({s, T, n}) => {
  const {u, landscape} = useLayout();
  const num = s.number ?? String(n).padStart(2, '0');
  return (
    <Frame gap={26}>
      <Reveal><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 120 * u, lineHeight: 1, color: T.accent}}>{num}</div></Reveal>
      <Rule T={T} width={(landscape ? 520 : 360) * u} color={T.rule} thick={2} delay={6} />
      {s.kicker && <Kicker text={s.kicker} T={T} color={T.muted} delay={10} />}
      <Text text={s.title} T={T} size={fitSize(s.title, [[4, 110], [8, 92], [99, 76]])} delay={12} stagger={2.5} lineHeight={1.05} maxWidth={1400} />
    </Frame>
  );
};

const StatementScene: React.FC<{s: Extract<Scene, {type: 'statement'}>; T: Theme}> = ({s, T}) => {
  const center = s.align === 'center';
  return (
    <Frame align={center ? 'center' : 'flex-start'}>
      {s.kicker && <Kicker text={s.kicker} T={T} />}
      <Text text={s.text} T={T} size={fitSize(s.text, [[8, 96], [16, 80], [28, 66], [99, 56]])} delay={6} align={center ? 'center' : 'left'} maxWidth={1450} />
    </Frame>
  );
};

const QuoteScene: React.FC<{s: Extract<Scene, {type: 'quote'}>; T: Theme}> = ({s, T}) => {
  const {u} = useLayout();
  return (
    <Frame gap={34}>
      <Reveal><div style={{fontFamily: SERIF, fontSize: 220 * u, lineHeight: 0.6, height: 100 * u, color: T.accent}}>“</div></Reveal>
      <Text text={s.quote} T={T} size={fitSize(s.quote, [[12, 82], [24, 66], [40, 56], [99, 48]])} italic delay={8} stagger={1.2} lineHeight={1.2} maxWidth={1450} />
      <Reveal delay={30}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22 * u}}>
          <div style={{width: 60 * u, height: 2 * u, background: T.text}} />
          <div style={{fontFamily: SANS, fontSize: 30 * u, color: T.text, fontWeight: 600}}>{s.who}</div>
          {s.role && <div style={{fontFamily: SANS, fontSize: 30 * u, color: T.muted}}>{s.role}</div>}
        </div>
      </Reveal>
      <Source text={s.source} T={T} />
    </Frame>
  );
};

const KenBurns: React.FC<{file: string; dur: number; pan?: string; style?: React.CSSProperties}> = ({file, dur, pan = 'in', style}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, dur], [0, 1]);
  const scale = pan === 'out' ? 1.1 - 0.08 * k : pan === 'in' ? 1.02 + 0.08 * k : 1.08;
  const tx = pan === 'left' ? 2.5 - 5 * k : pan === 'right' ? -2.5 + 5 * k : 0;
  return <Img src={src(file)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${tx}%)`, ...style}} />;
};

const ImageScene: React.FC<{s: Extract<Scene, {type: 'image'}>; T: Theme; dur: number}> = ({s, T, dur}) => {
  const {u, pad, landscape} = useLayout();
  const layout = s.layout ?? 'full';
  const r = useReveal(0, 30);
  const credit = s.credit && (
    <div style={{fontFamily: SANS, fontSize: 18 * u, color: layout === 'full' ? 'rgba(255,255,255,0.75)' : T.muted, marginTop: 10 * u}}>{s.credit}</div>
  );
  if (layout === 'full') {
    return (
      <AbsoluteFill style={{opacity: r}}>
        <KenBurns file={s.src} dur={dur} pan={s.pan} />
        {(s.caption || s.credit) && (
          <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.45) 30%, rgba(0,0,0,0) 60%)', justifyContent: 'flex-end', padding: `0 ${pad.side}px ${pad.bottom * 0.7}px`, textShadow: '0 1px 12px rgba(0,0,0,0.45)'}}>
            {s.caption && <Text text={s.caption} T={{...T, accent: '#fff'}} color="#fff" size={44} font={SANS} weight={500} delay={14} stagger={1} lineHeight={1.3} maxWidth={1300} />}
            {credit}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  }
  if (layout === 'split' && landscape) {
    return (
      <AbsoluteFill style={{flexDirection: 'row'}}>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 * u, padding: `0 ${90 * u}px 0 ${pad.side}px`}}>
          {s.text && <Text text={s.text} T={T} size={fitSize(s.text, [[12, 72], [24, 58], [99, 48]])} delay={10} />}
          {s.caption && <Text text={s.caption} T={T} size={30} font={SANS} color={T.muted} delay={24} stagger={0.8} lineHeight={1.45} />}
          {credit}
        </div>
        <div style={{width: '50%', height: '100%', overflow: 'hidden', clipPath: `inset(0 0 0 ${(1 - r) * 100}%)`}}>
          <KenBurns file={s.src} dur={dur} pan={s.pan} />
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <Frame gap={22}>
      <div style={{width: '100%', flex: 1, minHeight: 0, overflow: 'hidden', borderRadius: 8 * u, boxShadow: '0 20px 60px rgba(0,0,0,0.18)', opacity: r, transform: `translateY(${(1 - r) * 20 * u}px)`}}>
        <KenBurns file={s.src} dur={dur} pan={s.pan} />
      </div>
      {s.text && <Text text={s.text} T={T} size={52} delay={14} />}
      {s.caption && <Text text={s.caption} T={T} size={28} font={SANS} color={T.muted} delay={18} stagger={0.8} lineHeight={1.4} />}
      {credit}
    </Frame>
  );
};

const ListScene: React.FC<{s: Extract<Scene, {type: 'list'}>; T: Theme; dur: number}> = ({s, T, dur}) => {
  const {u} = useLayout();
  const {fps} = useVideoConfig();
  const step = Math.min(Math.round(1.4 * fps), Math.floor((dur - 40) / Math.max(1, s.items.length)));
  const size = s.items.length > 4 ? 40 : 48;
  return (
    <Frame gap={0}>
      <Heading text={s.title} T={T} />
      <div style={{display: 'flex', flexDirection: 'column', marginTop: s.title ? 40 * u : 0, width: '100%', maxWidth: 1500 * u}}>
        {s.items.map((it, i) => (
          <Reveal key={i} delay={12 + i * step}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 34 * u, padding: `${22 * u}px 0`, borderTop: `${2 * u}px solid ${T.rule}`}}>
              <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: size * 1.2 * u, color: T.accent, width: 60 * u, flex: 'none'}}>{i + 1}</div>
              <Text text={it} T={T} size={size} font={SANS} weight={500} delay={14 + i * step} stagger={0.8} lineHeight={1.3} />
            </div>
          </Reveal>
        ))}
      </div>
    </Frame>
  );
};

const StatScene: React.FC<{s: Extract<Scene, {type: 'stat'}>; T: Theme}> = ({s, T}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, landscape} = useLayout();
  const v = interpolate(f, [6, 6 + 1.8 * fps], [0, s.value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
  const d = s.decimals ?? 0;
  const num = s.commas === false ? v.toFixed(d) : v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
  const text = `${s.prefix ?? ''}${num}${s.suffix ?? ''}`;
  return (
    <Frame gap={24}>
      <Reveal><div style={{fontFamily: SERIF, fontSize: Math.min(landscape ? 300 : 260, 1900 / Math.max(3, text.length)) * u, lineHeight: 1, color: T.accent, fontVariantNumeric: 'tabular-nums'}}>{text}</div></Reveal>
      <Rule T={T} width={140 * u} color={T.rule} thick={2} delay={16} />
      <Text text={s.label} T={T} size={fitSize(s.label, [[8, 56], [16, 46], [99, 38]])} font={SANS} weight={500} delay={24} stagger={1} lineHeight={1.3} maxWidth={1300} />
      <Source text={s.source} T={T} delay={44} />
    </Frame>
  );
};

const BarsScene: React.FC<{s: Extract<Scene, {type: 'bars'}>; T: Theme}> = ({s, T}) => {
  const f = useCurrentFrame();
  const {u, landscape} = useLayout();
  const max = Math.max(...s.items.map((i) => i.value), 1);
  const labelW = landscape ? 360 : 260;
  const dec = s.decimals ?? (s.items.some((i) => i.value % 1) ? (s.prefix === '$' ? 2 : 1) : 0);
  return (
    <Frame gap={0}>
      <Heading text={s.title} T={T} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 22 * u, marginTop: 44 * u, width: '100%', maxWidth: 1500 * u}}>
        {s.items.map((it, i) => {
          const d = 14 + i * 6;
          const g = interpolate(f, [d, d + 36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
          const hi = s.highlight === i;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 28 * u, opacity: Math.min(1, g * 3)}}>
              <div style={{width: labelW * u, flex: 'none', fontFamily: SANS, fontSize: 30 * u, fontWeight: hi ? 600 : 500, color: hi ? T.text : T.muted, textAlign: 'right'}}>{it.label}</div>
              <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 18 * u}}>
                <div style={{height: 34 * u, width: `${(it.value / max) * 82 * g}%`, background: hi || s.highlight === undefined ? T.accent : T.muted, opacity: hi || s.highlight === undefined ? 1 : 0.45, borderRadius: 3 * u}} />
                <div style={{fontFamily: SANS, fontSize: 28 * u, fontWeight: 600, color: T.text, opacity: g, fontVariantNumeric: 'tabular-nums'}}>
                  {s.prefix ?? ''}{(it.value * g).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec})}{s.suffix ?? ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 34 * u}}><Source text={s.source} T={T} delay={50} /></div>
    </Frame>
  );
};

const TimelineScene: React.FC<{s: Extract<Scene, {type: 'timeline'}>; T: Theme; dur: number}> = ({s, T, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, landscape} = useLayout();
  const n = s.events.length;
  const step = Math.min(Math.round(1.6 * fps), Math.floor((dur - 40) / Math.max(1, n)));
  const line = interpolate(f, [10, 10 + step * n], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dot = (i: number) => {
    const r = interpolate(f, [12 + i * step, 24 + i * step], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
    return <div style={{width: 22 * u, height: 22 * u, borderRadius: '50%', background: T.bg, border: `${4 * u}px solid ${T.accent}`, transform: `scale(${r})`, flex: 'none'}} />;
  };
  if (landscape) {
    return (
      <Frame gap={0}>
        <Heading text={s.title} T={T} />
        <div style={{position: 'relative', display: 'flex', gap: 40 * u, marginTop: 70 * u, width: '100%'}}>
          <div style={{position: 'absolute', left: 0, top: 9 * u, height: 2 * u, width: `${line}%`, background: T.rule}} />
          {s.events.map((e, i) => (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 22 * u, zIndex: 1}}>
              {dot(i)}
              <Reveal delay={14 + i * step}><div style={{fontFamily: SERIF, fontSize: 60 * u, color: T.text, lineHeight: 1}}>{e.year}</div></Reveal>
              <Text text={e.text} T={T} size={n > 4 ? 26 : 30} font={SANS} color={T.muted} delay={18 + i * step} stagger={0.6} lineHeight={1.4} />
            </div>
          ))}
        </div>
      </Frame>
    );
  }
  return (
    <Frame gap={0}>
      <Heading text={s.title} T={T} />
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 48 * u, marginTop: 50 * u}}>
        <div style={{position: 'absolute', left: 10 * u, top: 10 * u, width: 2 * u, height: `${line}%`, background: T.rule}} />
        {s.events.map((e, i) => (
          <div key={i} style={{display: 'flex', gap: 36 * u, zIndex: 1}}>
            {dot(i)}
            <div style={{display: 'flex', flexDirection: 'column', gap: 8 * u, marginTop: -10 * u}}>
              <Reveal delay={14 + i * step}><div style={{fontFamily: SERIF, fontSize: 60 * u, color: T.text, lineHeight: 1}}>{e.year}</div></Reveal>
              <Text text={e.text} T={T} size={34} font={SANS} color={T.muted} delay={18 + i * step} stagger={0.6} lineHeight={1.4} />
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
};

const SideCol: React.FC<{side: Side; T: Theme; delay: number}> = ({side, T, delay}) => {
  const {u} = useLayout();
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 22 * u}}>
      <Kicker text={side.label} T={T} delay={delay} />
      {side.src && (
        <Reveal delay={delay + 4}><Img src={src(side.src)} style={{width: '100%', height: 340 * u, objectFit: 'cover', borderRadius: 6 * u}} /></Reveal>
      )}
      {side.text && <Text text={side.text} T={T} size={fitSize(side.text, [[10, 50], [20, 42], [99, 36]])} delay={delay + 8} stagger={1} lineHeight={1.25} />}
    </div>
  );
};

const CompareScene: React.FC<{s: Extract<Scene, {type: 'compare'}>; T: Theme}> = ({s, T}) => {
  const {u, landscape} = useLayout();
  const r = useReveal(14, 30);
  return (
    <Frame gap={0}>
      <Heading text={s.title} T={T} />
      <div style={{display: 'flex', flexDirection: landscape ? 'row' : 'column', gap: 70 * u, marginTop: s.title ? 60 * u : 0, width: '100%', alignItems: 'stretch'}}>
        <SideCol side={s.left} T={T} delay={6} />
        <div style={landscape ? {width: 2 * u, background: T.rule, transform: `scaleY(${r})`, transformOrigin: 'top'} : {height: 2 * u, background: T.rule, transform: `scaleX(${r})`, transformOrigin: 'left'}} />
        <SideCol side={s.right} T={T} delay={18} />
      </div>
    </Frame>
  );
};

const DefinitionScene: React.FC<{s: Extract<Scene, {type: 'definition'}>; T: Theme}> = ({s, T}) => {
  const {u} = useLayout();
  return (
    <Frame gap={22}>
      <Text text={s.term} T={T} size={fitSize(s.term, [[2, 140], [4, 110], [99, 88]])} delay={4} stagger={3} lineHeight={1} />
      <Reveal delay={14}>
        <div style={{display: 'flex', gap: 24 * u, fontFamily: SANS, fontSize: 30 * u, color: T.muted}}>
          {s.phonetic && <span>{s.phonetic}</span>}
          {s.kind && <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 36 * u, color: T.accent}}>{s.kind}</span>}
        </div>
      </Reveal>
      <Rule T={T} width={600 * u} color={T.rule} thick={2} delay={18} />
      <Text text={s.meaning} T={T} size={fitSize(s.meaning, [[12, 52], [24, 44], [99, 38]])} font={SANS} delay={26} stagger={0.8} lineHeight={1.4} maxWidth={1300} />
    </Frame>
  );
};

export const LowerThird: React.FC<{s: Extract<Scene, {type: 'lowerthird'}>; T: Theme; dur: number; solid?: boolean}> = ({s, T, dur}) => {
  const f = useCurrentFrame();
  const {u, pad} = useLayout();
  const inR = interpolate(f, [0, 24], [0, 1], {extrapolateRight: 'clamp', easing: EASE});
  const outR = interpolate(f, [dur - 18, dur - 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
  const r = inR * (1 - outR);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', padding: `0 ${pad.side * 0.6}px ${110 * u}px`}}>
      <div style={{display: 'flex', alignItems: 'stretch', gap: 22 * u, opacity: r, transform: `translateX(${(1 - r) * -30 * u}px)`}}>
        <div style={{width: 5 * u, background: T.accent, transform: `scaleY(${inR})`, transformOrigin: 'bottom'}} />
        <div style={{background: 'rgba(20,21,23,0.78)', padding: `${16 * u}px ${28 * u}px`, borderRadius: 4 * u, clipPath: `inset(0 ${(1 - inR) * 100}% 0 0)`}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40 * u, color: '#fff'}}>{s.name}</div>
          {s.title && <div style={{fontFamily: SANS, fontSize: 26 * u, color: 'rgba(255,255,255,0.75)', marginTop: 4 * u}}>{s.title}</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EndScene: React.FC<{s: Extract<Scene, {type: 'end'}>; T: Theme}> = ({s, T}) => (
  <Frame gap={34}>
    <Text text={s.text} T={T} size={fitSize(s.text, [[8, 96], [16, 80], [99, 64]])} delay={6} maxWidth={1450} />
    {s.cta && (
      <>
        <Rule T={T} width={140} delay={30} />
        <Text text={s.cta} T={T} size={34} font={SANS} color={T.muted} delay={36} stagger={1} />
      </>
    )}
  </Frame>
);

export const SceneView: React.FC<{scene: Scene; T: Theme; dur: number; chapterN: number}> = ({scene: s, T, dur, chapterN}) => {
  switch (s.type) {
    case 'title': return <TitleScene s={s} T={T} />;
    case 'chapter': return <ChapterScene s={s} T={T} n={chapterN} />;
    case 'statement': return <StatementScene s={s} T={T} />;
    case 'quote': return <QuoteScene s={s} T={T} />;
    case 'image': return <ImageScene s={s} T={T} dur={dur} />;
    case 'list': return <ListScene s={s} T={T} dur={dur} />;
    case 'stat': return <StatScene s={s} T={T} />;
    case 'bars': return <BarsScene s={s} T={T} />;
    case 'timeline': return <TimelineScene s={s} T={T} dur={dur} />;
    case 'compare': return <CompareScene s={s} T={T} />;
    case 'definition': return <DefinitionScene s={s} T={T} />;
    case 'lowerthird': return <LowerThird s={s} T={T} dur={dur} />;
    case 'end': return <EndScene s={s} T={T} />;
    case 'set': return <SetScene s={s} T={T} dur={dur} />;
  }
};
