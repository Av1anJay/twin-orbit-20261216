// All rendering: title observatory, twin panels, HUD, loupe, result cards.
import { W, H, PANELS, DIFFS, BUTTONS, CARD_BUTTONS, PILLS, CARDS, FONT, SERIF } from './config.js';
import { world, SCENES, scene, diff, remaining, multiplier, fmtTime } from './world.js';
import { rr, circ, ell, poly, line, rect, grad, glow, text, stars, starShape, TAU } from './draw.js';

const GOLD = '#f2d492', CREAM = '#f6efdc', INK = '#141a30';

function backdrop(c, title = false) {
  grad(c, 0, 0, W, H, [[0, '#070b22'], [0.55, '#0e1738'], [1, '#1a1440']]);
  stars(c, 'backdrop', 150, W, H);
  // shooting stars on a slow cycle (pure ambience, same for everyone)
  for (let i = 0; i < 3; i++) {
    const cycle = (world.now * 0.14 + i * 0.37) % 1;
    if (cycle > 0.16) continue;
    const u = cycle / 0.16;
    const sx = 180 + i * 420 + u * 260, sy = 40 + i * 70 + u * 110;
    const g = c.createLinearGradient(sx, sy, sx - 110, sy - 46);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.save(); c.globalAlpha = Math.sin(u * Math.PI);
    c.strokeStyle = g; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - 110, sy - 46); c.stroke();
    circ(c, sx, sy, 3, '#ffffff');
    c.restore();
  }
  // decorative orbit rings
  c.save(); c.globalAlpha = 0.16; c.strokeStyle = '#8fb8e8'; c.lineWidth = 1.6;
  for (const [x, y, rx, ry, rot] of [[1120, 96, 210, 58, -0.4], [120, 640, 260, 70, 0.35], [640, 360, 720, 210, -0.12]]) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.stroke();
  }
  c.restore();
  if (title) {
    glow(c, 1120, 96, 60, '#f2d492', 0.3); circ(c, 1120, 96, 13, '#e8c87a');
    ell(c, 1120, 96, 30, 8, 'rgba(242,212,146,0.75)', -0.4);
  }
}

function button(c, b, label, opts = {}) {
  const hover = world.hover && world.hover.x >= b.x && world.hover.x <= b.x + b.w &&
    world.hover.y >= b.y && world.hover.y <= b.y + b.h;
  rr(c, b.x, b.y, b.w, b.h, 13);
  c.fillStyle = opts.primary ? (hover ? '#ffd98a' : GOLD) : (hover ? '#2c3a66' : '#1d2748');
  c.fill();
  c.strokeStyle = opts.primary ? '#fff2cc' : 'rgba(242,212,146,0.55)';
  c.lineWidth = 1.8; c.stroke();
  text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, opts.size || 19,
    opts.primary ? INK : CREAM, 'center', 800);
  if (b.key && !opts.noKey) {
    text(c, b.key, b.x + b.w - 17, b.y + 13, 10.5, opts.primary ? 'rgba(20,26,48,0.6)' : 'rgba(246,239,220,0.55)', 'center', 800);
  }
}

function drawPanel(c, panelIndex, shakeX) {
  const p = PANELS[panelIndex];
  const sc = scene();
  const active = panelIndex === 1 ? new Set(world.live.map((d) => d.id)) : new Set();
  c.save();
  c.translate(shakeX, 0);
  // brass frame + shadow
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
  rr(c, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 16);
  c.fillStyle = '#8a6d3b'; c.fill();
  c.restore();
  rr(c, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 16);
  c.strokeStyle = '#e8c87a'; c.lineWidth = 2.4; c.stroke();
  rr(c, p.x, p.y, p.w, p.h, 12); c.clip();
  c.save(); c.translate(p.x, p.y);
  sc.draw(c, active, world.now);
  drawOverlays(c, panelIndex);
  c.restore();
  // panel plaque
  const label = panelIndex === 0 ? '✦ ORIGINAL' : '✦ THE TWIN';
  rr(c, p.x + 12, p.y + p.h - 38, 128, 27, 8);
  c.fillStyle = 'rgba(10,14,34,0.78)'; c.fill();
  c.strokeStyle = 'rgba(242,212,146,0.6)'; c.lineWidth = 1.4; c.stroke();
  text(c, label, p.x + 76, p.y + p.h - 24, 13.5, GOLD, 'center', 800, FONT, 1.5);
  c.restore();
}

