import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { HookScene } from './components/HookScene';
import { FeatureScene } from './components/FeatureScene';
import { CtaScene } from './components/CtaScene';
import { ProgressBar } from './components/ProgressBar';

export const LaunchReel: React.FC = () => {
  const frame = useCurrentFrame();

  // Frames 75 to 375 are feature scenes (total 300 frames, 60 frames per feature)
  const featureStartFrame = 75;
  const featureDuration = 300;
  const sceneDuration = 60;
  const inFeaturePhase = frame >= featureStartFrame && frame < featureStartFrame + featureDuration;

  const activeSceneIndex = inFeaturePhase
    ? Math.floor((frame - featureStartFrame) / sceneDuration)
    : 0;
  const sceneFrame = inFeaturePhase
    ? (frame - featureStartFrame) % sceneDuration
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#022c22' }}>
      {/* 1. Hook Scene (0–2.5 s / 0–75 frames) */}
      <Sequence from={0} durationInFrames={75}>
        <HookScene />
      </Sequence>

      {/* 2. Feature Showcase Scenes (2.5–12.5 s / 75–375 frames) */}
      <Sequence from={75} durationInFrames={300}>
        {/* Story Progress Bar Overlay */}
        <ProgressBar
          activeSceneIndex={activeSceneIndex}
          sceneFrame={sceneFrame}
          totalScenes={5}
          sceneDuration={sceneDuration}
        />

        {/* Scene 1: Map */}
        <Sequence from={0} durationInFrames={60}>
          <FeatureScene
            imageName="02-showcase-01-map.png"
            title="1.000 BÖLÜMLÜK MACERA HARİTASI"
            subtitle="20 Farklı Bölge & Muhafız Mücadeleleri"
            stepNumber={1}
          />
        </Sequence>

        {/* Scene 2: Board */}
        <Sequence from={60} durationInFrames={60}>
          <FeatureScene
            imageName="02-showcase-02-board.png"
            title="ZEN KONSANTRASYON TAHTASI"
            subtitle="5 Farklı Mod & Akıcı Dokunsal Arayüz"
            stepNumber={2}
          />
        </Sequence>

        {/* Scene 3: Abilities */}
        <Sequence from={120} durationInFrames={60}>
          <FeatureScene
            imageName="02-showcase-03-abilities.png"
            title="5 AKTİF RÜN YETENEĞİ"
            subtitle="Kâhin Gözü, Mühür Kırıcı & Rün Mıknatısı"
            stepNumber={3}
          />
        </Sequence>

        {/* Scene 4: Arena */}
        <Sequence from={180} durationInFrames={60}>
          <FeatureScene
            imageName="02-showcase-04-arena.png"
            title="CANLI 1v1 ARENA & DÜELLOLAR"
            subtitle="Gerçek Zamanlı Rekabet & Liderlik Tablosu"
            stepNumber={4}
          />
        </Sequence>

        {/* Scene 5: Academy */}
        <Sequence from={240} durationInFrames={60}>
          <FeatureScene
            imageName="02-showcase-05-academy.png"
            title="20 TEKNİKLİK SUDOKU AKADEMİSİ"
            subtitle="Temelden İleri Düzeye Bulmaca Rehberi"
            stepNumber={5}
          />
        </Sequence>
      </Sequence>

      {/* 3. CTA Closing Scene (12.5–15.0 s / 375–450 frames) */}
      <Sequence from={375} durationInFrames={75}>
        <CtaScene />
      </Sequence>
    </AbsoluteFill>
  );
};
