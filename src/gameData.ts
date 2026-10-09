
export const DEFENSES = [
  { type: 'wall', label: 'Wall', cashCost: 1, unlockPoints: 0 }, // cashCost is $1 per unit (display only)
  { type: 'basic-tower', label: 'Basic Tower', cashCost: 10, unlockPoints: 0 },
  { type: 'sniper-tower', label: 'Sniper Tower', cashCost: 25, unlockPoints: 50 },
  { type: 'slow-tower', label: 'Slow Tower', cashCost: 20, unlockPoints: 40 },
  { type: 'aoe-tower', label: 'AOE Tower', cashCost: 30, unlockPoints: 60 },
] as const;

export type DefenseType = typeof DEFENSES[number]['type'];

// Mob and wave types for game logic
export type MobType = 'grunt' | 'fast' | 'tank';

export interface MobSpec {
  type: MobType;
  count: number;
  interval: number; // seconds between spawns
}

export interface WaveData {
  mobs: MobSpec[];
}

// Define 10 waves with different mob types and timings
export const WAVES: WaveData[] = [
  { mobs: [{ type: 'grunt', count: 5, interval: 0.7 }] },
  { mobs: [{ type: 'grunt', count: 8, interval: 0.6 }] },
  { mobs: [{ type: 'grunt', count: 10, interval: 0.5 }, { type: 'fast', count: 2, interval: 0.3 }] },
  { mobs: [{ type: 'grunt', count: 8, interval: 0.5 }, { type: 'fast', count: 4, interval: 0.25 }] },
  { mobs: [{ type: 'grunt', count: 6, interval: 0.5 }, { type: 'fast', count: 6, interval: 0.22 }] },
  { mobs: [{ type: 'grunt', count: 8, interval: 0.45 }, { type: 'fast', count: 6, interval: 0.2 }, { type: 'tank', count: 1, interval: 1.2 }] },
  { mobs: [{ type: 'grunt', count: 10, interval: 0.4 }, { type: 'fast', count: 8, interval: 0.18 }, { type: 'tank', count: 2, interval: 1.1 }] },
  { mobs: [{ type: 'grunt', count: 8, interval: 0.4 }, { type: 'fast', count: 10, interval: 0.16 }, { type: 'tank', count: 3, interval: 1.0 }] },
  { mobs: [{ type: 'grunt', count: 6, interval: 0.35 }, { type: 'fast', count: 12, interval: 0.14 }, { type: 'tank', count: 4, interval: 0.9 }] },
  { mobs: [{ type: 'grunt', count: 10, interval: 0.3 }, { type: 'fast', count: 12, interval: 0.12 }, { type: 'tank', count: 5, interval: 0.8 }] },
];
