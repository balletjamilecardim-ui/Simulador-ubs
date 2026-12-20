import { useState } from 'react';
import type { DoctorConfig } from '@/types';
import SplashScreen from '@/SplashScreen';
import CharacterCreation from '@/CharacterCreation';
import GameShell from '@/GameShell';

export default function App() {
  const [doctor, setDoctor] = useState<DoctorConfig | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const [started, setStarted] = useState(false);

  if (!started) {
    return <SplashScreen onPlay={() => setStarted(true)} />;
  }

  if (!doctor) {
    return (
      <CharacterCreation
        onStart={(cfg) => {
          setDoctor(cfg);
          setGameKey((k) => k + 1);
        }}
      />
    );
  }

  return (
    <GameShell
      key={gameKey}
      doctor={doctor}
      onExit={() => setDoctor(null)}
    />
  );
}
