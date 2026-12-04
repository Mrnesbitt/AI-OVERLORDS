import React from 'react';
import {Composition} from 'remotion';
import {Essay} from './essay/Essay';
import {FORMATS, FPS, totalFrames} from './essay/types';
import {videos} from './videos';
import {Short} from './shorts/Short';
import {CLIPS} from './shorts/clips';

export const Root: React.FC = () => (
  <>
    {videos.map((v) => {
      const [width, height] = FORMATS[v.format ?? '16:9'];
      return (
        <Composition key={v.id} id={v.id} component={Essay} width={width} height={height} fps={FPS} durationInFrames={totalFrames(v)} defaultProps={{video: v}} />
      );
    })}
    {CLIPS.map((c) => (
      <Composition key={c.id} id={c.id} component={Short} width={1080} height={1920} fps={FPS} durationInFrames={Math.round((c.to - c.from) * FPS)} defaultProps={{clip: c}} />
    ))}
  </>
);
