import React from 'react';
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

interface FeatureSceneProps {
  imageName: string;
  title: string;
  subtitle: string;
  stepNumber: number;
  totalSteps?: number;
}

export const FeatureScene: React.FC<FeatureSceneProps> = ({
  imageName,
  title,
  subtitle,
  stepNumber,
  totalSteps = 5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Ken Burns scale effect across the 60 frames
  const imageScale = interpolate(frame, [0, 60], [1.0, 1.14], {
    extrapolateRight: 'clamp',
  });

  // Entrance spring for card overlay
  const cardSpring = spring({
    fps,
    frame,
    config: { damping: 14, mass: 0.8 },
  });

  const fadeOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0f172a',
        opacity: fadeOpacity,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Background Image Container with Ken Burns Zoom */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <img
          src={staticFile(imageName)}
          alt={title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imageScale})`,
          }}
        />
      </div>

      {/* Subtle Top & Bottom Overlay Gradients for readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(2,44,34,0.6) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0.1) 60%, rgba(2,44,34,0.92) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Feature Glassmorphic Bottom Card */}
      <div
        style={{
          position: 'absolute',
          bottom: '80px',
          left: '50px',
          right: '50px',
          transform: `translateY(${interpolate(cardSpring, [0, 1], [100, 0])}px)`,
          opacity: cardSpring,
          backgroundColor: 'rgba(6, 44, 34, 0.88)',
          borderRadius: '32px',
          padding: '36px 40px',
          border: '1.5px solid rgba(245, 158, 11, 0.4)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(16, 185, 129, 0.25)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {/* Step Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              fontSize: '22px',
              fontWeight: 800,
              color: '#fbbf24',
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              padding: '6px 16px',
              borderRadius: '9999px',
              border: '1px solid rgba(245, 158, 11, 0.5)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            ÖZELLİK {stepNumber} / {totalSteps}
          </span>
        </div>

        {/* Title */}
        <h2
          style={{
            margin: 0,
            fontSize: '48px',
            fontWeight: 900,
            color: '#ffffff',
            lineHeight: 1.15,
            textShadow: '0 4px 12px rgba(0,0,0,0.6)',
          }}
        >
          {title}
        </h2>

        {/* Subtitle */}
        <p
          style={{
            margin: 0,
            fontSize: '30px',
            fontWeight: 600,
            color: '#6ee7b7',
            lineHeight: 1.3,
          }}
        >
          {subtitle}
        </p>
      </div>
    </AbsoluteFill>
  );
};
