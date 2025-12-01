import { WeaponStats, WeaponType, ItemType } from './types';

export const CANVAS_WIDTH = window.innerWidth;
export const CANVAS_HEIGHT = window.innerHeight;

export const PLAYER_SPEED = 4;
export const PLAYER_RADIUS = 16;
export const PLAYER_MAX_HP = 100;

export const ZOMBIE_SPAWN_RATE_INITIAL = 2000; // Start: 1 zombie every 2 seconds
export const ZOMBIE_SPAWN_RATE_MIN = 250; // Max speed: 4 zombies per second
export const ZOMBIE_DIFFICULTY_RAMP = 30; // ms decreased per second survived
export const ZOMBIE_BASE_SPEED = 1.5;
export const ZOMBIE_RADIUS = 14;

// Item Config
export const ITEM_SPAWN_INTERVAL = 8000; // New item every 8 seconds
export const ITEM_RADIUS = 12;
export const ITEM_MAX_COUNT = 5;
export const MEDKIT_HEAL_AMOUNT = 40;
export const GRENADE_EXPLOSION_RADIUS = 120;
export const GRENADE_DAMAGE = 150;
export const SMOKE_DURATION = 300; // frames
export const THROW_SPEED = 8;

export const ITEM_COLORS: Record<ItemType, string> = {
  [ItemType.MEDKIT]: '#ef4444', // Red
  [ItemType.GRENADE]: '#10b981', // Emerald
  [ItemType.SMOKE]: '#94a3b8', // Slate
};

export const WEAPONS: Record<WeaponType, WeaponStats> = {
  [WeaponType.PISTOL]: {
    type: WeaponType.PISTOL,
    name: 'M1911 Pistol',
    damage: 25,
    fireRate: 350,
    spread: 0.05,
    projectileCount: 1,
    projectileSpeed: 12,
    color: '#fbbf24', // Amber 400
    maxAmmo: -1,
  },
  [WeaponType.SHOTGUN]: {
    type: WeaponType.SHOTGUN,
    name: 'Pump Shotgun',
    damage: 18,
    fireRate: 900,
    spread: 0.3,
    projectileCount: 6,
    projectileSpeed: 10,
    color: '#f87171', // Red 400
    maxAmmo: 24,
  },
  [WeaponType.RIFLE]: {
    type: WeaponType.RIFLE,
    name: 'Assault Rifle',
    damage: 15,
    fireRate: 100,
    spread: 0.1,
    projectileCount: 1,
    projectileSpeed: 15,
    color: '#60a5fa', // Blue 400
    maxAmmo: 120,
  },
};