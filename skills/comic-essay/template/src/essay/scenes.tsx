import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene, Side} from './types';
import {Badge, Burst, CaptionBox, fitSize, INK, Kicker, LETTER, Panel, Theme, TITLE, BODY, useLayout, Words, usePop} from './ui';

const src = (s: string) => (/^(https?:|data:)/.test(s) ? s : staticFile(s));

const Safe: React.FC<{children: React.ReactNode; center?: boolean; gap?: number}> = ({children, center = true, gap = 40}) => {
  const {pad, u} = useLayout();
  return (
    <AbsoluteFill style={{padding: `${pad.top}px ${pad.side}px ${pad.bottom}px`, display: 'flex', flexDirection: 'column', justifyContent: center ? 'center' : 'flex-start', gap: gap * u}}>
      {children}
    </AbsoluteFill>
  );
};

const TitleScene: React.FC<{s: Extract<Scene, {type: 'title'}>; T: Theme}> = ({s, T}) => {
  const {u, portrait} = useLayout();
  const p = usePop(6, {damping: 10, stiffness: 140});
  const size = fitSize(s.title, [[3, portrait ? 200 : 190], [6, portrait ? 160 : 150], [10, 124], [99, 100]]);
  return (
    <>
      <AbsoluteFill><Burst T={T} size={(portrait ? 1500 : 1300) * u} delay={0} /></AbsoluteFill>
      <Safe>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 * u, textAlign: 'center'}}>
          {s.kicker && <CaptionBox text={s.kicker} delay={2} size={38} />}
          <div style={{
            fontFamily: TITLE, fontSize: size * u, lineHeight: 0.95, color: T.text === INK ? INK : '#fff', letterSpacing: 2 * u,
            WebkitTextStroke: `${3 * u}px ${INK}`, paintOrder: 'stroke fill', textShadow: `${8 * u}px ${8 * u}px 0 ${INK}`,
            transform: `scale(${interpolate(p, [0, 1], [1.7, 1])}) rotate(${interpolate(p, [0, 1], [-8, -3])}deg)`, opacity: Math.min(1, p * 2),
          }}>
            {s.title}
          </div>
          {s.subtitle && (
            <div style={{background: T.bg, padding: `${10 * u}px ${24 * u}px`, border: `${4 * u}px solid ${INK}`}}>
              <Words text={s.subtitle} T={T} size={46} weight={800} delay={22} stagger={2} align="center" />
            </div>
          )}
        </div>
      </Safe>
    </>
  );
};

const StatementScene: React.FC<{s: Extract<Scene, {type: 'statement'}>; T: Theme}> = ({s, T}) => {
  const size = fitSize(s.text, [[6, 124], [12, 100], [20, 82], [32, 68], [99, 58]]);
  return (
    <Safe>
      {s.kicker && <Kicker text={s.kicker} T={T} />}
      <Words text={s.text} T={T} size={size} delay={6} />
    </Safe>
  );
};

const QuoteScene: React.FC<{s: Extract<Scene, {type: 'quote'}>; T: Theme}> = ({s, T}) => {
  const {u} = useLayout();
  const size = fitSize(s.quote, [[12, 76], [22, 62], [35, 52], [99, 44]]);
  const p = usePop(4);
  return (
    <Safe gap={70}>
      <div style={{position: 'relative', transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2), transformOrigin: '20% 100%'}}>
        <div style={{background: '#fff', border: `${6 * u}px solid ${INK}`, borderRadius: 60 * u, padding: `${50 * u}px ${56 * u}px`, boxShadow: `${12 * u}px ${12 * u}px 0 ${INK}`}}>
          <Words text={`“${s.quote}”`} T={{...T, text: INK}} size={size} font={LETTER} weight={700} upper delay={12} stagger={2} lineHeight={1.22} />
        </div>
        <svg width={120 * u} height={110 * u} viewBox="0 0 120 110" style={{position: 'absolute', left: 90 * u, bottom: -96 * u}}>
          <path d="M8 0 L30 100 L80 0" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x="0" y="-8" width="100" height="14" fill="#fff" />
        </svg>
      </div>
      <div style={{paddingLeft: 200 * u}}>
        <CaptionBox text={`— ${s.who}${s.role ? `, ${s.role}` : ''}`} delay={20} size={36} />
      </div>
    </Safe>
  );
};

