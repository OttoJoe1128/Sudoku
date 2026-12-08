import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring for main title
  const titleSpring = spring({
    fps,
    frame: frame - 5,
    config: { damping: 12, mass: 0.8 },
  });

  const subtitleSpring = spring({
    fps,
    frame: frame - 20,
    config: { damping: 14, mass: 0.9 },
  });

  const badgeSpring = spring({
    fps,
    frame: frame - 35,
    config: { damping: 15 },
  });

  // Background radial pulse animation
  const glowScale = interpolate(frame, [0, 75], [0.8, 1.25], {
    extrapolateRight: 'clamp',
  });

  const bgGradientOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#022c22',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px',
        opacity: bgGradientOpacity,
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Dynamic Background Glow */}
      <div
        style={{
          position: 'absolute',
          width: '1200px',
          height: '1200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.35) 0%, rgba(245, 158, 11, 0.2) 40%, rgba(2, 44, 34, 0) 70%)',
          transform: `scale(${glowScale})`,
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
      />

      {/* Decorative Grid Lines Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          opacity: 0.6,
        }}
      />

      {/* Brand Subtitle Badge */}
      <div
        style={{
          transform: `scale(${subtitleSpring}) translateY(${interpolate(subtitleSpring, [0, 1], [40, 0])}px)`,
          opacity: subtitleSpring,
          marginBottom: '32px',
          padding: '12px 32px',
          borderRadius: '9999px',
          background: 'rgba(6, 78, 59, 0.75)',
          border: '2px solid rgba(245, 158, 11, 0.8)',
          boxShadow: '0 0 30px rgba(245, 158, 11, 0.4)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <span
          style={{
            fontSize: '36px',
            fontWeight: 800,
            letterSpacing: '0.25em',
            color: '#fbbf24',
            textTransform: 'uppercase',
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
          }}
        >
          ⚡ SUDOKUMAP
        </span>
      </div>

      {/* Main Impact Title */}
      <div
        style={{
          transform: `scale(${titleSpring})`,
          opacity: titleSpring,
          textAlign: 'center',
          maxWidth: '900px',
        }}
      >
        <h1
          style={{
            fontSize: '92px',
            fontWeight: 900,
            lineHeight: 1.1,
            color: '#ffffff',
            margin: 0,
            textShadow: '0 10px 30px rgba(0,0,0,0.8), 0 0 40px rgba(16, 185, 129, 0.5)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
          }}
        >
          SIRADAN<br />
          <span
            style={{
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #34d399 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 4px 15px rgba(245, 158, 11, 0.5))',
            }}
          >
            SUDOKU DEĞİL!
          </span>
        </h1>
      </div>

      {/* Feature Badges Banner */}
      <div
        style={{
          marginTop: '64px',
          transform: `scale(${badgeSpring}) translateY(${interpolate(badgeSpring, [0, 1], [30, 0])}px)`,
          opacity: badgeSpring,
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {['🗺️ 20 Bölge', '⚡ 5 Rün', '⚔️ Canlı PvP'].map((tag, i) => (
          <div
            key={i}
            style={{
              padding: '14px 28px',
              borderRadius: '20px',
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#f3f4f6',
              fontSize: '28px',
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {tag}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
