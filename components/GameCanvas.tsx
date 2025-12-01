import React, { useEffect, useRef } from 'react';
import { 
  GameState, 
  Player, 
  Zombie, 
  Projectile, 
  Particle, 
  Vector2, 
  WeaponType,
  GameStats,
  WeaponStats,
  Item,
  ItemType,
  ProjectileType
} from '../types';
import { 
  PLAYER_SPEED, 
  PLAYER_RADIUS, 
  ZOMBIE_RADIUS, 
  ZOMBIE_BASE_SPEED, 
  WEAPONS, 
  PLAYER_MAX_HP,
  ZOMBIE_SPAWN_RATE_INITIAL,
  ZOMBIE_SPAWN_RATE_MIN,
  ZOMBIE_DIFFICULTY_RAMP,
  ITEM_SPAWN_INTERVAL,
  ITEM_RADIUS,
  ITEM_MAX_COUNT,
  ITEM_COLORS,
  MEDKIT_HEAL_AMOUNT,
  GRENADE_EXPLOSION_RADIUS,
  GRENADE_DAMAGE,
  THROW_SPEED
} from '../constants';
import { playSound } from '../services/soundService';

interface GameCanvasProps {
  gameState: GameState;
  selectedWeapon: WeaponType;
  onGameOver: (stats: GameStats) => void;
  setHudData: (data: { hp: number; score: number; ammo: number; weapon: string; inventoryItem: string; inventoryCount: number }) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, selectedWeapon, onGameOver, setHudData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game State Refs
  const playerRef = useRef<Player>({
    id: 'player',
    pos: { x: 0, y: 0 },
    radius: PLAYER_RADIUS,
    color: '#3b82f6',
    active: true,
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    weapon: selectedWeapon,
    ammo: {
      [WeaponType.PISTOL]: WEAPONS[WeaponType.PISTOL].maxAmmo,
      [WeaponType.SHOTGUN]: WEAPONS[WeaponType.SHOTGUN].maxAmmo,
      [WeaponType.RIFLE]: WEAPONS[WeaponType.RIFLE].maxAmmo,
    },
    angle: 0,
    inventory: null
  });