// markers/hint/particles in panel-local coords (drawn on both panels)
function drawOverlays(c, panelIndex) {
  if (world.hint) {
    const pulse = 1 + Math.sin(world.now * 5) * 0.045;
    c.save();
    c.beginPath(); c.arc(world.hint.cx, world.hint.cy, 84 * pulse, 0, TAU);
    c.strokeStyle = 'rgba(255,217,138,0.95)'; c.lineWidth = 4;
    c.setLineDash([13, 10]); c.lineDashOffset = -world.now * 36; c.stroke();
    c.beginPath(); c.arc(world.hint.cx, world.hint.cy, 84 * pulse, 0, TAU);
    c.strokeStyle = 'rgba(20,26,48,0.45)'; c.lineWidth = 8;
    c.setLineDash([13, 10]); c.lineDashOffset = -world.now * 36 + 11.5; c.stroke();
    c.restore();
    starShape(c, world.hint.cx, world.hint.cy - 84 * pulse, 11, '#ffd98a');
  }
  for (const d of world.live) {
    if (!world.found.has(d.id)) continue;
    const r = Math.max(27, Math.min(42, d.r * 0.78));
    c.save();
    c.beginPath(); c.arc(d.x, d.y, r, 0, TAU);
    c.strokeStyle = 'rgba(16,40,32,0.65)'; c.lineWidth = 8; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, r, 0, TAU);
    c.strokeStyle = '#3fe0a8'; c.lineWidth = 4.5; c.stroke();
    // tick badge
    const bx = d.x + r * 0.78, by = d.y - r * 0.78;
    circ(c, bx, by, 13, '#0e7a54');
    c.beginPath(); c.arc(bx, by, 13, 0, TAU);
    c.strokeStyle = '#d8ffef'; c.lineWidth = 2.4; c.stroke();
    c.beginPath();
    c.moveTo(bx - 6, by + 0.5); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 6.5, by - 5);
    c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }
  for (const m of world.marks) {
    if (m.panel !== panelIndex) continue;
    const a = Math.max(0, (m.until - world.now) / 0.9);
    c.save(); c.globalAlpha = a;
    circ(c, m.x, m.y, 21, 'rgba(160,30,40,0.85)');
    line(c, m.x - 9, m.y - 9, m.x + 9, m.y + 9, '#ffffff', 5);
    line(c, m.x + 9, m.y - 9, m.x - 9, m.y + 9, '#ffffff', 5);
    c.restore();
  }
  for (const pt of world.particles) {
    const age = world.now - pt.born;
    const x = pt.x + pt.vx * age, y = pt.y + pt.vy * age + 130 * age * age;
    c.save(); c.globalAlpha = Math.max(0, 1 - age / pt.life);
    circ(c, x, y, pt.size, pt.color);
    c.restore();
  }
  for (const f of world.floaters) {
    const age = world.now - f.born;
    c.save(); c.globalAlpha = Math.max(0, 1 - age / 1.15);
    text(c, f.text, f.x, f.y - age * 42, f.bad ? 21 : 25,
      f.bad ? '#ff8a7a' : '#ffd98a', 'center', 900);
    c.restore();
  }
}

