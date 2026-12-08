import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring animations
  const logoSpring = spring({
    fps,
    frame: frame - 2,
    config: { damping: 12, mass: 0.8 },
  });

  const buttonSpring = spring({
    fps,
    frame: frame - 18,
    config: { damping: 11, mass: 0.9 },
  });

  const bioSpring = spring({
    fps,
    frame: frame - 32,
    config: { damping: 14 },
  });

  // Pulse effect on Google Play CTA button
  const pulseScale = interpolate(
    Math.sin((frame / 30) * Math.PI * 2),
    [-1, 1],
    [0.98, 1.04]
  );

  const bgScale = interpolate(frame, [0, 75], [1.0, 1.15], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#022c22',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px',
        overflow: 'hidden',
      }}
    >
      {/* Background Radiant Glow */}
      <div
        style={{
          position: 'absolute',
          width: '1400px',
          height: '1400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, rgba(245, 158, 11, 0.25) 35%, rgba(2, 44, 34, 0) 70%)',
          transform: `scale(${bgScale})`,
          filter: 'blur(50px)',
          pointerEvents: 'none',
        }}
      />

      {/* Decorative Golden Rays / Starburst SVG */}
      <svg
        style={{
          position: 'absolute',
          width: '900px',
          height: '900px',
          opacity: 0.15,
          transform: `rotate(${frame * 0.5}deg)`,
        }}
        viewBox="0 0 100 100"
      >
        <circle cx="50" cy="50" r="45" stroke="#fbbf24" strokeWidth="0.5" fill="none" strokeDasharray="2 4" />
        <circle cx="50" cy="50" r="35" stroke="#10b981" strokeWidth="0.5" fill="none" strokeDasharray="1 3" />
      </svg>

      {/* Main Logo & Title */}
      <div
        style={{
          transform: `scale(${logoSpring})`,
          opacity: logoSpring,
          textAlign: 'center',
          marginBottom: '56px',
        }}
      >
        <div
          style={{
            fontSize: '32px',
            fontWeight: 800,
            letterSpacing: '0.3em',
            color: '#fbbf24',
            marginBottom: '16px',
            textTransform: 'uppercase',
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
          }}
        >
          🧩 SUDOKU YENİDEN TANIMLANDI
        </div>

        <h1
          style={{
            fontSize: '96px',
            fontWeight: 900,
            margin: 0,
            color: '#ffffff',
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            textShadow: '0 10px 30px rgba(0,0,0,0.8), 0 0 50px rgba(16, 185, 129, 0.6)',
          }}
        >
          SUDOKU<span style={{ color: '#fbbf24' }}>MAP</span>
        </h1>
      </div>

      {/* Primary CTA Button (Google Play) */}
      <div
        style={{
          transform: `scale(${buttonSpring * pulseScale})`,
          opacity: buttonSpring,
          width: '100%',
          maxWidth: '840px',
          marginBottom: '36px',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
            borderRadius: '32px',
            padding: '32px 48px',
            border: '3px solid #fbbf24',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6), 0 0 50px rgba(245, 158, 11, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '24px',
          }}
        >
          <span style={{ fontSize: '54px' }}>▶</span>
          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#d1fae5',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
              }}
            >
              HEMEN İNDİR / DOWNLOAD
            </div>
            <div
              style={{
                fontSize: '46px',
                fontWeight: 900,
                color: '#ffffff',
                lineHeight: 1.1,
                textShadow: '0 2px 8px rgba(0,0,0,0.4)',
              }}
            >
              Google Play'de Ücretsiz
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Bio Link Badge */}
      <div
        style={{
          transform: `scale(${bioSpring})`,
          opacity: bioSpring,
          padding: '18px 40px',
          borderRadius: '9999px',
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: '1.5px solid rgba(255, 255, 255, 0.25)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <span
          style={{
            fontSize: '32px',
            fontWeight: 800,
            color: '#fbbf24',
            letterSpacing: '0.05em',
          }}
        >
          🔗 Link Biyografide · Link in Bio
        </span>
      </div>
    </AbsoluteFill>
  );
};
