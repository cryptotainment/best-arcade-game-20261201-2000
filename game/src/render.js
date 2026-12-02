// Every pixel the player sees: the arena, the ember, the warden, the enemies, the
// particles and the HUD. The world hands this file state; it never changes it.
import { COLORS, EMBER, VIEW, WARDEN } from './config.js';
import { ENEMY_KINDS } from './config.js';
import { SCREEN_CLEAR, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { makeRandom } from './random.js';

// The night sky is fixed: the same stars in every game, so a screenshot is stable.
const stars = [];
{
  const rng = makeRandom(20261201);
  for (let index = 0; index < 130; index += 1) {
    stars.push({
      x: rng.range(0, VIEW.width),
      y: rng.range(0, VIEW.height),
      radius: rng.range(0.6, 2.1),
      twinkle: rng.range(0, Math.PI * 2),
      speed: rng.range(0.6, 2.2),
    });
  }
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-8, -3, -4, -9, 0, -4);
  ctx.bezierCurveTo(4, -9, 8, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? COLORS.heart : COLORS.heartEmpty;
  ctx.fill();
  if (filled) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-3, -4, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWisp(ctx, enemy, time) {
  const wobble = Math.sin(time * 6 + enemy.wobble) * 2;
  ctx.save();
  ctx.translate(enemy.x, enemy.y + wobble);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = ENEMY_KINDS.wisp.color;
  ctx.beginPath();
  ctx.arc(0, 6, enemy.radius + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = ENEMY_KINDS.wisp.color;
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ENEMY_KINDS.wisp.core;
  ctx.beginPath();
  ctx.arc(-4, -3, 3.4, 0, Math.PI * 2);
  ctx.arc(4, -3, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a4d';
  ctx.beginPath();
  ctx.arc(-4, -3, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -3, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBat(ctx, enemy, time) {
  const flap = Math.sin(time * 14 + enemy.wobble) * 0.5;
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(Math.sin(time * 2 + enemy.wobble) * 0.2);
  ctx.fillStyle = ENEMY_KINDS.bat.color;
  ctx.beginPath();
  ctx.moveTo(-enemy.radius, 0);
  ctx.quadraticCurveTo(-enemy.radius - 10, -14 - flap * 12, -enemy.radius - 18, -4 - flap * 10);
  ctx.quadraticCurveTo(-enemy.radius - 6, 2, -enemy.radius, 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(enemy.radius, 0);
  ctx.quadraticCurveTo(enemy.radius + 10, -14 - flap * 12, enemy.radius + 18, -4 - flap * 10);
  ctx.quadraticCurveTo(enemy.radius + 6, 2, enemy.radius, 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ENEMY_KINDS.bat.core;
  ctx.beginPath();
  ctx.arc(-4, -2, 2.4, 0, Math.PI * 2);
  ctx.arc(4, -2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMoth(ctx, enemy, time) {
  const flutter = Math.sin(time * 22 + enemy.wobble) * 0.6;
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.fillStyle = ENEMY_KINDS.moth.color;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(-8, -flutter * 6, 9, 5, -0.5 - flutter * 0.3, 0, Math.PI * 2);
  ctx.ellipse(8, -flutter * 6, 9, 5, 0.5 + flutter * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = ENEMY_KINDS.moth.core;
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHulk(ctx, enemy, time) {
  const pulse = 1 + Math.sin(time * 3 + enemy.wobble) * 0.05;
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = ENEMY_KINDS.hulk.color;
  ctx.beginPath();
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const radius = index % 2 === 0 ? enemy.radius + 8 : enemy.radius - 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = ENEMY_KINDS.hulk.core;
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d0b1e';
  ctx.beginPath();
  ctx.arc(-7, -4, 3, 0, Math.PI * 2);
  ctx.arc(7, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, enemy, time) {
  if (enemy.flash > 0) {
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (enemy.kind === 'wisp') drawWisp(ctx, enemy, time);
  else if (enemy.kind === 'bat') drawBat(ctx, enemy, time);
  else if (enemy.kind === 'moth') drawMoth(ctx, enemy, time);
  else drawHulk(ctx, enemy, time);
  if (enemy.maxHp > 1 && enemy.hp < enemy.maxHp) {
    const width = enemy.radius * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(enemy.x - width / 2, enemy.y - enemy.radius - 12, width, 4);
    ctx.fillStyle = '#7dff8a';
    ctx.fillRect(enemy.x - width / 2, enemy.y - enemy.radius - 12, width * (enemy.hp / enemy.maxHp), 4);
  }
}

function drawEmber(ctx, world) {
  const flicker = 1 + Math.sin(world.time * 7) * 0.05 + Math.sin(world.time * 13.7) * 0.03;
  const grace = world.graceTimer > 0 && Math.floor(world.time * 12) % 2 === 0;
  const glow = ctx.createRadialGradient(EMBER.x, EMBER.y, 8, EMBER.x, EMBER.y, 190 * flicker);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
  glow.addColorStop(0.35, 'rgba(255, 140, 66, 0.22)');
  glow.addColorStop(1, 'rgba(239, 71, 111, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(EMBER.x, EMBER.y, 190 * flicker, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(
    EMBER.x - 8, EMBER.y - 10, 4,
    EMBER.x, EMBER.y, EMBER.radius * flicker,
  );
  body.addColorStop(0, COLORS.emberCore);
  body.addColorStop(0.55, COLORS.emberMid);
  body.addColorStop(1, COLORS.emberEdge);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(EMBER.x, EMBER.y, EMBER.radius * flicker, 0, Math.PI * 2);
  ctx.fill();
  // The flame tongue on top.
  ctx.fillStyle = grace ? 'rgba(255,255,255,0.85)' : COLORS.emberCore;
  ctx.beginPath();
  ctx.moveTo(EMBER.x - 12, EMBER.y - EMBER.radius * 0.55);
  ctx.quadraticCurveTo(EMBER.x - 4 + Math.sin(world.time * 9) * 4, EMBER.y - EMBER.radius * 1.5, EMBER.x + 2, EMBER.y - EMBER.radius * 1.15);
  ctx.quadraticCurveTo(EMBER.x + 10, EMBER.y - EMBER.radius * 0.7, EMBER.x + 12, EMBER.y - EMBER.radius * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(EMBER.x, EMBER.y, EMBER.radius + 10, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWarden(ctx, world) {
  const x = world.wardenX;
  const y = world.wardenY;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 230, 109, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 10]);
  ctx.beginPath();
  ctx.arc(EMBER.x, EMBER.y, WARDEN.orbit, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Aim spoke from the ember through the warden.
  ctx.strokeStyle = 'rgba(255, 230, 109, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(EMBER.x + Math.cos(world.aimAngle) * (EMBER.radius + 6), EMBER.y + Math.sin(world.aimAngle) * (EMBER.radius + 6));
  ctx.lineTo(x - Math.cos(world.aimAngle) * (WARDEN.radius + 2), y - Math.sin(world.aimAngle) * (WARDEN.radius + 2));
  ctx.stroke();
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, 'rgba(255, 230, 109, 0.8)');
  glow.addColorStop(1, 'rgba(255, 230, 109, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath();
  ctx.arc(x, y, WARDEN.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c00';
  ctx.beginPath();
  ctx.arc(x - 4, y - 4, 3.4, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 3, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  // Score, top centre.
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW.width / 2, 16);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(String(world.score), VIEW.width / 2, 34);
  // Combo, under the score.
  if (world.combo >= 4) {
    ctx.fillStyle = COLORS.banner;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(`COMBO x${world.multiplier}  ·  ${world.combo} in a row`, VIEW.width / 2, 82);
    const fraction = world.comboTimer / 3;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(VIEW.width / 2 - 60, 106, 120, 5);
    ctx.fillStyle = COLORS.banner;
    ctx.fillRect(VIEW.width / 2 - 60, 106, 120 * Math.max(0, fraction), 5);
  }
  // Lives, top left corner.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('EMBER', 28, 16);
  for (let index = 0; index < EMBER.maxHearts; index += 1) {
    drawHeart(ctx, 40 + index * 34, 52, 22, index < world.hearts);
  }
  // Wave, top right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW.width - 28, 16);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(String(Math.max(1, world.wave)), VIEW.width - 28, 34);
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`${world.kills} banished`, VIEW.width - 28, 82);
  // Hints, bottom left.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(185, 179, 217, 0.75)';
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText('Mouse aims · click or hold Space to shoot · ← → orbit · P pause · M sound', 28, VIEW.height - 28);
}

function overlay(ctx, alpha) {
  ctx.fillStyle = `rgba(5, 6, 18, ${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(12, 14, 34, 0.88)';
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 18);
  ctx.fill();
  ctx.stroke();
}

function drawTitle(ctx, world) {
  overlay(ctx, 0.45);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 76px system-ui, sans-serif';
  ctx.fillText('EMBER KEEPER', VIEW.width / 2, 128);
  ctx.fillStyle = COLORS.text;
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText('The last ember burns. The dark sends its ash to snuff it out.', VIEW.width / 2, 224);
  ctx.fillText('You are the Warden. Keep the light alive.', VIEW.width / 2, 258);
  panel(ctx, VIEW.width / 2 - 390, 320, 780, 148);
  ctx.fillStyle = COLORS.text;
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillText('MOUSE aims the warden  ·  CLICK or SPACE shoots sparks', VIEW.width / 2, 344);
  ctx.fillText('← → orbit the ember  ·  catch kindling for combos', VIEW.width / 2, 378);
  ctx.fillText('3 hearts guard the ember — lose one when ash gets through', VIEW.width / 2, 412);
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS SPACE TO BEGIN', VIEW.width / 2, 512);
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText('a last-light arcade game · waves grow darker · how long can you keep it burning?', VIEW.width / 2, 556);
  void world;
}

function drawClear(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 52px system-ui, sans-serif';
  ctx.fillText(world.waveBanner, VIEW.width / 2, 120);
  ctx.fillStyle = COLORS.text;
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('The ember steadies. The dark gathers again…', VIEW.width / 2, 196);
}

function drawOver(ctx, world) {
  overlay(ctx, 0.55);
  panel(ctx, VIEW.width / 2 - 320, 130, 640, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.emberEdge;
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.fillText('THE LIGHT WENT OUT', VIEW.width / 2, 158);
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 232);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText(String(world.score), VIEW.width / 2, 256);
  ctx.fillStyle = COLORS.text;
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(`Wave ${world.wave}  ·  ${world.kills} banished  ·  best combo ${world.bestCombo}`, VIEW.width / 2, 340);
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO KINDLE AGAIN', VIEW.width / 2, 420);
}

export function draw(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const magnitude = world.shake * 9;
    const dx = Math.sin(world.time * 97.3) * magnitude;
    const dy = Math.cos(world.time * 113.7) * magnitude;
    ctx.translate(dx, dy);
  }
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, COLORS.backgroundTop);
  sky.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);
  for (const star of stars) {
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(world.time * star.speed + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawEmber(ctx, world);
  for (const drop of world.drops) {
    const pulse = 1 + Math.sin(drop.bob) * 0.15;
    const glow = ctx.createRadialGradient(drop.x, drop.y, 1, drop.x, drop.y, 26 * pulse);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.7)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(drop.x, drop.y);
    ctx.rotate(drop.bob * 0.4);
    ctx.fillStyle = COLORS.banner;
    ctx.beginPath();
    ctx.moveTo(0, -drop.radius);
    ctx.lineTo(drop.radius * 0.7, 0);
    ctx.lineTo(0, drop.radius);
    ctx.lineTo(-drop.radius * 0.7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  for (const enemy of world.enemies) drawEnemy(ctx, enemy, world.time);
  if (world.screen === SCREEN_TITLE) {
    for (const enemy of world.titleDrift) drawEnemy(ctx, enemy, world.time);
  }
  for (const spark of world.sparks) {
    ctx.strokeStyle = 'rgba(255, 230, 109, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(spark.x - spark.vx * 0.016, spark.y - spark.vy * 0.016);
    ctx.lineTo(spark.x, spark.y);
    ctx.stroke();
    ctx.fillStyle = '#fff7c0';
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (world.screen !== SCREEN_TITLE) drawWarden(ctx, world);
  ctx.restore();
  if (world.screen !== SCREEN_TITLE) drawHud(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world);
  else if (world.screen === SCREEN_CLEAR) drawClear(ctx, world);
  else if (world.screen === SCREEN_OVER) drawOver(ctx, world);
  else if (world.paused) {
    overlay(ctx, 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    ctx.font = '800 52px system-ui, sans-serif';
    ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2 - 30);
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillText('Press P to keep the watch', VIEW.width / 2, VIEW.height / 2 + 24);
  }
}
