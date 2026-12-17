// Scenes 9–10 (v2). Same contract as scenes-a/b: draw(c, D, t) paints
// panel-local 604×472; D holds the difference ids active on this panel.
import { rr, circ, ell, poly, line, rect, grad, glow, text, stars, moon, pine,
  person, telescope, sign, clockFace, flag, starShape, bird, lampPost,
  windowGrid, FONT, SERIF, TAU } from './draw.js';
import { rng } from './random.js';

/* ---------------- 9 · The Clockwork Orrery ---------------- */
function drawOrrery(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#191233'], [0.6, '#241a44'], [1, '#2e1f3a']]);
  // arched window with night sky
  c.save();
  c.beginPath();
  c.moveTo(150, 268); c.lineTo(150, 120);
  c.quadraticCurveTo(302, 6, 454, 120); c.lineTo(454, 268); c.closePath(); c.clip();
  grad(c, 150, 0, 304, 268, [[0, '#060a24'], [1, '#16255c']]);
  stars(c, 'orrery-win', 90, 604, 260);
  // comet streaks across the window (one vanishes in the twin)
  const comet = (x, y, len, col) => {
    const g = c.createLinearGradient(x, y, x - len, y + len * 0.42);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = g; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len, y + len * 0.42); c.stroke();
    glow(c, x, y, 16, col, 0.8); circ(c, x, y, 4, '#ffffff');
  };
  comet(398, 62, 92, '#bfe8ff');
  if (!D.has('cometGone')) comet(268, 96, 64, '#ffd9ec');
  moon(c, 196, 74, 24, D.has('moonPhase') ? 0.35 : 0.9);
  // distant hills + pine silhouettes
  poly(c, [[150, 268], [150, 226], [240, 198], [330, 224], [420, 200], [454, 220], [454, 268]], '#0d1736');
  pine(c, 196, 244, 1.15, '#081226'); pine(c, 420, 240, 1.3, '#081226');
  pine(c, 382, 252, 0.9, '#0a1630');
  c.restore();
  // window frame + mullions
  c.beginPath();
  c.moveTo(150, 268); c.lineTo(150, 120);
  c.quadraticCurveTo(302, 6, 454, 120); c.lineTo(454, 268);
  c.strokeStyle = '#c9a45c'; c.lineWidth = 7; c.stroke();
  line(c, 302, 26, 302, 268, 'rgba(201,164,92,0.8)', 5);
  line(c, 150, 168, 454, 168, 'rgba(201,164,92,0.8)', 5);
  rect(c, 138, 264, 328, 12, '#8a6d3b');
  // wall clock + hanging lanterns
  clockFace(c, 76, 96, 34, D.has('clock') ? 11 : 10, D.has('clock') ? 58 : 8);
  lampPost(c, 78, 300, 1.05, !D.has('lanternOut'));
  lampPost(c, 528, 300, 1.05, true);
  // banner over the window
  sign(c, 302, 288, 318, 40, D.has('banner') ? 'GEARS & GALAXIES' : 'BRASS & STARDUST', '#3a2a5e', '#f2d492', 20);
  starShape(c, 158, 288, 9, '#f2d492'); starShape(c, 446, 288, 9, '#f2d492');
  // bookshelves either side
  const shelf = (x, seed) => {
    const r = rng(seed);
    rr(c, x, 150, 92, 196, 6); c.fillStyle = '#2c1f3e'; c.fill();
    c.strokeStyle = '#8a6d3b'; c.lineWidth = 3; c.stroke();
    const cols = ['#7a3a4a', '#3a5e7a', '#3f7a52', '#8a6d3b', '#5e3a7a', '#a85a3a'];
    for (let row = 0; row < 3; row++) {
      const y = 196 + row * 56;
      rect(c, x + 5, y + 30, 82, 6, '#8a6d3b');
      let bx = x + 9;
      while (bx < x + 76) {
        const bw = 8 + r() * 7, bh = 24 + r() * 12;
        rect(c, bx, y + 30 - bh, bw, bh, cols[Math.floor(r() * cols.length)]);
        bx += bw + 2.5;
      }
    }
  };
  shelf(24, 41); shelf(488, 97);
  // one book turns gold / a globe on the right shelf
  if (D.has('goldBook')) { rect(c, 52, 196, 12, 30, '#ffd98a'); }
  circ(c, 534, 176, 17, D.has('globe') ? '#4a7fd8' : '#3fae8a');
  ell(c, 528, 170, 8, 5, 'rgba(255,255,255,0.4)');
  line(c, 518, 192, 550, 192, '#8a6d3b', 4);
  // floor
  grad(c, 0, 360, 604, 112, [[0, '#241838'], [1, '#170f28']]);
  rect(c, 0, 358, 604, 5, '#c9a45c');
  ell(c, 302, 446, 210, 20, 'rgba(94,58,122,0.5)');
  // the great orrery: pedestal, rings, planets on arms
  poly(c, [[262, 448], [342, 448], [326, 392], [278, 392]], '#4a3a5e');
  rr(c, 252, 440, 100, 12, 5); c.fillStyle = '#8a6d3b'; c.fill();
  const cx = 302, cy = 372;
  c.save(); c.translate(cx, cy);
  for (const [rx, ry, rot] of [[150, 44, -0.16], [112, 34, 0.1], [74, 24, -0.05]]) {
    c.save(); c.rotate(rot);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU);
    c.strokeStyle = 'rgba(232,200,122,0.75)'; c.lineWidth = 3; c.stroke();
    c.restore();
  }
  line(c, 0, 18, 0, -34, '#c9a45c', 6);
  glow(c, 0, -44, 44, '#ffd98a', 0.75);
  circ(c, 0, -44, 21, '#f7c85a');
  circ(c, -6, -50, 6, 'rgba(255,246,214,0.85)');
  const planet = (x, y, r, col, ring) => {
    line(c, 0, -6, x, y, 'rgba(201,164,92,0.85)', 3);
    circ(c, x, y, r, col);
    ell(c, x - r * 0.35, y - r * 0.35, r * 0.4, r * 0.25, 'rgba(255,255,255,0.45)');
    if (ring) ell(c, x, y + 2, r * 1.9, r * 0.5, 'rgba(232,200,122,0.85)', -0.25);
  };
  planet(-142, -52, 13, D.has('planetSwap') ? '#7ae0c8' : '#d98a6a', false);
  planet(118, -78, 16, '#8fb8e8', true);
  planet(-72, -96, 10, '#b8a8e0', false);
  if (!D.has('planetGone')) planet(64, -118, 9, '#e88ab0', false);
  planet(150, -8, 11, D.has('planetSwap') ? '#d98a6a' : '#7ae0c8', false);
  c.restore();
  // astronomer + cat watching
  person(c, 150, 452, 1.25, D.has('coat') ? '#3f7a52' : '#7a3a4a', '#e8b48c', 'cap', '#2c3a66');
  // cat on the pedestal step (vanishes in the twin)
  if (!D.has('catGone')) {
    ell(c, 430, 438, 22, 13, '#23202e');
    circ(c, 448, 426, 11, '#23202e');
    poly(c, [[440, 420], [442, 408], [448, 418]], '#23202e');
    poly(c, [[452, 418], [458, 408], [459, 420]], '#23202e');
    circ(c, 444, 425, 2.2, '#ffd98a'); circ(c, 452, 425, 2.2, '#ffd98a');
    c.beginPath(); c.arc(408, 430, 14, Math.PI * 0.9, Math.PI * 1.7);
    c.strokeStyle = '#23202e'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
  }
  // telescope by the window
  telescope(c, 496, 448, 1.15, -0.7, '#d8dee9', D.has('scopeAccent') ? '#3fae8a' : '#c94f4f');
}

