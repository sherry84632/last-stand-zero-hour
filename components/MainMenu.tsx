import React from 'react';
import { WeaponType, WeaponStats } from '../types';
import { WEAPONS } from '../constants';

interface MainMenuProps {
  onStart: (weapon: WeaponType) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 bg-opacity-95 text-white z-10">
      <h1 className="text-6xl font-bold mb-4 text-red-500 tracking-wider font-mono">ZERO HOUR</h1>
      <p className="text-xl text-gray-400 mb-12">Select your loadout to begin deployment</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full px-4">
        {Object.values(WEAPONS).map((weapon: WeaponStats) => (
          <button
            key={weapon.type}
            onClick={() => onStart(weapon.type)}
            className="group relative flex flex-col items-center p-6 bg-gray-800 border-2 border-gray-700 hover:border-red-500 rounded-xl transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]"
          >
            <div className="w-16 h-16 rounded-full mb-4 flex items-center justify-center" style={{ backgroundColor: weapon.color }}>
               {/* Simple Icon placeholder */}
               <div className="w-8 h-2 bg-white rounded-sm"></div>
            </div>
            <h3 className="text-2xl font-bold mb-2">{weapon.name}</h3>
            <div className="text-sm text-gray-400 space-y-1 w-full text-left">
              <div className="flex justify-between">
                <span>Damage</span>
                <div className="flex gap-1">
                   {[...Array(5)].map((_, i) => (
                       <div key={i} className={`w-3 h-1 rounded ${i < (weapon.damage / 5) ? 'bg-red-500' : 'bg-gray-700'}`} />
                   ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span>Speed</span>
                <div className="flex gap-1">
                   {[...Array(5)].map((_, i) => (
                       <div key={i} className={`w-3 h-1 rounded ${i < (1000 / weapon.fireRate) ? 'bg-yellow-500' : 'bg-gray-700'}`} />
                   ))}
                </div>
              </div>
               <div className="flex justify-between">
                <span>Ammo</span>
                <span className="text-white">{weapon.maxAmmo === -1 ? '∞' : weapon.maxAmmo}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-12 text-gray-500 text-sm flex flex-col items-center gap-2">
        <div>Use <span className="text-white font-bold">WASD</span> to Move • Click to Shoot</div>
        <div>Press <span className="text-white font-bold">G</span> or <span className="text-white font-bold">Right Click</span> to throw Items</div>
      </div>
    </div>
  );
};

export default MainMenu;