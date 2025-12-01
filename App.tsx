import React, { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/MainMenu';
import GameOver from './components/GameOver';
import HUD from './components/HUD';
import { GameState, WeaponType, GameStats } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponType>(WeaponType.PISTOL);
  const [lastStats, setLastStats] = useState<GameStats | null>(null);
  const [hudData, setHudData] = useState({ 
    hp: 100, 
    score: 0, 
    ammo: 0, 
    weapon: '', 
    inventoryItem: 'NONE', 
    inventoryCount: 0 
  });

  const startGame = (weapon: WeaponType) => {
    setSelectedWeapon(weapon);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (stats: GameStats) => {
    setLastStats(stats);
    setGameState(GameState.GAME_OVER);
  };

  const restartGame = () => {
    setGameState(GameState.MENU);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-900 select-none">
      
      {/* Game Layer */}
      <GameCanvas 
        gameState={gameState} 
        selectedWeapon={selectedWeapon}
        onGameOver={handleGameOver}
        setHudData={setHudData}
      />

      {/* UI Layers */}
      {gameState === GameState.MENU && (
        <MainMenu onStart={startGame} />
      )}

      {gameState === GameState.PLAYING && (
        <HUD {...hudData} />
      )}

      {gameState === GameState.GAME_OVER && lastStats && (
        <GameOver stats={lastStats} onRestart={restartGame} />
      )}
    </div>
  );
};

export default App;