/* ---------------- 10 · The Comet Garden ---------------- */
function drawGarden(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#071426'], [0.55, '#0d2440'], [1, '#123528']]);
  // glass dome ribs over the whole scene
  stars(c, 'garden', 120, 604, 300);
  moon(c, 524, 66, 27, D.has('moonPhase') ? 0.45 : 0.95);
  // great comet (tail colour flips)
  const tail = D.has('cometTail') ? 'rgba(255,150,190,0.9)' : 'rgba(150,230,255,0.9)';
  const g = c.createLinearGradient(150, 70, 330, 150);
  g.addColorStop(0, tail); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.strokeStyle = g; c.lineCap = 'round';
  c.lineWidth = 13; c.beginPath(); c.moveTo(150, 70); c.lineTo(330, 150); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(150, 70); c.lineTo(300, 138); c.stroke();
  glow(c, 148, 68, 34, '#cfeeff', 0.85); circ(c, 148, 68, 10, '#ffffff');
  // dome frame
  c.strokeStyle = 'rgba(140,190,220,0.4)'; c.lineWidth = 4;
  for (const fx of [0.18, 0.5, 0.82]) {
    c.beginPath(); c.ellipse(302, 330, 330 * Math.abs(fx - 0.5) * 2 + 26, 322, 0, Math.PI, TAU); c.stroke();
  }
  c.beginPath(); c.ellipse(302, 330, 356, 322, 0, Math.PI, TAU);
  c.strokeStyle = 'rgba(170,215,240,0.55)'; c.lineWidth = 6; c.stroke();
  line(c, 0, 330, 604, 330, 'rgba(140,190,220,0.35)', 4);
  // string lights across the dome (one bulb dies)
  const r = rng(1234);
  for (let s = 0; s < 2; s++) {
    const y0 = 128 + s * 66;
    c.beginPath(); c.moveTo(30, y0);
    c.quadraticCurveTo(302, y0 + 64, 574, y0);
    c.strokeStyle = 'rgba(20,30,50,0.8)'; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 11; i++) {
      const u = (i + 0.5) / 11;
      const x = 30 + u * 544;
      const y = y0 + Math.sin(u * Math.PI) * 32 + 4;
      const dead = D.has('bulbOut') && s === 0 && i === 7;
      if (!dead) glow(c, x, y + 6, 15, '#ffd98a', 0.65);
      circ(c, x, y + 6, 5, dead ? '#3a465e' : '#ffe2a0');
      line(c, x, y - 2, x, y + 2, '#2c3a52', 3);
    }
  }
  // ground + winding path
  grad(c, 0, 330, 604, 142, [[0, '#17402e'], [1, '#0d2a1e']]);
  poly(c, [[262, 472], [342, 472], [318, 356], [286, 356]], '#3d4a3a');
  for (let i = 0; i < 5; i++) {
    ell(c, 302 + (i % 2 ? 8 : -8), 458 - i * 24, 26 - i * 3, 8 - i, '#55624e');
  }
  // flower beds (one bed changes colour)
  const bed = (x, y, w, cols, seed) => {
    const rr2 = rng(seed);
    ell(c, x, y, w, 26, '#1e4d34');
    for (let i = 0; i < 26; i++) {
      const fx = x + (rr2() - 0.5) * w * 1.7;
      const fy = y + (rr2() - 0.5) * 34;
      circ(c, fx, fy, 4.6, cols[Math.floor(rr2() * cols.length)]);
      circ(c, fx, fy, 1.8, '#fff3c8');
    }
  };
  bed(120, 404, 104, ['#e88ab0', '#f2d492', '#ffffff'], 55);
  bed(484, 404, 104, D.has('bedSwap') ? ['#8fb8e8', '#b8a8e0', '#ffffff'] : ['#ff9a6a', '#e84a6a', '#f2d492'], 66);
  bed(120, 356, 76, ['#b8a8e0', '#ffffff', '#8fb8e8'], 77);
  // topiary spirals + pine
  const topiary = (x, y, s, col) => {
    rect(c, x - 13 * s, y, 26 * s, 20 * s, '#6a4a32');
    for (let i = 0; i < 4; i++) {
      circ(c, x + Math.sin(i * 1.7) * 9 * s, y - 16 * s - i * 17 * s, (17 - i * 2.6) * s, col);
    }
    starShape(c, x, y - 92 * s, 8 * s, '#ffd98a');
  };
  topiary(228, 396, 0.95, D.has('topiary') ? '#7a4a8a' : '#1e6a44');
  topiary(380, 396, 0.95, '#1e6a44');
  pine(c, 44, 372, 1.5, '#0f3a2a', '#cfe8f5');
  pine(c, 562, 372, 1.5, '#0f3a2a', '#cfe8f5');
  // fountain at the path's end
  ell(c, 302, 352, 62, 15, '#2c4a66');
  ell(c, 302, 348, 54, 12, D.has('fountain') ? '#e88ab0' : '#7fc4e8');
  rect(c, 296, 306, 12, 40, '#8a9ab0');
  ell(c, 302, 308, 26, 7, '#a8b8cc');
  c.strokeStyle = 'rgba(190,230,255,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const dx of [-30, -14, 14, 30]) {
    c.beginPath(); c.moveTo(302, 292);
    c.quadraticCurveTo(302 + dx * 0.7, 282, 302 + dx * 1.5, 344); c.stroke();
  }
  circ(c, 302, 290, 6, '#d8f2ff');
  // bench + gardener + watering can
  rect(c, 88, 438, 92, 9, '#6a4a32');
  rect(c, 88, 418, 92, 8, '#7a5638');
  rect(c, 94, 447, 9, 18, '#4a3424'); rect(c, 166, 447, 9, 18, '#4a3424');
  person(c, 470, 458, 1.2, '#3f7a52', '#c98a5e', 'cap', D.has('hatSwap') ? '#e84a6a' : '#f2d492');
  if (!D.has('canGone')) {
    poly(c, [[420, 446], [448, 446], [444, 464], [424, 464]], '#3fae8a');
    line(c, 448, 450, 464, 440, '#3fae8a', 6);
    circ(c, 466, 439, 5, '#2c8a6a');
  }
  // sign + bird on the dome rib
  sign(c, 302, 262, 252, 38, D.has('sign') ? 'COMET GARDEN ✦ OPEN' : 'COMET GARDEN', '#14402c', '#c8f2d8', 19);
  if (!D.has('birdGone')) bird(c, 452, 196, 1.25, '#1c2438');
  // fireflies (synced shimmer, identical on both panels)
  for (let i = 0; i < 14; i++) {
    const fx = 40 + ((i * 173) % 524);
    const fy = 300 + ((i * 67) % 130) + Math.sin(t * 1.6 + i * 2.1) * 7;
    const a = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.7));
    c.save(); c.globalAlpha = a;
    glow(c, fx, fy, 11, '#d8ffb0', 0.8); circ(c, fx, fy, 2.6, '#efffC8');
    c.restore();
  }
}