function drawPlay(c) {
  const sc = scene(), d = diff();
  // header: scene name left
  text(c, sc.name, 24, 40, sc.name.length > 21 ? 24 : 30, CREAM, 'left', 800, SERIF);
  text(c, `${sc.sub} · ${d.name}`, 24, 72, 16, 'rgba(200,214,245,0.85)', 'left', 600);
  // big counter centre
  const rem = remaining();
  const counter = world.screen === 'complete' ? 'All differences found!'
    : rem === 1 ? '1 difference still hiding' : `${rem} differences still hiding`;
  rr(c, 372, 14, 536, 62, 16);
  c.fillStyle = 'rgba(16,22,48,0.88)'; c.fill();
  c.strokeStyle = 'rgba(242,212,146,0.7)'; c.lineWidth = 2; c.stroke();
  text(c, counter, 640, 40, 33, GOLD, 'center', 900);
  // pips under counter
  const total = world.live.length, pipGap = 26;
  const startX = 640 - ((total - 1) * pipGap) / 2;
  world.live.forEach((dd, i) => {
    const x = startX + i * pipGap;
    if (world.found.has(dd.id)) {
      circ(c, x, 92, 8.5, '#3fe0a8');
      c.beginPath();
      c.moveTo(x - 4, 92.5); c.lineTo(x - 1, 95.5); c.lineTo(x + 4.5, 88.5);
      c.strokeStyle = '#0a2e22'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
    } else {
      c.beginPath(); c.arc(x, 92, 8.5, 0, TAU);
      c.strokeStyle = 'rgba(246,239,220,0.75)'; c.lineWidth = 2.2; c.stroke();
      text(c, '?', x, 93, 12, 'rgba(246,239,220,0.9)', 'center', 800);
    }
  });
  // score / streak / clock right
  text(c, `SCORE ${world.score.toLocaleString('en-US')}`, 1256, 34, 25, CREAM, 'right', 900);
  const streakTxt = world.streak > 1 ? `streak ×${multiplier()}  (${world.streak} in a row)` : `streak ×${multiplier()}`;
  text(c, streakTxt, 1256, 64, 16.5, world.streak > 1 ? '#7ae0c8' : 'rgba(200,214,245,0.8)', 'right', 700);
  if (d.time > 0) {
    const urgent = world.timeLeft < 30 && world.screen === 'play';
    const pulse = urgent ? 1 + Math.sin(world.now * 7) * 0.06 : 1;
    c.save(); c.translate(1186, 92); c.scale(pulse, pulse);
    text(c, `◷ ${fmtTime(world.timeLeft)}`, 70, 0, 24, urgent ? '#ff8a7a' : GOLD, 'right', 900);
    c.restore();
  } else {
    text(c, `☾ zen · ${fmtTime(world.elapsed)}`, 1256, 92, 20, '#a8e0c8', 'right', 800);
  }
  // timer bar
  rect(c, 0, 112, W, 7, 'rgba(255,255,255,0.12)');
  if (d.time > 0) {
    const frac = Math.max(0, world.timeLeft / d.time);
    const col = frac > 0.45 ? '#3fe0a8' : frac > 0.2 ? '#f2c53a' : '#ff6a5a';
    rect(c, 0, 112, W * frac, 7, col);
    if (frac <= 0.2 && world.screen === 'play') {
      c.save(); c.globalAlpha = 0.35 + Math.sin(world.now * 7) * 0.3;
      rect(c, 0, 112, W * frac, 7, '#ffffff'); c.restore();
    }
  } else {
    rect(c, 0, 112, W, 7, 'rgba(122,224,200,0.4)');
  }
  // panels (with wrong-click shake)
  let shakeX = 0;
  if (world.now < world.shakeUntil) {
    shakeX = Math.sin((world.shakeUntil - world.now) * 70) * 7;
  }
  drawPanel(c, 0, shakeX);
  drawPanel(c, 1, shakeX);
  // footer
  text(c, 'HINTS', 24, 642, 14, 'rgba(200,214,245,0.8)', 'left', 800, FONT, 2);
  for (let i = 0; i < diff().hints; i++) {
    const x = 34 + i * 30;
    if (i < world.hintsLeft) { glow(c, x, 672, 15, '#ffd98a', 0.6); starShape(c, x, 672, 11, '#ffd98a'); }
    else starShape(c, x, 672, 11, 'rgba(160,170,200,0.35)');
  }
  text(c, 'hold a panel', 1256, 644, 15, 'rgba(200,214,245,0.85)', 'right', 600);
  text(c, 'to magnify 🔍', 1256, 668, 15, 'rgba(200,214,245,0.85)', 'right', 600);
  text(c, 'click either picture', 1256, 692, 15, 'rgba(200,214,245,0.65)', 'right', 600);
  for (const b of BUTTONS) {
    const label = b.id === 'pause' ? (world.paused ? 'Resume' : 'Pause')
      : b.id === 'mute' ? (world.muted ? 'Muted' : 'Sound')
      : b.id === 'hint' ? `Hint (${world.hintsLeft})` : b.label;
    button(c, b, label, { primary: b.id === 'hint' && world.hintsLeft > 0, size: 18 });
  }
  // toast message
  if (world.message && world.now < world.messageUntil && world.screen === 'play') {
    c.save();
    c.font = `700 17px ${FONT}`;
    const wdt = c.measureText(world.message).width + 40;
    rr(c, Math.max(16, 640 - wdt / 2), 602 - 14, wdt, 30, 15);
    c.fillStyle = 'rgba(10,14,34,0.85)'; c.fill();
    c.strokeStyle = 'rgba(242,212,146,0.5)'; c.lineWidth = 1.4; c.stroke();
    text(c, world.message, 640, 602 + 1, 17, CREAM, 'center', 700);
    c.restore();
  }
  if (world.loupe) drawLoupe(c);
  if (world.cursor && world.screen === 'play') {
    const { x, y } = world.cursor;
    c.save();
    c.beginPath(); c.arc(x, y, 17, 0, TAU);
    c.strokeStyle = GOLD; c.lineWidth = 2.6; c.stroke();
    line(c, x - 24, y, x - 10, y, GOLD, 2.6); line(c, x + 10, y, x + 24, y, GOLD, 2.6);
    line(c, x, y - 24, x, y - 10, GOLD, 2.6); line(c, x, y + 10, x, y + 24, GOLD, 2.6);
    circ(c, x, y, 2.6, GOLD);
    c.restore();
  }
  if (world.paused && world.screen === 'play') {
    rect(c, 0, 119, W, 601, 'rgba(6,9,26,0.82)');
    text(c, '☾  Paused', 640, 330, 54, CREAM, 'center', 800, SERIF);
    text(c, 'The stars wait for no one — except you. Press P or Resume.', 640, 382, 20, 'rgba(220,230,250,0.9)', 'center', 600);
  }
}

