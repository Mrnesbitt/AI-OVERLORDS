import React from 'react';
import {Composition} from 'remotion';
import {Essay} from './essay/Essay';
import {FORMATS, FPS, totalFrames} from './essay/types';
import {videos} from './videos';

export const Root: React.FC = () => (
  <>
    {videos.map((v) => {
      const [width, height] = FORMATS[v.format ?? '9:16'];
      return (
        <Composition
          key={v.id}
          id={v.id}
          component={Essay}
          width={width}
          height={height}
          fps={FPS}
          durationInFrames={totalFrames(v)}
          defaultProps={{video: v}}
        />
      );
    })}
  </>
);