export const SCENES_C = [
  {
    id: 'orrery', name: 'The Clockwork Orrery', sub: 'Brass planets, turning',
    draw: drawOrrery,
    diffs: [
      { id: 'cometGone', x: 268, y: 96, r: 42, label: 'A pink comet vanishes' },
      { id: 'moonPhase', x: 196, y: 74, r: 38, label: 'The window moon wanes' },
      { id: 'clock', x: 76, y: 96, r: 40, label: 'The wall clock jumps' },
      { id: 'lanternOut', x: 78, y: 268, r: 40, label: 'A lantern goes out' },
      { id: 'banner', x: 302, y: 288, r: 54, label: 'The banner is rewritten' },
      { id: 'goldBook', x: 58, y: 212, r: 36, label: 'A book turns to gold' },
      { id: 'globe', x: 534, y: 176, r: 36, label: 'The globe turns blue' },
      { id: 'planetSwap', x: 160, y: 320, r: 46, label: 'Two planets swap colours' },
      { id: 'planetGone', x: 366, y: 254, r: 38, label: 'A pink planet disappears' },
      { id: 'coat', x: 150, y: 414, r: 44, label: "The astronomer's coat swaps" },
      { id: 'catGone', x: 440, y: 430, r: 42, label: 'The cat slips away' },
      { id: 'scopeAccent', x: 496, y: 414, r: 44, label: 'The telescope trim turns green' },
    ],
  },
  {
    id: 'garden', name: 'The Comet Garden', sub: 'Glass, petals, stardust',
    draw: drawGarden,
    diffs: [
      { id: 'moonPhase', x: 524, y: 66, r: 40, label: 'The moon wanes' },
      { id: 'cometTail', x: 210, y: 98, r: 52, label: 'The comet tail blushes pink' },
      { id: 'bulbOut', x: 426, y: 158, r: 38, label: 'A string bulb dies' },
      { id: 'sign', x: 302, y: 262, r: 54, label: 'The garden sign gains a word' },
      { id: 'birdGone', x: 452, y: 196, r: 38, label: 'The bird flies off' },
      { id: 'fountain', x: 302, y: 330, r: 48, label: 'The fountain runs pink' },
      { id: 'topiary', x: 228, y: 340, r: 46, label: 'A topiary turns purple' },
      { id: 'bedSwap', x: 484, y: 404, r: 56, label: 'A flower bed changes palette' },
      { id: 'hatSwap', x: 470, y: 410, r: 42, label: "The gardener's cap turns red" },
      { id: 'canGone', x: 442, y: 452, r: 40, label: 'The watering can vanishes' },
    ],
  },
];