function drawLoupe(c) {
  const { x, y, panel } = world.loupe;
  const p = PANELS[panel];
  const lx = x - p.x, ly = y - p.y, R = 108, zoom = 2.1;
  // handle
  line(c, x + R * 0.68, y + R * 0.68, x + R * 1.18, y + R * 1.18, '#8a6d3b', 17);
  line(c, x + R * 0.68, y + R * 0.68, x + R * 1.18, y + R * 1.18, '#c9a45c', 10);
  c.save();
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip();
  rect(c, x - R, y - R, R * 2, R * 2, '#0a1024');
  c.translate(x, y); c.scale(zoom, zoom); c.translate(-lx, -ly);
  scene().draw(c, panel === 1 ? new Set(world.live.map((d) => d.id)) : new Set(), world.now);
  drawOverlays(c, panel);
  c.restore();
  c.beginPath(); c.arc(x, y, R, 0, TAU);
  c.strokeStyle = '#8a6d3b'; c.lineWidth = 11; c.stroke();
  c.beginPath(); c.arc(x, y, R, 0, TAU);
  c.strokeStyle = '#e8c87a'; c.lineWidth = 4; c.stroke();
  c.save(); c.globalAlpha = 0.2;
  ell(c, x - 38, y - 52, 46, 20, '#ffffff', -0.6);
  c.restore();
}

