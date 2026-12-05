import React from 'react';
import { Composition, Still } from 'remotion';
import { Edit } from './Edit';
import { Full } from './Full';
import { Thumb } from './Thumb';
import TL from './timeline.json';
import FT from './full.json';
export const Root: React.FC = () => (
  <>
    <Composition id="Edit" component={Edit} durationInFrames={TL.total} fps={30} width={1920} height={1080} />
    <Composition id="Full" component={Full} durationInFrames={FT.total} fps={30} width={1920} height={1080} />
    <Still id="Thumb" component={Thumb} width={1920} height={1080} />
  </>
);
