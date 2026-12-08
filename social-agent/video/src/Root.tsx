import React from 'react';
import { Composition } from 'remotion';
import { LaunchReel } from './LaunchReel';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LaunchReel"
      component={LaunchReel}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
