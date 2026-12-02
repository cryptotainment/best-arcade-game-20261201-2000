// Ember Keeper — boot and frame loop. Played by a human, or rendered once for a
// screenshot scene (?shot=start|play|wave|end&seed=N).
import { EMBER, VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { draw } from './render.js';
import { runShot, shotInfo } from './shots.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, World } from './world.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function readShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === null) return null;
  const seed = Number.parseInt(params.get('seed') ?? '7', 10);
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}

const shot = readShot();
if (shot !== null) {
  // A screenshot scene: simulate the real rules forward, render once, stop.
  const world = runShot(shot.shot, shot.seed);
  draw(ctx, world);
  document.title = shotInfo(shot.shot, world);
} else {
  const sound = new SoundBank();
  const input = new Input(canvas);
  let world = new World(20261201, sound);

  function aimAngleFromMouse() {
    if (!input.mouseSeen) return null;
    return Math.atan2(input.mouseY - EMBER.y, input.mouseX - EMBER.x);
  }

  function frameInput() {
    return {
      aimAngle: aimAngleFromMouse(),
      firing: input.firing,
      orbit: input.orbitDirection,
    };
  }

  function handlePressed() {
    for (const key of input.takePressed()) {
      if (key === 'm') sound.toggleMute();
      if (key === 'p' && (world.screen === SCREEN_PLAY || world.paused)) {
        world.paused = !world.paused;
      }
      if (key === 'r' && world.screen === SCREEN_OVER) {
        world = new World((Math.random() * 0xffffffff) >>> 0, sound);
        world.startGame();
      }
      if (key === ' ' && world.screen === SCREEN_TITLE) {
        sound.unlock();
        world.startGame();
      }
    }
  }

  canvas.addEventListener('mousedown', () => {
    sound.unlock();
    if (world.screen === SCREEN_TITLE) world.startGame();
    else if (world.screen === SCREEN_OVER) {
      world = new World((Math.random() * 0xffffffff) >>> 0, sound);
      world.startGame();
    }
  });

  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    handlePressed();
    accumulator += elapsed;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      world.update(STEP, frameInput());
      accumulator -= STEP;
      steps += 1;
    }
    if (steps === 5) accumulator = 0;
    draw(ctx, world);
    requestAnimationFrame(frame);
  }
  draw(ctx, world);
  requestAnimationFrame(frame);
  void VIEW;
}
