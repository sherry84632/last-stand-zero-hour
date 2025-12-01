import React from 'react';
import { PLAYER_MAX_HP } from '../constants';

interface HUDProps {
  hp: number;
  score: number;
  ammo: number;
  weapon: string;
  inventoryItem: string;
  inventoryCount: number;
}

const HUD: React.FC<HUDProps> = ({ hp, score, ammo, weapon, inventoryItem, inventoryCount }) => {
  const hpPercent = (hp / PLAYER_MAX_HP) * 100;
  
  return (
    <div className="absolute top-0 left-0 w-full h-full p-4 pointer-events-none flex flex-col justify-between">
      
      {/* Top Bar */}
      <div className="flex justify-between items-start w-full">
          {/* Health Bar */}
          <div className="flex flex-col gap-1 w-64">
            <div className="flex justify-between text-white font-bold text-sm uppercase shadow-black drop-shadow-md">
              <span>Vital Signs</span>
              <span>{Math.ceil(hp)}%</span>
            </div>
            <div className="h-4 bg-gray-900 rounded-full border border-gray-700 overflow-hidden relative">
              <div 
                className={`h-full transition-all duration-200 ${hpPercent > 50 ? 'bg-green-500' : hpPercent > 20 ? 'bg-yellow-500' : 'bg-red-600'}`} 
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center">
            <div className="text-4xl font-black text-white font-mono drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
              {Math.floor(score).toString().padStart(6, '0')}
            </div>
            <div className="text-xs text-gray-400 font-bold uppercase tracking-widest">Score</div>
          </div>

          {/* Weapon Info */}
          <div className="text-right text-white drop-shadow-md">
            <div className="text-2xl font-bold uppercase">{weapon}</div>
            <div className={`text-xl font-mono ${ammo === 0 ? 'text-red-500 animate-pulse' : 'text-yellow-400'}`}>
              {ammo === -1 ? '∞' : ammo} <span className="text-sm text-gray-400">ROUNDS</span>
            </div>
          </div>
      </div>

      {/* Bottom Bar / Inventory */}
      <div className="flex justify-center pb-6">
         <div className={`flex items-center gap-4 px-6 py-3 rounded-xl border-2 transition-all ${inventoryCount > 0 ? 'bg-gray-800 border-gray-600' : 'bg-gray-900/50 border-gray-800 opacity-50'}`}>
             <div className="text-right">
                 <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Tactical [G]</div>
                 <div className="text-white font-bold uppercase">{inventoryItem}</div>
             </div>
             <div className="text-3xl font-mono text-white border-l border-gray-600 pl-4">
                 {inventoryCount}
             </div>
         </div>
      </div>
    </div>
  );
};

export default HUD;