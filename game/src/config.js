// Ember Keeper — tuning and constants. One place for every number the game balances on,
// so a tweak here is a tweak everywhere.
export const VIEW = { width: 1280, height: 720 };
export const EMBER = { x: 640, y: 360, radius: 46, maxHearts: 3, hitGraceSeconds: 1.2 };
export const WARDEN = {
  orbit: 118,
  radius: 15,
  fireInterval: 0.18,
  sparkSpeed: 540,
  sparkRadius: 5,
  sparkLife: 1.1,
  turnSpeed: 5.2,
};
export const FIELD = { margin: 24 };

// Enemy kinds: each one a different shape, speed, toughness and score.
export const ENEMY_KINDS = {
  wisp: { radius: 13, speed: 62, hp: 1, score: 10, color: '#b7a6ff', core: '#efe9ff' },
  bat: { radius: 17, speed: 48, hp: 2, score: 25, color: '#ff7a59', core: '#ffd9cc' },
  moth: { radius: 11, speed: 96, hp: 1, score: 20, color: '#8fd6ff', core: '#e6f6ff' },
  hulk: { radius: 30, speed: 30, hp: 6, score: 100, color: '#ff4d6d', core: '#ffd0da' },
};

export const KINDLING = { radius: 9, life: 6, score: 15, dropChance: 0.38 };
export const COMBO = { windowSeconds: 3, perTier: 8, maxMultiplier: 5 };
export const WAVE = {
  baseCount: 6,
  perWave: 4,
  spawnIntervalStart: 0.95,
  spawnIntervalMin: 0.34,
  speedGrowth: 0.07,
  clearBonus: 50,
  hulkEvery: 5,
};
export const PARTICLE_MAX = 420;
export const COLORS = {
  backgroundTop: '#0b1026',
  backgroundBottom: '#1a0b26',
  emberCore: '#ffd166',
  emberMid: '#ff8c42',
  emberEdge: '#ef476f',
  ring: '#3d348b',
  spark: '#ffe66d',
  text: '#f8f4ff',
  dimText: '#b9b3d9',
  heart: '#ff5d73',
  heartEmpty: '#3a3357',
  banner: '#ffd166',
};