const ImageScene: React.FC<{s: Extract<Scene, {type: 'image'}>; T: Theme; dur: number}> = ({s, dur}) => {
  const f = useCurrentFrame();
  const {u, portrait, landscape} = useLayout();
  const k = interpolate(f, [0, dur], [0, 1], {easing: Easing.inOut(Easing.sin)});
  const pan = s.pan ?? 'in';
  const scale = pan === 'out' ? 1.22 - 0.16 * k : pan === 'in' ? 1.06 + 0.16 * k : 1.15;
  const tx = pan === 'left' ? 4 - 8 * k : pan === 'right' ? -4 + 8 * k : 0;
  return (
    <Safe gap={50}>
      <Panel tilt={-1} style={{height: (portrait ? 960 : landscape ? 640 : 620) * u, width: '100%'}}>
        <Img src={src(s.src)} style={{width: '100%', height: '100%', objectFit: s.fit ?? 'cover', transform: `scale(${scale}) translateX(${tx}%)`}} />
        {s.credit && (
          <div style={{position: 'absolute', right: 12 * u, bottom: 10 * u, fontFamily: BODY, fontWeight: 700, fontSize: 20 * u, color: '#fff', textShadow: '0 1px 3px #000'}}>{s.credit}</div>
        )}
      </Panel>
      {s.caption && <div><CaptionBox text={s.caption} delay={14} size={fitSize(s.caption, [[10, 46], [20, 40], [99, 34]])} style={{marginTop: -110 * u, marginLeft: 30 * u, maxWidth: '88%'}} /></div>}
    </Safe>
  );
};

const ListScene: React.FC<{s: Extract<Scene, {type: 'list'}>; T: Theme; dur: number}> = ({s, T, dur}) => {
  const {u} = useLayout();
  const {fps} = useVideoConfig();
  const step = Math.min(Math.round(1.6 * fps), Math.floor((dur - 30) / Math.max(1, s.items.length)));
  const size = s.items.length > 4 ? 42 : 52;
  return (
    <Safe gap={34}>
      {s.title && <Words text={s.title} T={T} size={84} font={TITLE} weight={400} delay={0} stagger={2} />}
      {s.items.map((it, i) => (
        <Panel key={i} delay={14 + i * step} from="left" tilt={i % 2 ? 0.6 : -0.6} style={{padding: `${22 * u}px ${28 * u}px`, display: 'flex', alignItems: 'center', gap: 26 * u}}>
          <Badge n={i + 1} T={T} size={78} delay={18 + i * step} />
          <Words text={it} T={{...T, text: INK}} size={size} weight={800} delay={20 + i * step} stagger={1} />
        </Panel>
      ))}
    </Safe>
  );
};

const StatScene: React.FC<{s: Extract<Scene, {type: 'stat'}>; T: Theme}> = ({s, T}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, portrait} = useLayout();
  const v = interpolate(f, [8, 8 + 1.4 * fps], [0, s.value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const d = s.decimals ?? 0;
  const num = s.commas === false ? v.toFixed(d) : v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
  const text = `${s.prefix ?? ''}${num}${s.suffix ?? ''}`;
  const size = Math.min(portrait ? 300 : 280, (portrait ? 1500 : 2000) / Math.max(3, text.length));
  return (
    <>
      <AbsoluteFill style={{top: portrait ? -180 * u : -60 * u}}><Burst T={T} size={(portrait ? 1100 : 900) * u} delay={2} /></AbsoluteFill>
      <Safe gap={60}>
        <div style={{textAlign: 'center', fontFamily: TITLE, fontSize: size * u, color: T.accent, lineHeight: 1, WebkitTextStroke: `${5 * u}px ${INK}`, paintOrder: 'stroke fill', textShadow: `${10 * u}px ${10 * u}px 0 ${INK}`}}>
          {text}
        </div>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <div style={{background: '#fff', border: `${5 * u}px solid ${INK}`, padding: `${20 * u}px ${30 * u}px`, boxShadow: `${10 * u}px ${10 * u}px 0 ${INK}`, maxWidth: '90%'}}>
            <Words text={s.label} T={{...T, text: INK}} size={fitSize(s.label, [[8, 54], [16, 46], [99, 38]])} weight={800} delay={30} stagger={2} align="center" />
          </div>
        </div>
      </Safe>
    </>
  );
};

const TimelineScene: React.FC<{s: Extract<Scene, {type: 'timeline'}>; T: Theme; dur: number}> = ({s, T, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, landscape} = useLayout();
  const n = s.events.length;
  const step = Math.min(Math.round(1.8 * fps), Math.floor((dur - 30) / Math.max(1, n)));
  const line = interpolate(f, [8, 8 + step * n], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const textSize = n > 4 ? 36 : 42;
  if (landscape) {
    return (
      <Safe gap={60}>
        {s.title && <Words text={s.title} T={T} size={80} font={TITLE} weight={400} stagger={2} />}
        <div style={{position: 'relative', display: 'flex', justifyContent: 'space-between', gap: 30 * u}}>
          <div style={{position: 'absolute', left: 0, top: 44 * u, height: 10 * u, width: `${line}%`, background: INK}} />
          {s.events.map((e, i) => (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 20 * u, zIndex: 1}}>
              <Badge n={'★'} T={T} size={96} delay={10 + i * step} />
              <Words text={e.year} T={T} size={70} font={TITLE} weight={400} delay={12 + i * step} />
              <Words text={e.text} T={T} size={textSize} weight={800} delay={16 + i * step} stagger={1} />
            </div>
          ))}
        </div>
      </Safe>
    );
  }
  return (
    <Safe gap={40}>
      {s.title && <Words text={s.title} T={T} size={84} font={TITLE} weight={400} stagger={2} />}
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 46 * u, paddingLeft: 10 * u}}>
        <div style={{position: 'absolute', left: 44 * u, top: 20 * u, width: 10 * u, height: `${line}%`, background: INK}} />
        {s.events.map((e, i) => (
          <div key={i} style={{display: 'flex', gap: 34 * u, alignItems: 'flex-start', zIndex: 1}}>
            <Badge n={'★'} T={T} size={80} delay={10 + i * step} />
            <div style={{display: 'flex', flexDirection: 'column', gap: 6 * u}}>
              <Words text={e.year} T={T} size={68} font={TITLE} weight={400} delay={12 + i * step} />
              <Words text={e.text} T={T} size={textSize} weight={800} delay={16 + i * step} stagger={1} />
            </div>
          </div>
        ))}
      </div>
    </Safe>
  );
};

