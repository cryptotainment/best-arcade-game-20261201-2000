// The game's state and rules: waves, scoring, combos, collisions, lives and the
// game-over flow. Rendering never lives here; input only arrives as a plain object.
import {
  COLORS,
  COMBO,
  EMBER,
  ENEMY_KINDS,
  KINDLING,
  PARTICLE_MAX,
  VIEW,
  WARDEN,
  WAVE,
} from './config.js';
import { makeEnemy, makeKindling, makeParticle, makeSpark, spawnPoint, stepEnemy } from './entities.js';
import { makeRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_OVER = 'over';

const STEP = 1 / 60;

export class World {
  constructor(seed, sound) {
    this.rng = makeRandom(seed);
    this.sound = sound;
    this.screen = SCREEN_TITLE;
    this.time = 0;
    this.score = 0;
    this.hearts = EMBER.maxHearts;
    this.wave = 0;
    this.kills = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
    this.waveKills = 0;
    this.enemies = [];
    this.sparks = [];
    this.drops = [];
    this.particles = [];
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.spawnInterval = WAVE.spawnIntervalStart;
    this.clearTimer = 0;
    this.graceTimer = 0;
    this.shake = 0;
    this.aimAngle = -Math.PI / 2;
    this.fireTimer = 0;
    this.paused = false;
    this.waveBanner = '';
    this.titleDrift = [];
    for (let index = 0; index < 7; index += 1) {
      const point = spawnPoint(this.rng);
      this.titleDrift.push(makeEnemy(this.rng.pick(['wisp', 'moth']), point.x, point.y, 0.6, this.rng));
    }
  }

  get multiplier() {
    return Math.min(1 + Math.floor(this.combo / COMBO.perTier), COMBO.maxMultiplier);
  }

  get wardenX() {
    return EMBER.x + Math.cos(this.aimAngle) * WARDEN.orbit;
  }

  get wardenY() {
    return EMBER.y + Math.sin(this.aimAngle) * WARDEN.orbit;
  }

  startGame() {
    this.screen = SCREEN_PLAY;
    this.score = 0;
    this.hearts = EMBER.maxHearts;
    this.kills = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
    this.enemies = [];
    this.sparks = [];
    this.drops = [];
    this.particles = [];
    this.graceTimer = 0;
    this.shake = 0;
    this.beginWave(1);
  }

  beginWave(number) {
    this.wave = number;
    this.screen = SCREEN_PLAY;
    this.waveKills = 0;
    const count = WAVE.baseCount + WAVE.perWave * number;
    const queue = [];
    for (let index = 0; index < count; index += 1) {
      let kind = 'wisp';
      const roll = this.rng.next();
      if (number >= 5 && index === count - 1) kind = 'hulk';
      else if (number >= 3 && roll < 0.18) kind = 'bat';
      else if (number >= 2 && roll < 0.42) kind = 'moth';
      queue.push(kind);
    }
    this.spawnQueue = queue;
    this.spawnInterval = Math.max(
      WAVE.spawnIntervalMin,
      WAVE.spawnIntervalStart - (number - 1) * 0.09,
    );
    this.spawnTimer = 0.6;
    this.waveBanner = `WAVE ${number}`;
  }

  // One fixed step. `input` is { aimAngle, firing, orbit } or null for a scripted step.
  update(dt, input) {
    this.time += dt;
    if (this.screen === SCREEN_TITLE) {
      for (const enemy of this.titleDrift) stepEnemy(enemy, dt, this.time);
      if (this.titleDrift.length < 7) {
        const point = spawnPoint(this.rng);
        this.titleDrift.push(makeEnemy('wisp', point.x, point.y, 0.6, this.rng));
      }
      this.titleDrift = this.titleDrift.filter((enemy) => {
        const distance = Math.hypot(enemy.x - EMBER.x, enemy.y - EMBER.y);
        return distance < 900;
      });
      this.updateParticles(dt);
      return;
    }
    if (this.paused || this.screen === SCREEN_OVER) {
      this.updateParticles(dt);
      return;
    }
    if (input !== null) this.aim(input, dt);
    if (this.screen === SCREEN_CLEAR) {
      this.clearTimer -= dt;
      this.updateParticles(dt);
      if (this.clearTimer <= 0) this.beginWave(this.wave + 1);
      return;
    }
    this.fireTimer -= dt;
    if (input !== null && input.firing && this.fireTimer <= 0) this.fire();
    if (this.graceTimer > 0) this.graceTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2.2);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    this.spawn(dt);
    this.updateEnemies(dt);
    this.updateSparks(dt);
    this.updateDrops(dt);
    this.updateParticles(dt);
    if (this.spawnQueue.length === 0 && this.enemies.length === 0 && this.screen === SCREEN_PLAY) {
      const bonus = WAVE.clearBonus * this.wave;
      this.score += bonus;
      this.screen = SCREEN_CLEAR;
      this.clearTimer = 2.4;
      this.waveBanner = `WAVE ${this.wave} CLEARED  +${bonus}`;
      this.sound.waveClear();
      this.burst(EMBER.x, EMBER.y, COLORS.banner, 26, 260, 0.9, 4);
    }
  }

  aim(input, dt) {
    if (input.aimAngle !== null && input.aimAngle !== undefined) {
      this.aimAngle = input.aimAngle;
    }
    if (input.orbit) this.aimAngle += input.orbit * WARDEN.turnSpeed * dt;
  }

  fire() {
    this.fireTimer = WARDEN.fireInterval;
    const x = this.wardenX + Math.cos(this.aimAngle) * (WARDEN.radius + 6);
    const y = this.wardenY + Math.sin(this.aimAngle) * (WARDEN.radius + 6);
    this.sparks.push(makeSpark(x, y, this.aimAngle));
    this.sound.shoot();
  }

  spawn(dt) {
    if (this.spawnQueue.length === 0) return;
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    this.spawnTimer = this.spawnInterval * this.rng.range(0.7, 1.3);
    const kind = this.spawnQueue.shift();
    const point = spawnPoint(this.rng);
    const speedScale = 1 + (this.wave - 1) * WAVE.speedGrowth;
    this.enemies.push(makeEnemy(kind, point.x, point.y, speedScale, this.rng));
  }

  updateEnemies(dt) {
    for (const enemy of this.enemies) {
      stepEnemy(enemy, dt, this.time);
      const distance = Math.hypot(enemy.x - EMBER.x, enemy.y - EMBER.y);
      if (distance < EMBER.radius + enemy.radius * 0.6) {
        enemy.hp = 0;
        this.hitEmber(enemy);
      }
    }
    this.enemies = this.enemies.filter((enemy) => enemy.hp > 0);
  }

  hitEmber(enemy) {
    this.burst(enemy.x, enemy.y, ENEMY_KINDS[enemy.kind].color, 18, 220, 0.7, 4);
    if (this.graceTimer > 0) return;
    this.hearts -= 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.graceTimer = EMBER.hitGraceSeconds;
    this.shake = 1;
    this.sound.emberHit();
    this.burst(EMBER.x, EMBER.y, COLORS.emberMid, 30, 320, 0.8, 5);
    if (this.hearts <= 0) {
      this.hearts = 0;
      this.screen = SCREEN_OVER;
      this.sound.gameOver();
      this.burst(EMBER.x, EMBER.y, COLORS.emberCore, 60, 420, 1.4, 6);
    }
  }

  updateSparks(dt) {
    for (const spark of this.sparks) {
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.life -= dt;
      for (const enemy of this.enemies) {
        if (enemy.hp <= 0) continue;
        const dx = enemy.x - spark.x;
        const dy = enemy.y - spark.y;
        if (dx * dx + dy * dy < (enemy.radius + spark.radius) * (enemy.radius + spark.radius)) {
          enemy.hp -= 1;
          enemy.flash = 0.12;
          spark.life = 0;
          if (enemy.hp <= 0) this.killEnemy(enemy);
          else this.sound.hit();
          break;
        }
      }
    }
    this.sparks = this.sparks.filter(
      (spark) => spark.life > 0 && spark.x > -40 && spark.x < VIEW.width + 40 && spark.y > -40 && spark.y < VIEW.height + 40,
    );
  }

  killEnemy(enemy) {
    this.kills += 1;
    this.waveKills += 1;
    const gained = enemy.score * this.multiplier;
    this.score += gained;
    this.addCombo(1);
    this.sound.hit();
    this.burst(enemy.x, enemy.y, ENEMY_KINDS[enemy.kind].color, enemy.kind === 'hulk' ? 34 : 14, 240, 0.6, 4);
    if (this.rng.next() < KINDLING.dropChance) {
      this.drops.push(makeKindling(enemy.x, enemy.y, this.rng));
    }
  }

  addCombo(amount) {
    this.combo += amount;
    this.comboTimer = COMBO.windowSeconds;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
  }

  updateDrops(dt) {
    for (const drop of this.drops) {
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      drop.vx *= 0.985;
      drop.vy *= 0.985;
      drop.bob += dt * 5;
      drop.life -= dt;
      const nearWarden = Math.hypot(drop.x - this.wardenX, drop.y - this.wardenY) < WARDEN.radius + drop.radius + 6;
      const nearEmber = Math.hypot(drop.x - EMBER.x, drop.y - EMBER.y) < EMBER.radius + drop.radius;
      if (nearWarden || nearEmber) {
        drop.life = 0;
        const gained = drop.value * this.multiplier;
        this.score += gained;
        this.addCombo(2);
        this.sound.pickup(this.combo);
        this.burst(drop.x, drop.y, COLORS.banner, 10, 160, 0.5, 3);
      }
    }
    this.drops = this.drops.filter((drop) => drop.life > 0);
  }

  updateParticles(dt) {
    for (const particle of this.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.98;
      particle.vy *= 0.98;
      particle.life -= dt;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  burst(x, y, color, count, speed, life, size) {
    const extra = makeParticle(x, y, color, count, speed, life, size, this.rng);
    this.particles.push(...extra);
    if (this.particles.length > PARTICLE_MAX) {
      this.particles.splice(0, this.particles.length - PARTICLE_MAX);
    }
  }

  // Scripted play for the screenshot scenes: same rules, no human.
  stepScripted(pilot) {
    this.update(STEP, pilot(this));
  }
}
