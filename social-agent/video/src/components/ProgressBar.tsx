import React from 'react';
import { useCurrentFrame } from 'remotion';

interface ProgressBarProps {
  activeSceneIndex: number;
  sceneFrame: number;
  totalScenes?: number;
  sceneDuration?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  activeSceneIndex,
  sceneFrame,
  totalScenes = 5,
  sceneDuration = 60,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: '60px',
        left: '50px',
        right: '50px',
        display: 'flex',
        gap: '12px',
        zIndex: 50,
      }}
    >
      {Array.from({ length: totalScenes }).map((_, index) => {
        let progressPercent = 0;
        if (index < activeSceneIndex) {
          progressPercent = 100;
        } else if (index === activeSceneIndex) {
          progressPercent = Math.min(100, Math.max(0, (sceneFrame / sceneDuration) * 100));
        }

        return (
          <div
            key={index}
            style={{
              flex: 1,
              height: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '4px',
              overflow: 'hidden',
              backdropFilter: 'blur(4px)',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #10b981 0%, #f59e0b 100%)',
                boxShadow: progressPercent > 0 ? '0 0 10px rgba(245, 158, 11, 0.8)' : 'none',
                borderRadius: '4px',
                transition: 'width 0.05s linear',
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