function drawTitle(c) {
  text(c, '✦  TWIN ORBIT  ✦', 640, 62, 58, CREAM, 'center', 800, SERIF, 4);
  text(c, 'The Double Observatory — every scene exists twice. Spot what changed.', 640, 108, 20.5, 'rgba(214,226,250,0.92)', 'center', 600);
  text(c, 'Click either picture. Hold to magnify. Wrong clicks cost time.', 640, 136, 16.5, 'rgba(180,198,235,0.8)', 'center', 600);
  // difficulty pills
  PILLS.forEach((pill, i) => {
    const sel = world.difficulty === i;
    const hover = world.hover && world.hover.x >= pill.x && world.hover.x <= pill.x + pill.w &&
      world.hover.y >= pill.y && world.hover.y <= pill.y + pill.h;
    rr(c, pill.x, pill.y, pill.w, pill.h, 22);
    c.fillStyle = sel ? GOLD : (hover ? '#2c3a66' : 'rgba(29,39,72,0.9)');
    c.fill();
    c.strokeStyle = sel ? '#fff2cc' : 'rgba(242,212,146,0.5)'; c.lineWidth = 1.8; c.stroke();
    text(c, DIFFS[i].name, pill.x + pill.w / 2, pill.y + 23, 18.5, sel ? INK : CREAM, 'center', 800);
  });
  text(c, DIFFS[world.difficulty].blurb, 640, 228, 15.5, 'rgba(242,212,146,0.9)', 'center', 700);
  // lifetime progress from the save file
  let bestScore = 0, totalStars = 0;
  for (const key of Object.keys(world.save)) {
    bestScore = Math.max(bestScore, world.save[key].score || 0);
    totalStars += world.save[key].stars || 0;
  }
  if (bestScore > 0) {
    text(c, `★ ${totalStars} stars collected · best scene score ${bestScore.toLocaleString('en-US')}`,
      1256, 40, 16, 'rgba(242,212,146,0.9)', 'right', 700);
  }
  // scene cards with live miniature previews
  SCENES.forEach((sc, i) => {
    const card = CARDS[i];
    const hover = world.hover && world.hover.x >= card.x && world.hover.x <= card.x + card.w &&
      world.hover.y >= card.y && world.hover.y <= card.y + card.h;
    const focused = world.focusCard === i;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
    rr(c, card.x, card.y, card.w, card.h, 15);
    c.fillStyle = '#141d3e'; c.fill();
    c.restore();
    rr(c, card.x, card.y, card.w, card.h, 15);
    c.strokeStyle = focused || hover ? GOLD : 'rgba(150,175,230,0.4)';
    c.lineWidth = focused || hover ? 3 : 1.6; c.stroke();
    // preview (cover-crop of the real scene)
    c.save();
    rr(c, card.x + 9, card.y + 9, card.w - 18, 116, 10); c.clip();
    const scale = (card.w - 18) / 604;
    c.translate(card.x + 9, card.y + 9 - (472 * scale - 116) / 2);
    c.scale(scale, scale);
    sc.draw(c, new Set(), world.now);
    c.restore();
    text(c, `${i + 1}. ${sc.name}`, card.x + 14, card.y + 148, sc.name.length > 19 ? 15.5 : 17.5, CREAM, 'left', 800, SERIF);
    const sub = sc.sub.length > 23 ? sc.sub.slice(0, 22) + '…' : sc.sub;
    text(c, sub, card.x + 14, card.y + 172, 13, 'rgba(190,205,240,0.85)', 'left', 600);
    // best stars for this scene (any difficulty)
    let best = 0;
    for (const d of DIFFS) {
      const rec = world.save[`${sc.id}:${d.id}`];
      if (rec) best = Math.max(best, rec.stars);
    }
    for (let s = 0; s < 3; s++) {
      starShape(c, card.x + card.w - 66 + s * 24, card.y + 173, 10,
        s < best ? '#ffd98a' : 'rgba(160,170,200,0.3)');
    }
  });
  text(c, 'Arrow keys + Enter start a scene · D changes difficulty · H hint · P pause · M mute · R restart', 640, 700, 15, 'rgba(180,198,235,0.75)', 'center', 600);
}

function starRow(c, cx, y, stars, size = 30) {
  // stars pop in one by one after the card lands
  const age = world.now - world.completeAt;
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    if (i < stars) {
      const u = Math.max(0, Math.min(1, (age - 0.25 - i * 0.28) / 0.3));
      const pop = u <= 0 ? 0 : 1 + Math.sin(u * Math.PI) * 0.55 * (1 - u);
      if (u > 0) {
        glow(c, x, y, size * 1.5, '#ffd98a', 0.55);
        starShape(c, x, y, size * pop, '#ffd98a');
      } else starShape(c, x, y, size, 'rgba(160,170,200,0.3)');
    } else starShape(c, x, y, size, 'rgba(160,170,200,0.3)');
  }
}

function drawConfetti(c) {
  for (const p of world.confetti) {
    const age = world.now - p.born;
    const y = p.y + p.vy * age;
    if (y > H + 30) continue;
    const x = p.x + p.vx * age + Math.sin(age * 3 + p.rot) * 16;
    c.save();
    c.translate(x, y); c.rotate(p.rot + p.spin * age);
    c.globalAlpha = Math.max(0, Math.min(1, (H - y) / 160));
    rect(c, -p.w / 2, -p.h / 2, p.w, p.h, p.color);
    c.restore();
  }
}

function drawCard(c) {
  rect(c, 0, 0, W, H, 'rgba(5,8,22,0.55)');
  const x = 385, y = 128, w = 510, h = 466;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
  rr(c, x, y, w, h, 22); c.fillStyle = '#131c3e'; c.fill();
  c.restore();
  rr(c, x, y, w, h, 22);
  c.strokeStyle = GOLD; c.lineWidth = 2.6; c.stroke();
  stars(c, 'card', 26, w, 120);
  return { x, y, w, h };
}

