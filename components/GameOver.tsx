import React, { useEffect, useState } from 'react';
import { GameStats } from '../types';
import { generateSurvivalReport } from '../services/aiService';

interface GameOverProps {
  stats: GameStats;
  onRestart: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ stats, onRestart }) => {
  const [report, setReport] = useState<string>('Analyzing combat data...');

  useEffect(() => {
    let isMounted = true;
    generateSurvivalReport(stats).then(text => {
      if (isMounted) setReport(text);
    });
    return () => { isMounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-90 text-white z-20 animate-fade-in">
      <h2 className="text-6xl font-extrabold text-red-600 mb-6 font-mono">KIA</h2>
      
      <div className="bg-gray-800 p-8 rounded-lg border border-gray-700 max-w-lg w-full shadow-2xl">
        <h3 className="text-2xl font-bold mb-4 border-b border-gray-600 pb-2">Mission Debrief</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-900 p-3 rounded">
            <div className="text-gray-400 text-xs uppercase tracking-widest">Kills</div>
            <div className="text-2xl font-mono text-green-400">{Math.round(stats.kills)}</div>
          </div>
          <div className="bg-gray-900 p-3 rounded">
            <div className="text-gray-400 text-xs uppercase tracking-widest">Time</div>
            <div className="text-2xl font-mono text-blue-400">{stats.timeSurvived.toFixed(1)}s</div>
          </div>
          <div className="bg-gray-900 p-3 rounded">
            <div className="text-gray-400 text-xs uppercase tracking-widest">Accuracy</div>
            <div className="text-2xl font-mono text-yellow-400">{Math.round(stats.accuracy * 100)}%</div>
          </div>
          <div className="bg-gray-900 p-3 rounded">
            <div className="text-gray-400 text-xs uppercase tracking-widest">Shots</div>
            <div className="text-2xl font-mono text-purple-400">{stats.shotsFired}</div>
          </div>
        </div>

        <div className="bg-black p-4 rounded mb-6 font-mono text-sm text-green-500 border-l-4 border-green-700">
          <span className="block text-gray-500 text-xs mb-1">COMMANDER_AI_LOG:</span>
          {report}
        </div>

        <button 
          onClick={onRestart}
          className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded uppercase tracking-wider transition-colors shadow-lg hover:shadow-red-900/50"
        >
          Redeploy
        </button>
      </div>
    </div>
  );
};

export default GameOver;
