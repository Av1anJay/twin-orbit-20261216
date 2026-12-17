// Game state and rules for Twin Orbit.
import { DIFFS, PANELS } from './config.js';
import { SCENES_A } from './scenes-a.js';
import { SCENES_B } from './scenes-b.js';
import { SCENES_C } from './scenes-c.js';
import { rng, shuffle, hashStr } from './random.js';
import { sfx, setMuted } from './audio.js';

export const SCENES = [...SCENES_A, ...SCENES_B, ...SCENES_C];

const params = new URLSearchParams(location.search);
export const SEED = (() => {
  const s = parseInt(params.get('seed'), 10);
  return Number.isFinite(s) ? s : Math.floor(Math.random() * 1e9);
})();
export const SHOT = params.get('shot');

function loadSave() {
  try { return JSON.parse(localStorage.getItem('twin-orbit-save') || '{}'); }
  catch (e) { return {}; }
}
export const world = {
  screen: 'title', // title | play | complete | summary | timeout
  difficulty: 1,
  sceneIndex: 0,
  live: [],            // active difference objects for this run
  found: new Set(),
  score: 0, streak: 0, bestStreak: 0,
  mistakes: 0, clicks: 0, hintsUsed: 0, hintsLeft: 3,
  timeLeft: 0, elapsed: 0, paused: false,
  hint: null,          // {id, cx, cy, until}
  marks: [],           // transient wrong-click crosses {panel,x,y,until}
  particles: [], floaters: [],
  shakeUntil: 0, flashUntil: 0, completeAt: -9,
  confetti: [],
  results: [],         // per-scene results this tour
  muted: false,
  focusCard: 0,        // keyboard focus on title
  cursor: null,        // keyboard crosshair {x,y} in canvas coords
  loupe: null,         // {x,y,panel} while magnifying
  hover: null,
  message: '', messageUntil: 0,
  save: loadSave(),
  frozen: !!SHOT,      // screenshot staging freezes the clock
  now: 0,
};
try { world.muted = localStorage.getItem('twin-orbit-muted') === '1'; } catch (e) { /* private mode */ }
setMuted(world.muted);

export function scene() { return SCENES[world.sceneIndex]; }
export function diff() { return DIFFS[world.difficulty]; }
export function remaining() { return world.live.length - world.found.size; }
export function multiplier() { return Math.min(5, 1 + Math.floor(world.streak / 2)); }

