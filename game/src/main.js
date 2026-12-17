// Twin Orbit — boot, canvas scaling, main loop, screenshot staging.
import { W, H, PANELS } from './config.js';
import { world, SCENES, startScene, tick, completeScene, useHint, SHOT, SEED } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - H * scale) / 2)}px`;
}
window.addEventListener('resize', fit);
fit();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) / r.width * W,
    y: (e.clientY - r.top) / r.height * H,
  };
}
attachInput(canvas, toGame);

// Screenshot staging: ?shot=cover|title|hint|complete renders a real,
// frozen mid-game state and flags readiness for the capture tool.
function stageShot(kind) {
  world.frozen = true;
  world.now = 12.4;
  if (kind === 'title') {
    world.difficulty = 1;
    world.screen = 'title';
    world.save = {
      'planetarium:astronomer': { stars: 3, score: 1200 },
      'moonbase:astronomer': { stars: 2, score: 900 },
      'aurora:astronomer': { stars: 3, score: 1100 },
      'eclipse:astronomer': { stars: 1, score: 600 },
    };
  } else if (kind === 'cover') {
    // Clockwork Orrery, Cosmologist: 5 found ringed, streak floater up.
    world.difficulty = 2;
    startScene(8);
    const order = ['banner', 'planetSwap', 'clock', 'cometGone', 'catGone'];
    for (const id of order) if (world.live.some((d) => d.id === id)) world.found.add(id);
    while (world.found.size < 5) {
      const next = world.live.find((d) => !world.found.has(d.id));
      if (!next) break;
      world.found.add(next.id);
    }
    world.score = 1850; world.streak = 5; world.bestStreak = 5;
    world.timeLeft = 96; world.elapsed = 69; world.clicks = 5;
    const lastFound = world.live.find((d) => d.id === 'banner') || world.live[0];
    world.floaters.push({
      x: lastFound.x, y: lastFound.y - lastFound.r - 30,
      text: '+300 ×3', until: world.now + 999, born: world.now - 0.25,
    });
    world.message = ''; world.messageUntil = 0;
  } else if (kind === 'hint') {
    // Moonbase, Astronomer: hint ring up, clock turning red.
    world.difficulty = 1;
    startScene(1);
    const order = ['earthLand', 'flag', 'rover'];
    for (const id of order) if (world.live.some((d) => d.id === id)) world.found.add(id);
    while (world.found.size < 3) {
      const next = world.live.find((d) => !world.found.has(d.id));
      if (!next) break;
      world.found.add(next.id);
    }
    world.score = 820; world.streak = 2; world.bestStreak = 3;
    world.timeLeft = 24; world.elapsed = 156; world.clicks = 5; world.mistakes = 1;
    world.hintsLeft = 3;
    useHint();
    world.hint.until = world.now + 999;
    world.message = ''; world.messageUntil = 0;
  } else if (kind === 'complete') {
    // Comet Garden cleared: confetti mid-rain, stars popped in.
    world.difficulty = 1;
    startScene(9);
    for (const d of world.live) world.found.add(d.id);
    world.score = 1740; world.streak = 8; world.bestStreak = 8;
    world.timeLeft = 63; world.elapsed = 117; world.clicks = 8;
    world.message = ''; world.messageUntil = 0;
    completeScene();
    world.completeAt = world.now - 1.6; // confetti already falling
    for (const p of world.confetti) p.born = world.now - 1.6;
    world.message = ''; world.messageUntil = 0;
  }
  render(ctx);
  window.__shotReady = true;
}

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!world.frozen) world.now += dt;
  tick(dt);
  render(ctx);
  requestAnimationFrame(frame);
}

if (SHOT) stageShot(SHOT);
requestAnimationFrame(frame);

// Debug/playtest hook (also handy for curious astronomers in the console).
window.__game = {
  world, SCENES, startScene, seed: SEED,
  diffScreenPoints(panel = 0) {
    const p = PANELS[panel];
    return world.live.map((d) => ({ id: d.id, x: p.x + d.x, y: p.y + d.y }));
  },
};
