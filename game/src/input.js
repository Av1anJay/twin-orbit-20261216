// Pointer + keyboard input. Quick click = guess; press-and-hold = loupe.
import { BUTTONS, CARD_BUTTONS, PILLS, CARDS, PANELS } from './config.js';
import { world, SCENES, startScene, guess, useHint, togglePause, toggleMute,
  nextScene, toTitle, panelAt } from './world.js';
import { sfx } from './audio.js';

function hit(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

export function attachInput(canvas, toGame) {
  let downAt = 0, downPos = null, loupeTimer = null, loupeOn = false;

  function pressButton(id) {
    sfx('click');
    if (id === 'hint') useHint();
    else if (id === 'pause') togglePause();
    else if (id === 'mute') toggleMute();
    else if (id === 'restart') startScene(world.sceneIndex, world.results.length > 0);
    else if (id === 'scenes') toTitle();
    else if (id === 'replay') {
      if (world.screen === 'summary') startScene(0);
      else startScene(world.sceneIndex, world.results.length > 0);
    } else if (id === 'next') nextScene();
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    world.hover = p;
    if (loupeOn && downPos) {
      const panel = panelAt(p.x, p.y);
      if (panel >= 0) world.loupe = { x: p.x, y: p.y, panel };
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    downAt = performance.now(); downPos = p; loupeOn = false;
    if (world.screen === 'play' && !world.paused && panelAt(p.x, p.y) >= 0) {
      loupeTimer = setTimeout(() => {
        loupeOn = true;
        const panel = panelAt(p.x, p.y);
        world.loupe = { x: p.x, y: p.y, panel };
      }, 260);
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = toGame(e);
    clearTimeout(loupeTimer);
    const wasLoupe = loupeOn;
    loupeOn = false; world.loupe = null;
    if (wasLoupe) { downPos = null; return; } // magnifying spends no guess
    const moved = downPos ? Math.hypot(p.x - downPos.x, p.y - downPos.y) : 99;
    downPos = null;
    if (moved > 14) return;
    click(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    clearTimeout(loupeTimer); loupeOn = false; world.loupe = null; world.hover = null;
  });

  function click(x, y) {
    if (world.screen === 'title') {
      for (let i = 0; i < PILLS.length; i++) {
        if (hit(PILLS[i], x, y)) { world.difficulty = i; sfx('click'); return; }
      }
      for (let i = 0; i < CARDS.length; i++) {
        if (hit(CARDS[i], x, y)) { world.focusCard = i; startScene(i); sfx('click'); return; }
      }
      return;
    }
    if (world.screen === 'complete' || world.screen === 'timeout' || world.screen === 'summary') {
      for (const b of CARD_BUTTONS) {
        if (world.screen === 'timeout' && b.id === 'next') continue;
        if (world.screen === 'summary' && b.id === 'next') continue;
        if (hit(b, x, y)) { pressButton(b.id); return; }
      }
      return;
    }
    // play
    for (const b of BUTTONS) if (hit(b, x, y)) { pressButton(b.id); return; }
    if (!world.paused) guess(x, y);
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (world.screen === 'title') {
      if (k >= '1' && k <= '9') { startScene(Number(k) - 1); return; }
      if (k === '0') { startScene(9); return; }
      if (k === 'd') { world.difficulty = (world.difficulty + 1) % 4; sfx('click'); return; }
      if (k === 'arrowright') world.focusCard = (world.focusCard + 1) % 10;
      else if (k === 'arrowleft') world.focusCard = (world.focusCard + 9) % 10;
      else if (k === 'arrowdown') world.focusCard = (world.focusCard + 5) % 10;
      else if (k === 'arrowup') world.focusCard = (world.focusCard + 5) % 10;
      else if (k === 'enter' || k === ' ') { startScene(world.focusCard); }
      else if (k === 'm') toggleMute();
      if (k.startsWith('arrow') || k === ' ') e.preventDefault();
      return;
    }
    if (world.screen === 'complete' || world.screen === 'timeout' || world.screen === 'summary') {
      if (k === 'enter' || k === ' ') {
        if (world.screen === 'complete') nextScene();
        else if (world.screen === 'summary') toTitle();
        else startScene(world.sceneIndex, world.results.length > 0);
      }
      if (k === 'escape') toTitle();
      if (k === 'm') toggleMute();
      return;
    }
    // play
    if (k === 'h') useHint();
    else if (k === 'p') togglePause();
    else if (k === 'm') toggleMute();
    else if (k === 'r') startScene(world.sceneIndex, world.results.length > 0);
    else if (k === 'escape') { if (world.paused) togglePause(false); else toTitle(); }
    else if (k.startsWith('arrow')) {
      e.preventDefault();
      if (!world.cursor) world.cursor = { x: PANELS[0].x + 302, y: PANELS[0].y + 236 };
      const step = e.shiftKey ? 42 : 16;
      if (k === 'arrowleft') world.cursor.x -= step;
      if (k === 'arrowright') world.cursor.x += step;
      if (k === 'arrowup') world.cursor.y -= step;
      if (k === 'arrowdown') world.cursor.y += step;
      world.cursor.x = Math.max(10, Math.min(1270, world.cursor.x));
      world.cursor.y = Math.max(10, Math.min(710, world.cursor.y));
    } else if ((k === 'enter' || k === ' ') && world.cursor) {
      e.preventDefault();
      guess(world.cursor.x, world.cursor.y);
    }
  });
}
export { SCENES };