  const zombiesRef = useRef<Zombie[]>([]);
  const bulletsRef = useRef<Projectile[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const itemsRef = useRef<Item[]>([]);
  
  const keysRef = useRef<Record<string, boolean>>({});
  const mouseRef = useRef<Vector2>({ x: 0, y: 0 });
  const isMouseDownRef = useRef(false);
  const isRightClickDownRef = useRef(false);
  
  const lastShotTimeRef = useRef(0);
  const lastSpawnTimeRef = useRef(0);
  const lastItemSpawnTimeRef = useRef(0);
  const lastThrowTimeRef = useRef(0);
  
  const scoreRef = useRef(0);
  const shotsFiredRef = useRef(0);
  const shotsHitRef = useRef(0);
  const itemsCollectedRef = useRef(0);
  const startTimeRef = useRef(0);

  // Helper: Random Range
  const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

  // Initialize Game
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      // Reset State
      playerRef.current = {
        ...playerRef.current,
        pos: { x: canvas.width / 2, y: canvas.height / 2 },
        hp: PLAYER_MAX_HP,
        weapon: selectedWeapon,
        active: true,
        ammo: {
            [WeaponType.PISTOL]: -1, // Infinite
            [WeaponType.SHOTGUN]: WEAPONS[WeaponType.SHOTGUN].maxAmmo,
            [WeaponType.RIFLE]: WEAPONS[WeaponType.RIFLE].maxAmmo,
        },
        inventory: null
      };
      zombiesRef.current = [];
      bulletsRef.current = [];
      particlesRef.current = [];
      itemsRef.current = [];
      scoreRef.current = 0;
      shotsFiredRef.current = 0;
      shotsHitRef.current = 0;
      itemsCollectedRef.current = 0;
      
      startTimeRef.current = performance.now();
      lastSpawnTimeRef.current = performance.now();
      lastItemSpawnTimeRef.current = performance.now();
      
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, selectedWeapon]);

  // Handle Input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { 
        keysRef.current[e.code] = true;
        
        // Use Item Key
        if (e.code === 'KeyG' || e.code === 'Space') {
            throwItem();
        }
    };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    const handleMouseMove = (e: MouseEvent) => {
        if(canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
    };
    const handleMouseDown = (e: MouseEvent) => { 
        if (e.button === 0) isMouseDownRef.current = true; 
        if (e.button === 2) {
            isRightClickDownRef.current = true;
            throwItem(); // Alternative throw
        }
    };
    const handleMouseUp = (e: MouseEvent) => { 
        if (e.button === 0) isMouseDownRef.current = false; 
        if (e.button === 2) isRightClickDownRef.current = false;
    };
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleResize = () => {
      if(canvasRef.current) {
          canvasRef.current.width = window.innerWidth;
          canvasRef.current.height = window.innerHeight;
      }
  };

  const throwItem = () => {
      const player = playerRef.current;
      const now = performance.now();

      if (
          player.inventory && 
          player.inventory.count > 0 &&
          now - lastThrowTimeRef.current > 500
      ) {
          playSound('THROW');
          lastThrowTimeRef.current = now;
          player.inventory.count--;
          
          // Determine Projectile Type
          const projType = player.inventory.type === ItemType.GRENADE 
            ? ProjectileType.GRENADE 
            : ProjectileType.SMOKE;

          // Calculate Target Vector
          const angle = Math.atan2(mouseRef.current.y - player.pos.y, mouseRef.current.x - player.pos.x);
          const targetDist = Math.hypot(mouseRef.current.x - player.pos.x, mouseRef.current.y - player.pos.y);
          // Clamp throw distance
          const dist = Math.min(targetDist, 300);
          
          bulletsRef.current.push({
              id: Math.random().toString(),
              pos: { ...player.pos },
              targetPos: { 
                  x: player.pos.x + Math.cos(angle) * dist,
                  y: player.pos.y + Math.sin(angle) * dist
              },
              velocity: {
                  x: Math.cos(angle) * THROW_SPEED,
                  y: Math.sin(angle) * THROW_SPEED
              },
              radius: 6,
              color: ITEM_COLORS[player.inventory.type],
              active: true,
              damage: 0,
              lifeTime: 120, // max safety lifetime
              type: projType
          });

          if (player.inventory.count <= 0) {
              player.inventory = null;
          }
      } else if (!player.inventory) {
          playSound('EMPTY');
      }
  };

  const gameLoop = (time: number) => {
    if (gameState !== GameState.PLAYING) return;
    update(time);
    draw();
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const update = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const player = playerRef.current;
    if (!player.active) return;
    
    const elapsedSeconds = (time - startTimeRef.current) / 1000;

    // 1. Player Movement
    let dx = 0;
    let dy = 0;
    if (keysRef.current['KeyW'] || keysRef.current['ArrowUp']) dy -= 1;
    if (keysRef.current['KeyS'] || keysRef.current['ArrowDown']) dy += 1;
    if (keysRef.current['KeyA'] || keysRef.current['ArrowLeft']) dx -= 1;
    if (keysRef.current['KeyD'] || keysRef.current['ArrowRight']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const length = Math.sqrt(dx * dx + dy * dy);
      dx = (dx / length) * PLAYER_SPEED;
      dy = (dy / length) * PLAYER_SPEED;
    }

    player.pos.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.pos.x + dx));
    player.pos.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.pos.y + dy));

    // Player Rotation
    const angle = Math.atan2(mouseRef.current.y - player.pos.y, mouseRef.current.x - player.pos.x);
    player.angle = angle;

    // 2. Shooting
    const weapon = WEAPONS[player.weapon];
    const currentAmmo = player.ammo[player.weapon];
    
    if (isMouseDownRef.current && (currentAmmo === -1 || currentAmmo > 0)) {
        if (time - lastShotTimeRef.current > weapon.fireRate) {
            fireWeapon(player, weapon);
            lastShotTimeRef.current = time;
        }
    } else if (isMouseDownRef.current && currentAmmo === 0) {
         if (time - lastShotTimeRef.current > 500) {
             playSound('EMPTY');
             lastShotTimeRef.current = time;
         }
    }

    // 3. Spawning Zombies
    const difficultyReduction = elapsedSeconds * ZOMBIE_DIFFICULTY_RAMP;
    const currentSpawnRate = Math.max(ZOMBIE_SPAWN_RATE_MIN, ZOMBIE_SPAWN_RATE_INITIAL - difficultyReduction);

    if (time - lastSpawnTimeRef.current > currentSpawnRate) {
        spawnZombie(canvas, player.pos, elapsedSeconds);
        lastSpawnTimeRef.current = time;
    }

    // 4. Spawning Items
    if (time - lastItemSpawnTimeRef.current > ITEM_SPAWN_INTERVAL) {
        spawnItem(canvas);
        lastItemSpawnTimeRef.current = time;
    }

    // 5. Update Projectiles
    bulletsRef.current.forEach(b => {
        // Grenade/Smoke Logic
        if (b.type === ProjectileType.GRENADE || b.type === ProjectileType.SMOKE) {
            if (b.targetPos) {
                const distToTarget = Math.hypot(b.targetPos.x - b.pos.x, b.targetPos.y - b.pos.y);
                if (distToTarget < THROW_SPEED) {
                    // Arrived
                    b.active = false;
                    explodeProjectile(b);
                } else {
                    b.pos.x += b.velocity.x;
                    b.pos.y += b.velocity.y;
                }
            }
        } else {
            // Normal Bullet Logic
            b.pos.x += b.velocity.x;
            b.pos.y += b.velocity.y;
            b.lifeTime--;
        }

        if (
            b.pos.x < 0 || b.pos.x > canvas.width || 
            b.pos.y < 0 || b.pos.y > canvas.height || 
            b.lifeTime <= 0
        ) {
            b.active = false;
        }
    });

    // 6. Update Zombies & Collisions
    zombiesRef.current.forEach(z => {
        // Move towards player
        const angleToPlayer = Math.atan2(player.pos.y - z.pos.y, player.pos.x - z.pos.x);
        z.pos.x += Math.cos(angleToPlayer) * z.speed;
        z.pos.y += Math.sin(angleToPlayer) * z.speed;

        // Zombie vs Player
        const distToPlayer = Math.hypot(player.pos.x - z.pos.x, player.pos.y - z.pos.y);
        if (distToPlayer < player.radius + z.radius) {
            player.hp -= z.damage;
            z.active = false;
            createParticles(z.pos, '#ef4444', 10);
            playSound('PLAYER_HIT');
            if (player.hp <= 0) {
                player.active = false;
                handleGameOver();
            }
        }

        // Projectile vs Zombie
        bulletsRef.current.forEach(b => {
            if (!b.active) return;
            if (b.type !== ProjectileType.BULLET) return; // Grenades don't hit on impact, they explode at target

            const distToBullet = Math.hypot(b.pos.x - z.pos.x, b.pos.y - z.pos.y);
            if (distToBullet < z.radius + 5) {
                z.hp -= b.damage;
                b.active = false;
                shotsHitRef.current++;
                createParticles(z.pos, '#10b981', 3);
                playSound('HIT');

                if (z.hp <= 0) {
                    z.active = false;
                    scoreRef.current += 10;
                    createParticles(z.pos, '#10b981', 15);
                }
            }
        });
    });

    // 7. Item Collisions
    itemsRef.current.forEach(item => {
        const dist = Math.hypot(player.pos.x - item.pos.x, player.pos.y - item.pos.y);
        if (dist < player.radius + item.radius) {
            collectItem(player, item);
        }
    });

    // 8. Update Particles
    particlesRef.current.forEach(p => {
        p.pos.x += p.velocity.x;
        p.pos.y += p.velocity.y;
        p.lifeTime--;
        p.alpha = p.lifeTime / p.maxLifeTime;
        if (p.lifeTime <= 0) p.active = false;
    });

    // Cleanup
    bulletsRef.current = bulletsRef.current.filter(e => e.active);
    zombiesRef.current = zombiesRef.current.filter(e => e.active);
    particlesRef.current = particlesRef.current.filter(e => e.active);
    itemsRef.current = itemsRef.current.filter(e => e.active);

    setHudData({
        hp: Math.max(0, player.hp),
        score: scoreRef.current,
        ammo: player.ammo[player.weapon],
        weapon: WEAPONS[player.weapon].name,
        inventoryItem: player.inventory ? player.inventory.type : 'NONE',
        inventoryCount: player.inventory ? player.inventory.count : 0
    });
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for(let x=0; x<canvas.width; x+=gridSize) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); }
    for(let y=0; y<canvas.height; y+=gridSize) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke(); }

    // Items
    itemsRef.current.forEach(item => {
        ctx.fillStyle = ITEM_COLORS[item.type];
        ctx.beginPath();
        if (item.type === ItemType.MEDKIT) {
             // Cross shape logic or just box
             const s = item.radius;
             ctx.fillRect(item.pos.x - s/2, item.pos.y - s/2, s, s);
             ctx.fillStyle = '#fff';
             ctx.fillRect(item.pos.x - s/6, item.pos.y - s/3, s/3, s/1.5);
             ctx.fillRect(item.pos.x - s/3, item.pos.y - s/6, s/1.5, s/3);
        } else {
             ctx.arc(item.pos.x, item.pos.y, item.radius, 0, Math.PI * 2);
             ctx.fill();
        }
        
        // Item glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = ITEM_COLORS[item.type];
        ctx.shadowBlur = 0;
    });

    // Particles
    particlesRef.current.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.pos.x, p.pos.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Bullets / Projectiles
    bulletsRef.current.forEach(b => {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        const r = b.type === ProjectileType.BULLET ? 4 : 6;
        ctx.arc(b.pos.x, b.pos.y, r, 0, Math.PI * 2);
        ctx.fill();
    });

    // Zombies
    zombiesRef.current.forEach(z => {
        ctx.fillStyle = z.color;
        ctx.beginPath();
        ctx.arc(z.pos.x, z.pos.y, z.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000'; // Eyes or details
    });

    // Player
    const p = playerRef.current;
    if (p.active) {
        ctx.save();
        ctx.translate(p.pos.x, p.pos.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(5, -4, 20, 8);
        ctx.restore();
    }
  };

  // --- ACTIONS ---

  const fireWeapon = (player: Player, weapon: WeaponStats) => {
      playSound(weapon.type === WeaponType.SHOTGUN ? 'SHOTGUN' : 'SHOOT');

      if (weapon.maxAmmo !== -1) {
          player.ammo[player.weapon]--;
      }

      for(let i=0; i<weapon.projectileCount; i++) {
          const spreadAngle = (Math.random() - 0.5) * weapon.spread;
          const finalAngle = player.angle + spreadAngle;
          
          bulletsRef.current.push({
              id: Math.random().toString(),
              pos: { ...player.pos },
              velocity: {
                  x: Math.cos(finalAngle) * weapon.projectileSpeed,
                  y: Math.sin(finalAngle) * weapon.projectileSpeed
              },
              radius: 4,
              color: '#facc15',
              active: true,
              damage: weapon.damage,
              lifeTime: 100,
              type: ProjectileType.BULLET
          });
      }
      shotsFiredRef.current++;
  };

  const spawnZombie = (canvas: HTMLCanvasElement, playerPos: Vector2, difficultyFactor: number) => {
      let x, y;
      if (Math.random() < 0.5) {
          x = Math.random() < 0.5 ? -ZOMBIE_RADIUS : canvas.width + ZOMBIE_RADIUS;
          y = Math.random() * canvas.height;
      } else {
          x = Math.random() * canvas.width;
          y = Math.random() < 0.5 ? -ZOMBIE_RADIUS : canvas.height + ZOMBIE_RADIUS;
      }

      const extraHp = difficultyFactor * 2;
      const extraSpeed = Math.min(3, difficultyFactor * 0.05);

      zombiesRef.current.push({
          id: Math.random().toString(),
          pos: { x, y },
          radius: ZOMBIE_RADIUS,
          color: '#4ade80',
          active: true,
          hp: 50 + extraHp,
          maxHp: 50 + extraHp,
          speed: ZOMBIE_BASE_SPEED + extraSpeed,
          damage: 10
      });
  };

  const spawnItem = (canvas: HTMLCanvasElement) => {
      if (itemsRef.current.length >= ITEM_MAX_COUNT) return;

      const types = [ItemType.MEDKIT, ItemType.GRENADE, ItemType.SMOKE];
      // Weighted random? Medkit rarer?
      const type = types[Math.floor(Math.random() * types.length)];
      
      const x = randomRange(50, canvas.width - 50);
      const y = randomRange(50, canvas.height - 50);

      itemsRef.current.push({
          id: Math.random().toString(),
          pos: { x, y },
          radius: ITEM_RADIUS,
          color: ITEM_COLORS[type],
          active: true,
          type: type,
          spawnTime: performance.now()
      });
  };

  const collectItem = (player: Player, item: Item) => {
      item.active = false;
      itemsCollectedRef.current++;

      if (item.type === ItemType.MEDKIT) {
          player.hp = Math.min(player.maxHp, player.hp + MEDKIT_HEAL_AMOUNT);
          playSound('POWERUP');
          // Heal particles
          createParticles(player.pos, '#ef4444', 8);
      } else {
          // Grenade or Smoke
          playSound('PICKUP');
          player.inventory = { type: item.type, count: 3 }; // Give 3 of the item
      }
  };

  const explodeProjectile = (proj: Projectile) => {
      if (proj.type === ProjectileType.GRENADE) {
          playSound('EXPLOSION');
          createParticles(proj.pos, '#f59e0b', 20); // Fire
          createParticles(proj.pos, '#57534e', 10); // Smoke

          // AOE Damage
          zombiesRef.current.forEach(z => {
              const dist = Math.hypot(z.pos.x - proj.pos.x, z.pos.y - proj.pos.y);
              if (dist < GRENADE_EXPLOSION_RADIUS) {
                  z.hp -= GRENADE_DAMAGE;
                  if (z.hp <= 0) {
                      z.active = false;
                      scoreRef.current += 10;
                      createParticles(z.pos, '#10b981', 15);
                  }
              }
          });
      } else if (proj.type === ProjectileType.SMOKE) {
          playSound('EXPLOSION'); // Softer sound? reusing explosion for now
          // Create visual smoke cloud
           for(let i=0; i<30; i++) {
              particlesRef.current.push({
                  id: Math.random().toString(),
                  pos: { 
                      x: proj.pos.x + randomRange(-20, 20),
                      y: proj.pos.y + randomRange(-20, 20)
                  },
                  velocity: {
                      x: randomRange(-0.5, 0.5),
                      y: randomRange(-0.5, 0.5)
                  },
                  radius: randomRange(10, 30),
                  color: '#94a3b8',
                  active: true,
                  lifeTime: 300 + randomRange(0, 100),
                  maxLifeTime: 400,
                  alpha: 0.5
              });
          }
          // Note: Full smoke mechanic (blocking vision) requires more complex zombie AI checks, 
          // staying visual only for this iteration.
      }
  };

  const createParticles = (pos: Vector2, color: string, count: number) => {
      for(let i=0; i<count; i++) {
          particlesRef.current.push({
              id: Math.random().toString(),
              pos: { ...pos },
              velocity: {
                  x: (Math.random() - 0.5) * 4,
                  y: (Math.random() - 0.5) * 4
              },
              radius: Math.random() * 3 + 1,
              color: color,
              active: true,
              lifeTime: 30 + Math.random() * 20,
              maxLifeTime: 50,
              alpha: 1
          });
      }
  };

  const handleGameOver = () => {
      const stats: GameStats = {
          kills: scoreRef.current / 10, 
          timeSurvived: (performance.now() - startTimeRef.current) / 1000,
          shotsFired: shotsFiredRef.current,
          accuracy: shotsFiredRef.current > 0 ? shotsHitRef.current / shotsFiredRef.current : 0,
          itemsCollected: itemsCollectedRef.current
      };
      onGameOver(stats);
  };

  return <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight} className="block cursor-crosshair" />;
};

export default GameCanvas;