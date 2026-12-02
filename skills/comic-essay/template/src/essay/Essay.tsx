import React from 'react';
import {AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene, sceneFrames, Video} from './types';
import {SceneView} from './scenes';
import {BODY, Halftone, INK, makeTheme, Theme, useLayout} from './ui';

const Shell: React.FC<{scene: Scene; T: Theme; dur: number}> = ({scene, T, dur}) => {
  const f = useCurrentFrame();
  const {u, pad} = useLayout();
  const out = interpolate(f, [dur - 8, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${-out * 30 * u}px) scale(${1 - out * 0.03})`}}>
      <SceneView scene={scene} T={T} dur={dur} />
      {scene.chapter && (
        <div style={{
          position: 'absolute', left: pad.side, top: pad.top * 0.45, background: T.accent, color: T.onAccent, border: `${4 * u}px solid ${INK}`,
          fontFamily: BODY, fontWeight: 900, fontSize: 28 * u, letterSpacing: 3 * u, padding: `${6 * u}px ${18 * u}px`, textTransform: 'uppercase',
        }}>{scene.chapter}</div>
      )}
    </AbsoluteFill>
  );
};

const Progress: React.FC<{T: Theme}> = ({T}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {u} = useLayout();
  return <div style={{position: 'absolute', left: 0, bottom: 0, height: 10 * u, width: `${(f / Math.max(1, durationInFrames - 1)) * 100}%`, background: T.accent}} />;
};

export const Essay: React.FC<{video: Video}> = ({video}) => {
  const T = makeTheme(video.theme, video.accent);
  let from = 0;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <Halftone T={T} />
      {video.scenes.map((s, i) => {
        const d = sceneFrames(s);
        const el = (
          <Sequence key={i} from={from} durationInFrames={d} name={`${i + 1}. ${s.type}`}>
            <Shell scene={s} T={T} dur={d} />
          </Sequence>
        );
        from += d;
        return el;
      })}
      {video.showProgress !== false && <Progress T={T} />}
      {video.voiceover && <Html5Audio src={staticFile(video.voiceover)} />}
      {video.music && <Html5Audio src={staticFile(video.music.src)} volume={video.music.volume ?? 0.15} />}
    </AbsoluteFill>
  );
};
