// The screenshot scenes behind ?shot=start|play|wave|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot,
// so the frame is what a short game really looks like and the same seed always gives
// the same frame.
import { EMBER } from './config.js';
import { SCREEN_OVER, World } from './world.js';

const STEP = 1 / 60;
const SCENES = {
  // Title screen, the ember lit and ash drifting past it.
  start: { seconds: 4, skill: 'idle' },
  // Wave 2 in full swing, the pilot holding the line: stop when the arena is busy.
  play: { seconds: 30, skill: 'sharp', until: (world) => world.wave >= 2 && world.enemies.length >= 4 },
  // Wave 5, hulks included, the arena at its busiest.
  wave: { seconds: 150, skill: 'sharp', until: (world) => world.wave >= 5 && world.enemies.length >= 5 },
  // A hurried pilot who loses the ember: the game-over panel with its final score.
  end: { seconds: 120, skill: 'sloppy' },
};

function nearestEnemy(world) {
  let best = null;
  let bestDistance = Infinity;
  for (const enemy of world.enemies) {
    const distance = Math.hypot(enemy.x - EMBER.x, enemy.y - EMBER.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = enemy;
    }
  }
  return best;
}

function farthestEnemy(world) {
  let best = null;
  let bestDistance = -1;
  for (const enemy of world.enemies) {
    const distance = Math.hypot(enemy.x - EMBER.x, enemy.y - EMBER.y);
    if (distance > bestDistance) {
      bestDistance = distance;
      best = enemy;
    }
  }
  return best;
}

// The autopilot's one decision per step: where to point the warden and whether to fire.
function pilotFor(skill) {
  return (world) => {
    if (world.screen !== 'play') return { aimAngle: world.aimAngle, firing: false, orbit: 0 };
    const target = skill === 'sloppy' ? farthestEnemy(world) : nearestEnemy(world);
    if (target === null) return { aimAngle: world.aimAngle, firing: false, orbit: 0 };
    const angle = Math.atan2(target.y - EMBER.y, target.x - EMBER.x);
    let difference = angle - world.aimAngle;
    while (difference > Math.PI) difference -= Math.PI * 2;
    while (difference < -Math.PI) difference += Math.PI * 2;
    // A sharp pilot still turns at human speed and fires only when truly lined up,
    // so the ash gets close enough to be seen before it burns.
    const aimAngle = world.aimAngle + difference * (skill === 'sloppy' ? 0.25 : 0.7);
    const firing = skill === 'sloppy' ? Math.abs(difference) < 0.05 && world.time % 1 < 0.3 : Math.abs(difference) < 0.08;
    return { aimAngle, firing, orbit: 0 };
  };
}

// Runs one scene from a fresh world and returns the world to render.
export function runShot(scene, seed) {
  const config = SCENES[scene] ?? SCENES.play;
  const sound = {
    shoot() {},
    hit() {},
    pickup() {},
    emberHit() {},
    waveClear() {},
    gameOver() {},
  };
  const world = new World(seed, sound);
  if (scene === 'start') {
    const steps = Math.floor(config.seconds / STEP);
    for (let index = 0; index < steps; index += 1) world.update(STEP, null);
    return world;
  }
  world.startGame();
  const pilot = pilotFor(config.skill);
  const steps = Math.floor(config.seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.screen === SCREEN_OVER) break;
    if (config.until !== undefined && config.until(world)) break;
    world.stepScripted(pilot);
  }
  return world;
}

export function shotInfo(scene, world) {
  return `shot:${scene} wave:${world.wave} score:${world.score} hearts:${world.hearts} state:${world.screen} kills:${world.kills}`;
}
