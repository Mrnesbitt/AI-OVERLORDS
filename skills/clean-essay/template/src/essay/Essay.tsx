import React from 'react';
import {AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Scene, sceneFrames, Video} from './types';
import {SceneView} from './scenes';
import {EASE, makeTheme, SANS, Theme, useLayout} from './ui';

const FADE = 12;

const Shell: React.FC<{scene: Scene; T: Theme; dur: number; chapterN: number; label?: string; fadeIn: boolean; fadeOut: boolean}> = ({scene, T, dur, chapterN, label, fadeIn, fadeOut}) => {
  const f = useCurrentFrame();
  const {u, pad} = useLayout();
  const lt = scene.type === 'lowerthird';
  const a = lt ? 1 : (fadeIn ? interpolate(f, [0, FADE], [0, 1], {extrapolateRight: 'clamp', easing: EASE}) : 1) * (fadeOut ? interpolate(f, [dur - FADE, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1);
  return (
    <AbsoluteFill style={{opacity: a}}>
      <SceneView scene={scene} T={T} dur={dur} chapterN={chapterN} />
      {label && (
        <div style={{position: 'absolute', left: pad.side, top: pad.top * 0.42, fontFamily: SANS, fontWeight: 500, fontSize: 22 * u, letterSpacing: 3 * u, color: T.muted, textTransform: 'uppercase'}}>
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Essay: React.FC<{video: Video}> = ({video}) => {
  const T = makeTheme(video.theme, video.accent);
  let from = 0;
  let chapterN = 0;
  let chapterLabel: string | undefined;
  const n = video.scenes.length;
  return (
    <AbsoluteFill style={{background: video.transparent ? 'transparent' : T.bg}}>
      {video.scenes.map((s, i) => {
        const d = sceneFrames(s);
        if (s.type === 'chapter') {
          chapterN += 1;
          chapterLabel = `${s.number ?? String(chapterN).padStart(2, '0')} · ${s.title.replace(/\*/g, '')}`;
        }
        const showLabel = video.chapterLabel !== false && !['chapter', 'title', 'end', 'lowerthird'].includes(s.type) && !(s.type === 'image' && (s.layout ?? 'full') === 'full');
        const el = (
          <Sequence key={i} from={from} durationInFrames={d} name={`${i + 1}. ${s.type}`}>
            <Shell scene={s} T={T} dur={d} chapterN={chapterN} label={showLabel ? chapterLabel : undefined} fadeIn={i > 0 || !video.transparent} fadeOut={i < n - 1 || !video.transparent} />
          </Sequence>
        );
        from += d;
        return el;
      })}
      {video.voiceover && <Html5Audio src={staticFile(video.voiceover)} />}
      {video.music && <Html5Audio src={staticFile(video.music.src)} volume={video.music.volume ?? 0.12} />}
    </AbsoluteFill>
  );
};