export function startScene(index, keepTour = false) {
  world.sceneIndex = index;
  const d = diff(), sc = scene();
  const rand = rng(SEED ^ hashStr(sc.id + ':' + d.id));
  const count = Math.min(d.count, sc.diffs.length);
  // Prefer a spread: shuffle, then greedily keep picks far from earlier ones.
  const pool = shuffle(sc.diffs, rand);
  const picked = [];
  for (const cand of pool) {
    if (picked.length >= count) break;
    if (picked.every((p) => Math.hypot(p.x - cand.x, p.y - cand.y) > 105)) picked.push(cand);
  }
  for (const cand of pool) {
    if (picked.length >= count) break;
    if (!picked.includes(cand)) picked.push(cand);
  }
  world.live = picked;
  world.found = new Set();
  world.streak = 0; world.bestStreak = 0;
  world.mistakes = 0; world.clicks = 0; world.hintsUsed = 0;
  world.hintsLeft = d.hints;
  world.timeLeft = d.time; world.elapsed = 0;
  world.paused = false; world.hint = null;
  world.marks = []; world.particles = []; world.floaters = [];
  world.confetti = [];
  world.loupe = null;
  if (!keepTour) { world.score = 0; world.results = []; }
  world.screen = 'play';
  say(`${sc.name} — find ${count} difference${count === 1 ? '' : 's'}`);
}
export function say(msg, secs = 2.6) {
  world.message = msg;
  world.messageUntil = world.now + secs;
  const el = document.getElementById('status');
  if (el) el.textContent = msg;
}
export function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return i;
  }
  return -1;
}
export function guess(x, y) {
  if (world.screen !== 'play' || world.paused) return;
  const panel = panelAt(x, y);
  if (panel < 0) return;
  const p = PANELS[panel];
  const lx = x - p.x, ly = y - p.y;
  world.clicks++;
  // nearest unfound difference within its radius
  let best = null, bestD = Infinity;
  for (const d of world.live) {
    if (world.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - lx, d.y - ly);
    if (dist <= Math.max(d.r, 34) && dist < bestD) { best = d; bestD = dist; }
  }
  if (best) {
    world.found.add(best.id);
    world.streak++; world.bestStreak = Math.max(world.bestStreak, world.streak);
    const pts = 100 * multiplier();
    world.score += pts;
    if (world.hint && world.hint.id === best.id) world.hint = null;
    burst(best.x, best.y);
    const mult = multiplier();
    world.floaters.push({
      x: best.x, y: best.y - best.r - 6,
      text: mult > 1 ? `+${pts} ×${mult}` : `+${pts}`,
      until: world.now + 1.15, born: world.now,
    });
    sfx('find', world.streak - 1);
    say(`${best.label} — ${remaining()} still hiding`);
    if (remaining() === 0) completeScene();
  } else {
    // clicking an already-found difference is not a mistake
    const already = world.live.some((d) => world.found.has(d.id) &&
      Math.hypot(d.x - lx, d.y - ly) <= Math.max(d.r, 34));
    if (already) { world.clicks--; return; }
    world.mistakes++;
    world.streak = 0;
    world.score = Math.max(0, world.score - 50);
    if (diff().time > 0) world.timeLeft = Math.max(0, world.timeLeft - diff().wrongSecs);
    world.marks.push({ panel, x: lx, y: ly, until: world.now + 0.9 });
    world.floaters.push({
      x: lx, y: ly - 34, bad: true,
      text: diff().time > 0 ? `−50 · −${diff().wrongSecs}s` : '−50',
      until: world.now + 1.0, born: world.now,
    });
    world.shakeUntil = world.now + 0.32;
    sfx('wrong');
    say(diff().time > 0
      ? `Not there — −50 pts, −${diff().wrongSecs}s`
      : 'Not there — −50 pts');
    if (diff().time > 0 && world.timeLeft <= 0) timeoutScene();
  }
}
function burst(x, y) {
  const rand = rng((x * 131 + y * 17 + world.found.size * 977) >>> 0);
  for (let i = 0; i < 22; i++) {
    const a = rand() * Math.PI * 2, sp = 40 + rand() * 130;
    world.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      born: world.now, life: 0.55 + rand() * 0.4,
      color: ['#ffd98a', '#7ae0c8', '#ffffff', '#ff9ac0'][i % 4],
      size: 2 + rand() * 3,
    });
  }
}
export function useHint() {
  if (world.screen !== 'play' || world.paused) return;
  if (world.hintsLeft <= 0) { say('No hints left — trust your eyes'); return; }
  const left = world.live.filter((d) => !world.found.has(d.id));
  if (!left.length) return;
  const rand = rng(SEED ^ hashStr('hint:' + scene().id + ':' + world.hintsUsed + ':' + world.found.size));
  const target = left[Math.floor(rand() * left.length)];
  // ring centre offset from the target so it narrows, not pinpoints
  const ang = rand() * Math.PI * 2, off = 34 + rand() * 26;
  world.hint = {
    id: target.id,
    cx: Math.max(56, Math.min(548, target.x + Math.cos(ang) * off)),
    cy: Math.max(56, Math.min(416, target.y + Math.sin(ang) * off)),
    until: world.now + 4.5,
  };
  world.hintsLeft--; world.hintsUsed++;
  world.score = Math.max(0, world.score - 75);
  if (diff().time > 0) world.timeLeft = Math.max(1, world.timeLeft - 5);
  sfx('hint');
  say('Somewhere inside the dashed ring… (−75 pts)');
}
export function togglePause(force) {
  if (world.screen !== 'play') return;
  world.paused = force !== undefined ? force : !world.paused;
  say(world.paused ? 'Paused — the stars wait' : 'Back to the eyepiece');
}
export function toggleMute() {
  world.muted = !world.muted;
  setMuted(world.muted);
  try { localStorage.setItem('twin-orbit-muted', world.muted ? '1' : '0'); } catch (e) { /* ignore */ }
  say(world.muted ? 'Sound off' : 'Sound on');
}
function starsFor() {
  let s = 3;
  if (world.mistakes >= 2 || world.hintsUsed >= 2) s = 2;
  if (world.mistakes >= 5 || world.hintsUsed >= 3) s = 1;
  if (diff().time > 0 && world.timeLeft < diff().time * 0.12 && s > 1) s--;
  return Math.max(1, s);
}
export function completeScene() {
  const d = diff();
  const timeBonus = d.time > 0 ? Math.round(world.timeLeft) * 5 : 0;
  const cleanBonus = world.mistakes === 0 ? 250 : 0;
  world.score += timeBonus + cleanBonus;
  const result = {
    scene: world.sceneIndex, name: scene().name,
    stars: starsFor(), timeBonus, cleanBonus,
    mistakes: world.mistakes, hintsUsed: world.hintsUsed,
    elapsed: Math.round(world.elapsed), score: world.score,
    total: world.live.length,
  };
  world.results = world.results.filter((r) => r.scene !== world.sceneIndex);
  world.results.push(result);
  // persist best stars/score per scene+difficulty
  const key = `${scene().id}:${d.id}`;
  const prev = world.save[key] || { stars: 0, score: 0 };
  world.save[key] = { stars: Math.max(prev.stars, result.stars), score: Math.max(prev.score, world.score) };
  try { localStorage.setItem('twin-orbit-save', JSON.stringify(world.save)); } catch (e) { /* ignore */ }
  world.screen = 'complete';
  world.completeAt = world.now;
  // confetti rain over the results card (deterministic spread)
  const crand = rng((world.sceneIndex + 3) * 7919 + world.score);
  world.confetti = Array.from({ length: 110 }, (_, i) => ({
    x: 120 + crand() * 1040, y: -30 - crand() * 260,
    vx: (crand() - 0.5) * 60, vy: 130 + crand() * 150,
    rot: crand() * Math.PI, spin: (crand() - 0.5) * 9,
    w: 7 + crand() * 7, h: 4 + crand() * 5,
    color: ['#ffd98a', '#7ae0c8', '#ff9ac0', '#8fb8e8', '#ffffff'][i % 5],
    born: world.now,
  }));
  sfx('complete');
  say(`${scene().name} cleared — ${result.stars} star${result.stars > 1 ? 's' : ''}`);
}
function timeoutScene() {
  world.screen = 'timeout';
  sfx('timeout');
  say('Dawn breaks — the differences scatter');
}
export function nextScene() {
  if (world.sceneIndex + 1 < SCENES.length) startScene(world.sceneIndex + 1, true);
  else { world.screen = 'summary'; say('Tour complete'); }
}
export function toTitle() {
  world.screen = 'title'; world.paused = false; world.loupe = null;
}
export function tick(dt) {
  if (world.screen === 'play' && !world.paused && !world.frozen) {
    world.elapsed += dt;
    if (diff().time > 0) {
      world.timeLeft -= dt;
      if (world.timeLeft <= 0) { world.timeLeft = 0; timeoutScene(); }
    }
  }
  world.particles = world.particles.filter((p) => world.now - p.born < p.life);
  world.floaters = world.floaters.filter((f) => world.now < f.until);
  world.marks = world.marks.filter((m) => world.now < m.until);
  if (world.hint && world.now > world.hint.until) world.hint = null;
}
export function fmtTime(secs) {
  secs = Math.max(0, Math.ceil(secs));
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}
