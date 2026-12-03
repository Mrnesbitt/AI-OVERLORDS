import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useVideoConfig} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {clockWipe} from '@remotion/transitions/clock-wipe';
import {Scene, sceneFrames, Transition, transitionFrames, transitionKind, Video} from './types';
import {SceneView} from './scenes';
import {makeTheme, SANS, Theme, useLayout} from './ui';

const Shell: React.FC<{scene: Scene; T: Theme; dur: number; chapterN: number; label?: string; bg: string}> = ({scene, T, dur, chapterN, label, bg}) => {
  const {u, pad} = useLayout();
  return (
    <AbsoluteFill style={{background: bg}}>
      <SceneView scene={scene} T={T} dur={dur} chapterN={chapterN} />
      {label && (
        <div style={{position: 'absolute', left: pad.side, top: pad.top * 0.42, fontFamily: SANS, fontWeight: 500, fontSize: 22 * u, letterSpacing: 3 * u, color: T.muted, textTransform: 'uppercase'}}>
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
};

const ChannelBug: React.FC<{text: string; T: Theme}> = ({text, T}) => {
  const {u, pad} = useLayout();
  return (
    <div style={{position: 'absolute', right: pad.side * 0.55, top: pad.top * 0.38, display: 'flex', alignItems: 'center', gap: 10 * u, padding: `${8 * u}px ${16 * u}px`, background: 'rgba(255,253,248,0.82)', borderRadius: 40 * u, fontFamily: SANS, fontWeight: 600, fontSize: 20 * u, letterSpacing: 2.5 * u, color: '#2a2723', textTransform: 'uppercase'}}>
      <div style={{width: 10 * u, height: 10 * u, borderRadius: '50%', background: T.accent}} />
      {text}
    </div>
  );
};

const presentation = (kind: Transition, width: number, height: number) => {
  switch (kind) {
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
  const T = makeTheme(video.theme, video.accent);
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
    const showLabel = video.chapterLabel !== false && !['chapter', 'title', 'end', 'lowerthird', 'set'].includes(s.type) && !(s.type === 'image' && (s.layout ?? 'full') === 'full');
    if (i > 0) {
      const kind = transitionKind(video, s);
      if (kind !== 'none') {
        items.push(<TransitionSeries.Transition key={`t${i}`} presentation={presentation(kind, width, height)} timing={linearTiming({durationInFrames: transitionFrames(kind)})} />);
      }
    }
    items.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d} name={`${i + 1}. ${s.type}`}>
        <Shell scene={s} T={T} dur={d} chapterN={chapterN} label={showLabel ? chapterLabel : undefined} bg={bg} />
      </TransitionSeries.Sequence>,
    );
  });
  return (
    <AbsoluteFill style={{background: bg}}>
      <TransitionSeries>{items}</TransitionSeries>
      {video.channel && !video.transparent && <ChannelBug text={video.channel} T={T} />}
      {video.voiceover && <Html5Audio src={staticFile(video.voiceover)} />}
      {video.music && <Html5Audio src={staticFile(video.music.src)} volume={video.music.volume ?? 0.12} />}
    </AbsoluteFill>
  );
};
