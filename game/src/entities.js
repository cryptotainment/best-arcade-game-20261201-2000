// Factories and motion for everything that moves: enemies, sparks, kindling and sparks
// of light. Each factory returns a plain object; the world owns the rules that move them.
import { ENEMY_KINDS, KINDLING, VIEW, WARDEN } from './config.js';

export function makeEnemy(kind, x, y, speedScale, rng) {
  const spec = ENEMY_KINDS[kind];
  return {
    kind,
    x,
    y,
    radius: spec.radius,
    hp: spec.hp,
    maxHp: spec.hp,
    speed: spec.speed * speedScale * rng.range(0.9, 1.1),
    score: spec.score,
    wobble: rng.range(0, Math.PI * 2),
    wobbleSpeed: rng.range(1.4, 2.6),
    wobbleDepth: kind === 'bat' ? 42 : kind === 'moth' ? 26 : 8,
    drift: rng.range(-14, 14),
    flash: 0,
  };
}

// A point on the arena's edge, just outside the view, facing the ember.
export function spawnPoint(rng) {
  const side = rng.int(0, 3);
  const pad = 30;
  if (side === 0) return { x: rng.range(0, VIEW.width), y: -pad };
  if (side === 1) return { x: VIEW.width + pad, y: rng.range(0, VIEW.height) };
  if (side === 2) return { x: rng.range(0, VIEW.width), y: VIEW.height + pad };
  return { x: -pad, y: rng.range(0, VIEW.height) };
}

export function makeSpark(x, y, angle) {
  return {
    x,
    y,
    vx: Math.cos(angle) * WARDEN.sparkSpeed,
    vy: Math.sin(angle) * WARDEN.sparkSpeed,
    radius: WARDEN.sparkRadius,
    life: WARDEN.sparkLife,
  };
}

export function makeKindling(x, y, rng) {
  const angle = rng.angle();
  const speed = rng.range(24, 60);
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: KINDLING.radius,
    life: KINDLING.life,
    value: KINDLING.score,
    bob: rng.range(0, Math.PI * 2),
  };
}

export function makeParticle(x, y, color, count, speed, life, size, rng) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const angle = rng.angle();
    const velocity = rng.range(speed * 0.3, speed);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: rng.range(life * 0.5, life),
      maxLife: life,
      size: rng.range(size * 0.5, size * 1.4),
      color,
    });
  }
  return particles;
}

// One step of an enemy's drift toward the ember, with its own sideways wobble.
export function stepEnemy(enemy, dt, time) {
  const dx = 640 - enemy.x;
  const dy = 360 - enemy.y;
  const distance = Math.hypot(dx, dy) || 1;
  const wobble = Math.sin(time * enemy.wobbleSpeed + enemy.wobble) * enemy.wobbleDepth;
  const nx = dx / distance;
  const ny = dy / distance;
  enemy.x += (nx * enemy.speed + -ny * wobble * 0.4 + enemy.drift * 0.2) * dt;
  enemy.y += (ny * enemy.speed + nx * wobble * 0.4) * dt;
  if (enemy.flash > 0) enemy.flash -= dt;
}
