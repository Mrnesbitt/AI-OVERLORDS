import React from 'react';
import {AbsoluteFill, Html5Audio, Img, staticFile, useVideoConfig} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {clockWipe} from '@remotion/transitions/clock-wipe';
import {Scene, sceneFrames, Transition, transitionFrames, transitionKind, Video} from './types';
import {SceneView} from './scenes';
import {makeTheme, SANS, Theme, useLayout} from './ui';
import {iris, PaperGrain, PosterCardBg, pull, PaletteName} from './poster';

const CARD_PALETTES: PaletteName[] = ['dusk', 'harbor', 'dawn', 'noon'];
const Shell: React.FC<{scene: Scene; T: Theme; dur: number; chapterN: number; label?: string; bg: string; idx: number; logo?: string}> = ({scene, T, dur, chapterN, label, bg, idx, logo}) => {
  const {u, pad} = useLayout();
  const posterCard = T.look === 'poster' && !['set', 'chapter', 'title', 'end', 'lowerthird', 'send'].includes(scene.type) && !(scene.type === 'image' && (scene.layout ?? 'full') === 'full') && !(scene.type === 'covers' && scene.hero);
  return (
    <AbsoluteFill style={{background: bg}}>
      {posterCard && <PosterCardBg T={T} palette={CARD_PALETTES[idx % CARD_PALETTES.length]} />}
      <SceneView scene={scene} T={T} dur={dur} chapterN={chapterN} logo={logo} />
      {label && (
        <div style={{position: 'absolute', left: pad.side, top: pad.top * 0.42, fontFamily: T.sans, fontWeight: 500, fontSize: 22 * u, letterSpacing: 3 * u, color: T.muted, textTransform: 'uppercase'}}>
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
};

const ChannelBug: React.FC<{text: string; T: Theme; logo?: string}> = ({text, T, logo}) => {
  const {u, pad} = useLayout();
  return (
    <div style={{position: 'absolute', right: pad.side * 0.55, top: pad.top * 0.38, display: 'flex', alignItems: 'center', gap: 10 * u, padding: `${8 * u}px ${16 * u}px`, background: 'rgba(255,253,248,0.82)', borderRadius: 40 * u, fontFamily: T.sans, fontWeight: 600, fontSize: 20 * u, letterSpacing: 2.5 * u, color: '#2a2723', textTransform: 'uppercase'}}>
      {logo ? <Img src={staticFile(logo)} style={{width: 34 * u, height: 34 * u, margin: `${-4 * u}px 0 ${-4 * u}px ${-8 * u}px`, borderRadius: '50%', background: '#fff'}} /> : <div style={{width: 10 * u, height: 10 * u, borderRadius: '50%', background: T.accent}} />}
      {text}
    </div>
  );
};

const presentation = (kind: Transition, width: number, height: number, T: Theme) => {
  switch (kind) {
    case 'pull': return pull('#2b2118');
    case 'iris': return iris(width, height, T.look === 'poster' ? '#2b2118' : T.accent);
    case 'slide': return slide({direction: 'from-right'});
    case 'whip': return slide({direction: 'from-right'});
    case 'wipe': return wipe({direction: 'from-left'});
    case 'clock': return clockWipe({width, height});
    case 'fade':
    default: return fade();
  }
};

export const Essay: React.FC<{video: Video}> = ({video}) => {
  const {width, height} = useVideoConfig();
  const T: Theme = {...makeTheme(video.theme, video.accent, video.look), channel: video.channel};
  const bg = video.transparent ? 'transparent' : T.bg;
  let chapterN = 0;
  let chapterLabel: string | undefined;
  const items: React.ReactNode[] = [];
  video.scenes.forEach((s, i) => {
    const d = sceneFrames(s);
    if (s.type === 'chapter') {
      chapterN += 1;
      chapterLabel = `${s.number ?? String(chapterN).padStart(2, '0')} · ${s.title.replace(/\*/g, '')}`;
    }
    const showLabel = video.chapterLabel !== false && !['chapter', 'title', 'end', 'lowerthird', 'set', 'send', 'sources'].includes(s.type) && !(s.type === 'image' && (s.layout ?? 'full') === 'full') && !(s.type === 'covers' && s.hero);
    if (i > 0) {
      const kind = transitionKind(video, s);
      if (kind !== 'none') {
        items.push(<TransitionSeries.Transition key={`t${i}`} presentation={presentation(kind, width, height, T)} timing={linearTiming({durationInFrames: transitionFrames(kind)})} />);
      }
    }
    items.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d} name={`${i + 1}. ${s.type}`}>
        <Shell scene={s} T={T} dur={d} chapterN={chapterN} label={showLabel ? chapterLabel : undefined} bg={bg} idx={i} logo={video.logo} />
      </TransitionSeries.Sequence>,
    );
  });
  return (
    <AbsoluteFill style={{background: bg}}>
      <TransitionSeries>{items}</TransitionSeries>
      {T.look === 'poster' && !video.transparent && <PaperGrain />}
      {video.channel && !video.transparent && <ChannelBug text={video.channel} T={T} logo={video.logo} />}
      {video.voiceover && <Html5Audio src={staticFile(video.voiceover)} />}
      {video.music && <Html5Audio src={staticFile(video.music.src)} volume={video.music.volume ?? 0.12} />}
    </AbsoluteFill>
  );
};
