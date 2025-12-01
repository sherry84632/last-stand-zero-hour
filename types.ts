export type Vector2 = {
  x: number;
  y: number;
};

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum WeaponType {
  PISTOL = 'PISTOL',
  SHOTGUN = 'SHOTGUN',
  RIFLE = 'RIFLE',
}

export enum ItemType {
  MEDKIT = 'MEDKIT',
  GRENADE = 'GRENADE',
  SMOKE = 'SMOKE',
}

export enum ProjectileType {
  BULLET = 'BULLET',
  GRENADE = 'GRENADE',
  SMOKE = 'SMOKE',
}

export interface WeaponStats {
  type: WeaponType;
  name: string;
  damage: number;
  fireRate: number; // ms between shots
  spread: number; // angle variation in radians
  projectileCount: number;
  projectileSpeed: number;
  color: string;
  maxAmmo: number; // -1 for infinite
}

export interface Entity {
  id: string;
  pos: Vector2;
  radius: number;
  color: string;
  active: boolean;
}

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  weapon: WeaponType;
  ammo: Record<WeaponType, number>;
  angle: number; // Facing direction in radians
  inventory: { type: ItemType; count: number } | null;
}

export interface Zombie extends Entity {
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
}

export interface Projectile extends Entity {
  type: ProjectileType;
  velocity: Vector2;
  damage: number;
  lifeTime: number; // frames remaining
  targetPos?: Vector2; // For throwables
}

// Backward compatibility alias if needed, but we will migrate to Projectile
export type Bullet = Projectile;

export interface Item extends Entity {
  type: ItemType;
  spawnTime: number;
}

export interface Particle extends Entity {
  velocity: Vector2;
  lifeTime: number;
  maxLifeTime: number;
  alpha: number;
}

export interface GameStats {
  kills: number;
  timeSurvived: number; // seconds
  shotsFired: number;
  accuracy: number;
  itemsCollected: number;
}