const SidePanel: React.FC<{side: Side; T: Theme; delay: number; from: 'left' | 'right'; tilt: number; tall: number}> = ({side, T, delay, from, tilt, tall}) => {
  const {u, portrait} = useLayout();
  const k = portrait ? 1.3 : 1;
  return (
    <Panel delay={delay} from={from} tilt={tilt} style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
      <div style={{background: T.accent, color: T.onAccent, fontFamily: TITLE, fontSize: 64 * u, padding: `${10 * u}px ${24 * u}px`, borderBottom: `${6 * u}px solid ${INK}`, letterSpacing: 2 * u}}>{side.label}</div>
      {side.src && <Img src={src(side.src)} style={{width: '100%', height: tall * u, objectFit: 'cover', borderBottom: `${6 * u}px solid ${INK}`}} />}
      {side.text && (
        <div style={{padding: `${24 * u}px ${28 * u}px`}}>
          <Words text={side.text} T={{...T, text: INK}} size={fitSize(side.text, [[10, 44], [20, 38], [99, 32]]) * k} weight={800} delay={delay + 10} stagger={1} />
        </div>
      )}
    </Panel>
  );
};

const CompareScene: React.FC<{s: Extract<Scene, {type: 'compare'}>; T: Theme}> = ({s, T}) => {
  const {u, landscape} = useLayout();
  const vs = usePop(22, {damping: 9, stiffness: 160});
  return (
    <Safe gap={40}>
      {s.title && <Words text={s.title} T={T} size={84} font={TITLE} weight={400} stagger={2} />}
      <div style={{position: 'relative', display: 'flex', flexDirection: landscape ? 'row' : 'column', gap: (landscape ? 150 : 130) * u}}>
        <SidePanel side={s.left} T={T} delay={4} from="left" tilt={-1} tall={landscape ? 340 : 360} />
        <SidePanel side={s.right} T={T} delay={14} from="right" tilt={1} tall={landscape ? 340 : 360} />
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 170 * u, height: 170 * u, transform: `translate(-50%,-50%) scale(${vs}) rotate(-8deg)`, zIndex: 2}}>
          <Burst T={T} size={170 * u} delay={22} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITLE, fontSize: 70 * u, color: INK}}>VS</div>
        </div>
      </div>
    </Safe>
  );
};

const EndScene: React.FC<{s: Extract<Scene, {type: 'end'}>; T: Theme}> = ({s, T}) => {
  const {u} = useLayout();
  return (
    <>
      <AbsoluteFill style={{opacity: 0.6}}><Burst T={T} size={1600 * u} delay={0} /></AbsoluteFill>
      <Safe gap={60}>
        <Panel tilt={-1.5} style={{padding: `${44 * u}px ${48 * u}px`}}>
          <Words text={s.text} T={{...T, text: INK}} size={fitSize(s.text, [[6, 110], [12, 88], [20, 70], [99, 58]])} font={TITLE} weight={400} delay={8} stagger={3} lineHeight={1.02} />
        </Panel>
        {s.cta && <div><CaptionBox text={s.cta} delay={30} size={40} /></div>}
      </Safe>
    </>
  );
};

export const SceneView: React.FC<{scene: Scene; T: Theme; dur: number}> = ({scene: s, T, dur}) => {
  switch (s.type) {
    case 'title': return <TitleScene s={s} T={T} />;
    case 'statement': return <StatementScene s={s} T={T} />;
    case 'quote': return <QuoteScene s={s} T={T} />;
    case 'image': return <ImageScene s={s} T={T} dur={dur} />;
    case 'list': return <ListScene s={s} T={T} dur={dur} />;
    case 'stat': return <StatScene s={s} T={T} />;
    case 'timeline': return <TimelineScene s={s} T={T} dur={dur} />;
    case 'compare': return <CompareScene s={s} T={T} />;
    case 'end': return <EndScene s={s} T={T} />;
  }
};
