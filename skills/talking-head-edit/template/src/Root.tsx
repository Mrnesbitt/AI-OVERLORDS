import React from 'react';
import { Composition } from 'remotion';
import { Edit } from './Edit';
import TL from './timeline.json';
export const Root: React.FC = () => (
  <Composition id="Edit" component={Edit} durationInFrames={TL.total} fps={TL.fps} width={TL.width} height={TL.height} />
);