function drawComplete(c) {
  const { x, y, w } = drawCard(c);
  const res = world.results.find((r) => r.scene === world.sceneIndex) || {};
  text(c, '✦ Scene Cleared ✦', 640, y + 52, 38, CREAM, 'center', 800, SERIF);
  text(c, scene().name, 640, y + 92, 20, GOLD, 'center', 700, SERIF);
  starRow(c, 640, y + 134, res.stars || 1, 27);
  const rows = [
    [`Differences found`, `${res.total ?? world.live.length} / ${res.total ?? world.live.length}`],
    [`Time`, fmtTime(res.elapsed ?? world.elapsed)],
    [`Mistakes`, `${res.mistakes ?? 0}`],
    [`Hints used`, `${res.hintsUsed ?? 0}`],
    [`Best streak`, `${world.bestStreak} in a row`],
  ];
  if (res.timeBonus) rows.push(['Time bonus', `+${res.timeBonus}`]);
  if (res.cleanBonus) rows.push(['Flawless bonus', `+${res.cleanBonus}`]);
  rows.forEach(([k, v], i) => {
    const ry = y + 180 + i * 28;
    text(c, k, x + 64, ry, 18.5, 'rgba(205,218,248,0.9)', 'left', 600);
    text(c, v, x + w - 64, ry, 18.5, CREAM, 'right', 800);
    if (i < rows.length - 1) line(c, x + 64, ry + 14, x + w - 64, ry + 14, 'rgba(150,175,230,0.18)', 1.4);
  });
  text(c, `SCORE  ${world.score.toLocaleString('en-US')}`, 640, y + 180 + rows.length * 28 + 6, 25, GOLD, 'center', 900);
  const last = world.sceneIndex + 1 >= SCENES.length;
  for (const b of CARD_BUTTONS) {
    const label = b.id === 'next' ? (last ? 'Tour ★' : 'Next ▸') : b.label;
    button(c, b, label, { primary: b.id === 'next', noKey: true });
  }
}

function drawTimeout(c) {
  const { x, y, w } = drawCard(c);
  text(c, '☀ Dawn Breaks', 640, y + 58, 40, CREAM, 'center', 800, SERIF);
  text(c, scene().name, 640, y + 100, 20, GOLD, 'center', 700, SERIF);
  text(c, `${remaining()} difference${remaining() === 1 ? '' : 's'} slipped away with the night.`, 640, y + 162, 20, 'rgba(220,230,250,0.92)', 'center', 600);
  text(c, `You found ${world.found.size} of ${world.live.length}.`, 640, y + 196, 20, 'rgba(220,230,250,0.92)', 'center', 600);
  starRow(c, 640, y + 262, 0, 26);
  text(c, `SCORE  ${world.score.toLocaleString('en-US')}`, 640, y + 330, 25, GOLD, 'center', 900);
  for (const b of CARD_BUTTONS) {
    if (b.id === 'next') continue;
    button(c, b, b.id === 'replay' ? 'Try Again' : b.label, { primary: b.id === 'replay', noKey: true });
  }
}

function drawSummary(c) {
  const { x, y, w } = drawCard(c);
  text(c, '★ Tour Complete ★', 640, y + 52, 38, CREAM, 'center', 800, SERIF);
  const totalStars = world.results.reduce((s, r) => s + r.stars, 0);
  text(c, `${totalStars} stars across ${world.results.length} observatories`, 640, y + 94, 19, GOLD, 'center', 700);
  SCENES.forEach((sc, i) => {
    const res = world.results.find((r) => r.scene === i);
    const ry = y + 122 + i * 23.5;
    text(c, sc.name, x + 56, ry, 17.5, 'rgba(220,230,250,0.92)', 'left', 600, SERIF);
    if (res) {
      for (let s = 0; s < 3; s++) {
        starShape(c, x + w - 128 + s * 26, ry, 10.5, s < res.stars ? '#ffd98a' : 'rgba(160,170,200,0.3)');
      }
    } else {
      text(c, 'not visited', x + w - 56, ry, 15, 'rgba(170,185,220,0.6)', 'right', 600);
    }
  });
  text(c, `FINAL SCORE  ${world.score.toLocaleString('en-US')}`, 640, y + 122 + 10 * 23.5 + 14, 26, GOLD, 'center', 900);
  button(c, CARD_BUTTONS[0], 'Tour Again', { primary: true, noKey: true });
  button(c, CARD_BUTTONS[2], 'Scenes', { noKey: true });
}

export function render(c) {
  if (world.screen === 'title') { backdrop(c, true); drawTitle(c); return; }
  backdrop(c);
  drawPlay(c);
  if (world.screen === 'complete') { drawComplete(c); drawConfetti(c); }
  else if (world.screen === 'timeout') drawTimeout(c);
  else if (world.screen === 'summary') drawSummary(c);
}
