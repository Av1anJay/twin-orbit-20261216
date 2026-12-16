// Scenes 5–8. Same contract as scenes-a.js: panel-local 604×472, D = active
// difference ids on this panel.
import { rr, circ, ell, poly, line, rect, grad, glow, text, stars, moon, pine,
  person, telescope, dish, sign, clockFace, flag, starShape, bird, lampPost,
  windowGrid, FONT, SERIF, TAU } from './draw.js';
import { rng } from './random.js';

/* ---------------- 5 · Orbital Station EVA ---------------- */
function drawOrbital(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#02040c'], [0.6, '#060c22'], [1, '#0c1838']]);
  stars(c, 'orbital', 190, 604, 380);
  // Earth limb sweeping the bottom
  c.save();
  c.beginPath(); c.ellipse(302, 760, 560, 430, 0, 0, TAU); c.clip();
  const eg = c.createRadialGradient(302, 330, 60, 302, 760, 560);
  eg.addColorStop(0, '#7ab8f0'); eg.addColorStop(0.35, '#2a6ac0'); eg.addColorStop(1, '#123a72');
  c.fillStyle = eg; c.fillRect(0, 300, 604, 172);
  ell(c, 140, 420, 120, 42, D.has('earthLand') ? '#e08a3a' : '#4fae6a', 0.25);
  ell(c, 440, 452, 140, 48, '#57b877', -0.18);
  ell(c, 330, 398, 70, 24, '#7ac48a', 0.1);
  const r = rng(64);
  for (let i = 0; i < 26; i++) {
    ell(c, r() * 604, 348 + r() * 118, 22 + r() * 46, 5 + r() * 7, `rgba(255,255,255,${0.35 + r() * 0.45})`);
  }
  // city lights on the night side
  for (let i = 0; i < 40; i++) circ(c, 380 + r() * 220, 410 + r() * 56, 1.4, 'rgba(255,214,140,0.9)');
  c.restore();
  c.beginPath(); c.ellipse(302, 760, 560, 430, 0, Math.PI * 1.12, Math.PI * 1.88);
  c.lineWidth = 5; c.strokeStyle = 'rgba(150,205,255,0.85)'; c.stroke();
  glow(c, 302, 340, 300, '#6ab0ff', 0.22);
  // truss spine
  line(c, 40, 196, 564, 196, '#9aa4ba', 7);
  line(c, 40, 214, 564, 214, '#7d869c', 5);
  for (let x = 52; x < 560; x += 32) {
    line(c, x, 196, x + 16, 214, '#8b94aa', 3);
    line(c, x + 16, 196, x, 214, '#8b94aa', 3);
  }
  // solar wings (one panel darkens / repaints in the twin)
  function wing(x, flip) {
    for (let i = 0; i < 3; i++) {
      const px = x + flip * i * 62;
      const dead = D.has('solarWing') && x > 400 && i === 1;
      rr(c, Math.min(px, px + flip * 56), 138, 56, 118, 4);
      c.fillStyle = dead ? '#3a2a4a' : '#1c4a9e'; c.fill();
      c.strokeStyle = '#9fc4ee'; c.lineWidth = 1.6; c.stroke();
      for (let gx = 1; gx < 4; gx++) line(c, Math.min(px, px + flip * 56) + gx * 14, 140, Math.min(px, px + flip * 56) + gx * 14, 254, 'rgba(150,195,245,0.5)', 1.2);
      for (let gy = 1; gy < 6; gy++) line(c, Math.min(px, px + flip * 56) + 2, 138 + gy * 19, Math.min(px, px + flip * 56) + 54, 138 + gy * 19, 'rgba(150,195,245,0.5)', 1.2);
      rect(c, Math.min(px, px + flip * 56) + 3, 141, 50, 16, dead ? 'rgba(200,150,255,0.25)' : 'rgba(170,215,255,0.35)');
    }
  }
  wing(196, -1); wing(408, 1);
  // pressurised modules
  function module(x, y, w, label) {
    rr(c, x, y, w, 58, 26);
    const g = c.createLinearGradient(x, y, x, y + 58);
    g.addColorStop(0, '#f2f0e8'); g.addColorStop(0.55, '#c9c6ba'); g.addColorStop(1, '#97938a');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(90,90,96,0.55)'; c.lineWidth = 2; c.stroke();
    for (let i = 1; i < 4; i++) line(c, x + (w / 4) * i, y + 5, x + (w / 4) * i, y + 53, 'rgba(120,118,110,0.6)', 2.5);
    text(c, label, x + w / 2, y + 42, 15, '#39415e', 'center', 800, FONT, 3);
  }
  module(212, 176, 180, D.has('moduleLabel') ? 'HAB-1' : 'LAB-1');
  // cupola with glowing windows
  poly(c, [[270, 234], [334, 234], [318, 268], [286, 268]], '#b8b4a8');
  for (let i = 0; i < 4; i++) {
    poly(c, [[281 + i * 11.5, 239], [291 + i * 11.5, 239], [289 + i * 11.5, 261], [283 + i * 11.5, 261]],
      D.has('cupola') && i === 1 ? '#3a4258' : '#ffd98a');
  }
  // docked capsule (window / stripe changes)
  c.save(); c.translate(478, 292); c.rotate(0.5);
  poly(c, [[-30, 26], [30, 26], [16, -30], [-16, -30]], '#e6e2d6');
  rect(c, -30, 14, 60, 12, D.has('capsuleStripe') ? '#2456c8' : '#c94f4f');
  circ(c, 0, -8, 9, '#39415e'); circ(c, 0, -8, 6, '#9fd8e8');
  poly(c, [[-30, 26], [30, 26], [38, 40], [-38, 40]], '#8a867c');
  c.restore();
  line(c, 430, 250, 458, 272, '#9aa4ba', 6);
  // robotic arm reaching for the astronaut
  line(c, 250, 234, 196, 292, '#d8d2c2', 11);
  circ(c, 196, 292, 10, '#b8b2a0');
  line(c, 196, 292, 148, 268, '#d8d2c2', 10);
  circ(c, 146, 266, 8, '#b8b2a0');
  // EVA astronaut on a tether (stripe + tether colour swap)
  c.beginPath(); c.moveTo(302, 262);
  c.quadraticCurveTo(210, 330, 128, 330);
  c.strokeStyle = D.has('tether') ? '#ffd94a' : '#e8e4da'; c.lineWidth = 3.5; c.stroke();
  c.save(); c.translate(112, 322); c.rotate(-0.35);
  rr(c, -17, -26, 34, 44, 12); c.fillStyle = '#eef0f4'; c.fill();
  rect(c, -17, -8, 34, 9, D.has('suitStripe') ? '#1f9e9e' : '#c94f4f');
  rr(c, -30, -22, 15, 34, 6); c.fillStyle = '#c9cedb'; c.fill();
  rect(c, -9, -18, 16, 13, '#39415e');
  circ(c, -4, -11, 2.6, '#ff5a5a'); circ(c, 3, -11, 2.6, '#3fe08a');
  line(c, -15, -16, -38, 4, '#eef0f4', 10);
  line(c, 15, -16, 36, -34, '#eef0f4', 10);
  circ(c, 38, -36, 6.5, '#d8dce6');
  line(c, -8, 16, -16, 42, '#eef0f4', 11);
  line(c, 9, 16, 20, 38, '#eef0f4', 11);
  ell(c, -18, 46, 9, 5, '#8b90a4'); ell(c, 23, 42, 9, 5, '#8b90a4');
  circ(c, 0, -40, 17, '#eef0f4');
  ell(c, 1, -39, 12, 10.5, '#c98a2a');
  ell(c, -3, -43, 5.5, 3.6, 'rgba(255,240,200,0.9)', -0.4);
  c.restore();
  // free-flying satellite (only in the twin) + distant one always there
  function satellite(x, y, s, col) {
    rr(c, x - 12 * s, y - 9 * s, 24 * s, 18 * s, 3 * s); c.fillStyle = '#c9c6ba'; c.fill();
    rect(c, x - 44 * s, y - 7 * s, 30 * s, 14 * s, col);
    rect(c, x + 14 * s, y - 7 * s, 30 * s, 14 * s, col);
    circ(c, x, y, 4 * s, '#39415e');
    line(c, x, y + 9 * s, x, y + 20 * s, '#9aa4ba', 2.5 * s);
    circ(c, x, y + 23 * s, 3.5 * s, '#ff5a5a');
  }
  satellite(84, 84, 0.85, '#2456a8');
  if (D.has('extraSat')) satellite(520, 66, 1.0, '#7a4fd8');
  // blinking beacon on the truss (colour swaps)
  const bc = D.has('beacon') ? '#3fe08a' : '#ff5a5a';
  glow(c, 302, 168, 24, bc, 0.8); circ(c, 302, 168, 6, bc); circ(c, 302, 168, 2.6, '#ffffff');
  line(c, 302, 174, 302, 190, '#9aa4ba', 3);
  // mission patch flag on module
  flag(c, 226, 232, 34, 20, D.has('patchFlag') ? '#1f8a8a' : '#c93a3a', D.has('patchFlag') ? 'circle' : 'star', 2);
}

/* ---------------- 6 · Desert Radio Array at Dawn ---------------- */
function drawDesert(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#2c2a5e'], [0.42, '#8a4a6e'], [0.66, '#e07a4a'], [0.8, '#f2b06a'], [1, '#f7cd8a']]);
  stars(c, 'desert', 46, 604, 130);
  // rising sun (climbs higher in the twin)
  const sunY = D.has('sun') ? 196 : 238;
  glow(c, 452, sunY, 130, '#ffca7a', 0.75);
  circ(c, 452, sunY, 40, '#ffd98a');
  circ(c, 452, sunY, 33, '#fff0c0');
  // mesas
  function mesa(x, y, w, h, col, stripe) {
    poly(c, [[x, y], [x + w * 0.14, y - h], [x + w * 0.86, y - h], [x + w, y]], col);
    poly(c, [[x + w * 0.06, y - h * 0.42], [x + w * 0.94, y - h * 0.42], [x + w * 0.97, y - h * 0.3], [x + w * 0.03, y - h * 0.3]], stripe);
    poly(c, [[x + w * 0.14, y - h], [x + w * 0.86, y - h], [x + w * 0.9, y - h * 0.88], [x + w * 0.1, y - h * 0.88]], 'rgba(255,214,160,0.5)');
  }
  mesa(-30, 330, 250, 108, '#8a4a3e', D.has('mesaStripe') ? '#e8e0cc' : '#a85e48');
  mesa(392, 336, 250, 84, '#7a4038', '#96523f');
  mesa(196, 322, 170, 58, '#96523f', '#b06a4e');
  // desert floor + road
  grad(c, 0, 322, 604, 150, [[0, '#c98a5a'], [1, '#9e663e']]);
  poly(c, [[252, 472], [330, 472], [316, 348], [292, 348]], '#6e5a4a');
  line(c, 291, 466, 304, 356, '#f2d492', 3.5, [12, 12]);
  const r = rng(17);
  for (let i = 0; i < 44; i++) {
    const x = r() * 604, y = 336 + r() * 128;
    ell(c, x, y, 3 + r() * 9, 2 + r() * 3, 'rgba(90,56,34,0.4)');
    if (r() > 0.7) { line(c, x, y, x - 4, y - 9, '#7a7a3e', 2.2); line(c, x, y, x + 4, y - 10, '#8a8a46', 2.2); }
  }
  // the great dishes (the middle one re-aims in the twin)
  dish(c, 128, 392, 1.5, -0.45);
  dish(c, 302, 372, 1.72, D.has('dishAim') ? 0.95 : -0.15);
  dish(c, 486, 398, 1.35, 0.5);
  dish(c, 566, 356, 0.8, -0.7);
  if (D.has('extraDish')) dish(c, 44, 446, 0.85, 0.35);
  // control hut (window lights / darkens)
  rr(c, 196, 404, 92, 52, 5); c.fillStyle = '#e0d6c2'; c.fill();
  poly(c, [[188, 406], [296, 406], [278, 384], [206, 384]], '#8a4a3e');
  rr(c, 212, 420, 26, 24, 3); c.fillStyle = D.has('hutWindow') ? '#2c3448' : '#ffd98a'; c.fill();
  line(c, 225, 420, 225, 444, '#8a7a5e', 3);
  rr(c, 252, 418, 24, 38, 3); c.fillStyle = '#5e7a8a'; c.fill();
  circ(c, 271, 438, 3, '#f2d492');
  sign(c, 242, 398, 96, 22, D.has('arraySign') ? 'ARRAY 9' : 'ARRAY 7', '#1d2a4a', '#ffd98a', 15);
  // pickup truck (repainted in the twin)
  ell(c, 452, 458, 66, 8, 'rgba(60,36,20,0.45)');
  const truck = D.has('truck') ? '#2ab8a8' : '#c94f4f';
  rr(c, 396, 420, 116, 26, 7); c.fillStyle = truck; c.fill();
  poly(c, [[428, 420], [442, 398], [478, 398], [492, 420]], truck);
  poly(c, [[446, 416], [454, 403], [474, 403], [484, 416]], '#bfe0f0');
  rect(c, 396, 412, 30, 10, 'rgba(0,0,0,0.18)');
  circ(c, 424, 448, 14, '#2c2c34'); circ(c, 424, 448, 6.5, '#c8ccd6');
  circ(c, 486, 448, 14, '#2c2c34'); circ(c, 486, 448, 6.5, '#c8ccd6');
  circ(c, 506, 432, 5, '#ffe9a8');
  // saguaro cacti (one grows an arm in the twin)
  function cactus(x, y, s, arms) {
    rr(c, x - 7 * s, y - 74 * s, 14 * s, 74 * s, 7 * s); c.fillStyle = '#3e7a4e'; c.fill();
    if (arms >= 1) {
      rr(c, x - 26 * s, y - 52 * s, 10 * s, 26 * s, 5 * s); c.fillStyle = '#3e7a4e'; c.fill();
      rect(c, x - 26 * s, y - 34 * s, 20 * s, 9 * s, '#3e7a4e');
    }
    if (arms >= 2) {
      rr(c, x + 16 * s, y - 62 * s, 10 * s, 30 * s, 5 * s); c.fillStyle = '#468556'; c.fill();
      rect(c, x + 6 * s, y - 40 * s, 20 * s, 9 * s, '#468556');
    }
    circ(c, x, y - 78 * s, 5 * s, '#ff9ac0');
  }
  cactus(66, 456, 1.05, D.has('cactusArm') ? 2 : 1);
  cactus(556, 462, 0.8, 2);
  cactus(352, 430, 0.55, 1);
  // dawn birds (extra pair in the twin)
  bird(c, 150, 96, 1.35, '#241c38'); bird(c, 190, 76, 1.05, '#241c38');
  if (D.has('birds')) { bird(c, 252, 118, 1.3, '#241c38'); bird(c, 292, 98, 1.0, '#241c38'); }
  // thin dawn cloud (changes colour)
  ell(c, 150, 150, 72, 13, D.has('cloud') ? 'rgba(170,140,255,0.75)' : 'rgba(255,196,160,0.8)');
  ell(c, 196, 140, 48, 11, D.has('cloud') ? 'rgba(190,165,255,0.7)' : 'rgba(255,214,180,0.8)');
  ell(c, 104, 142, 40, 10, 'rgba(255,196,160,0.65)');
}

/* ---------------- 7 · Launch Pad, Night ---------------- */
function drawLaunch(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#05081a'], [0.6, '#0e1836'], [1, '#1a2a4e']]);
  stars(c, 'launch', 150, 604, 300);
  moon(c, 84, 78, 34, D.has('moonPhase') ? 0.5 : 1);
  // distant hills + pad apron
  poly(c, [[0, 372], [120, 338], [260, 362], [420, 334], [604, 364], [604, 472], [0, 472]], '#16223e');
  grad(c, 0, 396, 604, 76, [[0, '#39415c'], [1, '#232a44']]);
  line(c, 0, 396, 604, 396, 'rgba(160,180,220,0.35)', 2);
  for (let x = 30; x < 604; x += 64) line(c, x, 458, x + 34, 458, 'rgba(242,212,146,0.5)', 4);
  // floodlight beams
  poly(c, [[52, 330], [210, 150], [268, 196], [76, 348]], 'rgba(255,240,190,0.10)');
  poly(c, [[552, 330], [394, 150], [336, 196], [528, 348]], 'rgba(255,240,190,0.10)');
  // service tower (gantry) left of the rocket
  const tx = 196;
  rect(c, tx - 26, 108, 52, 300, '#3d4a6e');
  for (let y = 122; y < 400; y += 30) {
    line(c, tx - 26, y, tx + 26, y + 30, '#2c3856', 4);
    line(c, tx + 26, y, tx - 26, y + 30, '#2c3856', 4);
    rect(c, tx - 30, y - 4, 60, 7, '#54648c');
  }
  // tower windows — one changes colour
  windowGrid(c, tx - 16, 132, 2, 6, 13, 15, 8,
    new Set([0, 3, 5, 8, 10]), '#ffd98a', '#1a2440');
  if (D.has('towerWindow')) { rr(c, tx + 5, 132 + 2 * 23, 13, 15, 2); c.fillStyle = '#ff5a5a'; c.fill(); }
  // crane arm + lightning mast
  line(c, tx, 108, tx + 96, 84, '#54648c', 7);
  line(c, tx + 96, 84, tx + 96, 128, '#8b94aa', 3);
  line(c, tx - 40, 408, tx - 40, 76, '#7d869c', 4);
  circ(c, tx - 40, 72, 5, '#ff5a5a'); glow(c, tx - 40, 72, 18, '#ff5a5a', 0.7);
  // swing arms to the rocket
  rect(c, tx + 26, 168, 62, 10, '#54648c');
  rect(c, tx + 26, 252, 62, 10, '#54648c');
  // the rocket
  const rx = 330;
  glow(c, rx, 240, 150, '#a8c8ff', 0.18);
  poly(c, [[rx - 34, 408], [rx - 34, 168], [rx, 84], [rx + 34, 168], [rx + 34, 408]], '#eef0f4');
  poly(c, [[rx - 34, 168], [rx, 84], [rx + 34, 168], [rx + 18, 196], [rx - 18, 196]], D.has('nose') ? '#2456c8' : '#c94f4f');
  rect(c, rx - 34, 286, 68, 26, D.has('stripe') ? '#1f9e9e' : '#f2a541');
  rect(c, rx - 34, 196, 12, 212, 'rgba(150,165,200,0.4)');
  // portholes + emblem (star ↔ circle)
  circ(c, rx, 232, 13, '#39415e'); circ(c, rx, 232, 9.5, '#9fd8e8');
  ell(c, rx - 3, 228, 4.5, 3, 'rgba(255,255,255,0.85)', -0.4);
  circ(c, rx, 262, 9, '#39415e'); circ(c, rx, 262, 6.5, '#7ab8e8');
  if (D.has('emblem')) circ(c, rx, 356, 15, '#2456c8');
  else starShape(c, rx, 356, 17, '#2456c8');
  text(c, 'ORBIT-1', rx, 392, 15, '#39415e', 'center', 800, FONT, 2);
  // boosters
  for (const bx of [rx - 58, rx + 58]) {
    poly(c, [[bx - 15, 408], [bx - 15, 268], [bx, 228], [bx + 15, 268], [bx + 15, 408]], '#d8dce6');
    poly(c, [[bx - 15, 268], [bx, 228], [bx + 15, 268]], '#8b94aa');
    rect(c, bx - 15, 330, 30, 14, '#c94f4f');
  }
  // launch mount + vapour (an extra plume in the twin)
  rect(c, rx - 92, 408, 184, 16, '#2c3856');
  for (let i = 0; i < 6; i++) {
    c.save(); c.globalAlpha = 0.5;
    circ(c, rx - 70 + i * 28, 424 + (i % 2) * 8, 17 + (i % 3) * 5, '#cdd8ea');
    c.restore();
  }
  if (D.has('vapour')) {
    c.save(); c.globalAlpha = 0.65;
    circ(c, rx + 104, 392, 24, '#dfe9f6'); circ(c, rx + 126, 406, 18, '#cdd8ea');
    circ(c, rx + 88, 372, 15, '#eef4fc'); c.restore();
  }
  // countdown board
  rect(c, 470, 356, 8, 52, '#39415c');
  rr(c, 420, 300, 108, 58, 8); c.fillStyle = '#0c1226'; c.fill();
  c.strokeStyle = '#f2a541'; c.lineWidth = 3; c.stroke();
  text(c, 'T-MINUS', 474, 316, 12, '#f2d492', 'center', 800, FONT, 3);
  text(c, D.has('countdown') ? '00:01' : '00:10', 474, 340, 30, '#ff7a5a', 'center', 800, '"Courier New", monospace');
  // pad sign + flag
  sign(c, 96, 404, 104, 32, D.has('padSign') ? 'PAD 38' : 'PAD 39', '#1d2a4a', '#a8e0f0', 18);
  flag(c, 540, 448, 46, 28, D.has('flag') ? '#1f8a8a' : '#2456c8', D.has('flag') ? 'moon' : 'star');
  // service van (repainted in the twin)
  ell(c, 148, 458, 58, 7, 'rgba(0,0,0,0.45)');
  rr(c, 98, 420, 100, 32, 8); c.fillStyle = D.has('van') ? '#f2c53a' : '#e6e2d6'; c.fill();
  poly(c, [[174, 420], [188, 404], [198, 420]], D.has('van') ? '#f2c53a' : '#e6e2d6');
  rect(c, 108, 428, 30, 14, '#39415e'); rect(c, 146, 428, 22, 14, '#39415e');
  circ(c, 120, 454, 11, '#22242e'); circ(c, 120, 454, 5, '#c8ccd6');
  circ(c, 176, 454, 11, '#22242e'); circ(c, 176, 454, 5, '#c8ccd6');
  // floodlight pylons
  for (const fx of [58, 546]) {
    line(c, fx, 408, fx, 332, '#54648c', 5);
    glow(c, fx, 326, 34, '#ffe9a8', 0.8);
    rr(c, fx - 14, 314, 28, 16, 4); c.fillStyle = '#39415c'; c.fill();
    circ(c, fx - 7, 322, 5, '#fff2cc'); circ(c, fx + 7, 322, 5, '#fff2cc');
  }
  // tiny ground crew
  person(c, 448, 448, 0.92, '#f2a541', '#e8b48c', 'cap', '#ffffff');
  person(c, 476, 452, 0.92, '#e6e2d6', '#8a5a3c', 'cap', '#c94f4f');
}

/* ---------------- 8 · Comet-Watch Cliff ---------------- */
function drawComet(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#070d28'], [0.55, '#12204a'], [1, '#1e3260']]);
  stars(c, 'comet', 170, 604, 330);
  // milky way band
  c.save(); c.translate(180, 90); c.rotate(0.55); c.globalAlpha = 0.16;
  ell(c, 0, 0, 280, 40, '#cfe0ff'); ell(c, 40, 10, 200, 24, '#ffffff');
  ell(c, -60, -12, 150, 18, '#e8d8ff'); c.restore();
  moon(c, 536, 70, 27, D.has('moonPhase') ? 0.62 : 1);
  // the comet (tail colour + length change in the twin)
  const tailCol = D.has('cometTail') ? 'rgba(255,170,120,' : 'rgba(140,230,255,';
  const tailLen = D.has('cometTail') ? 250 : 190;
  for (let i = 0; i < 5; i++) {
    c.save(); c.globalAlpha = 0.5 - i * 0.09;
    c.beginPath();
    c.moveTo(408, 96);
    c.quadraticCurveTo(408 - tailLen * 0.55, 96 - 44 - i * 9, 408 - tailLen, 96 - 78 - i * 13);
    c.quadraticCurveTo(408 - tailLen * 0.5, 96 - 18 - i * 6, 408, 104);
    c.closePath(); c.fillStyle = tailCol + '0.55)'; c.fill(); c.restore();
  }
  glow(c, 408, 98, 52, D.has('cometTail') ? '#ffbe8a' : '#a8ecff', 0.85);
  circ(c, 408, 98, 15, '#ffffff');
  circ(c, 408, 98, 10, D.has('cometTail') ? '#ffd9b0' : '#d8f6ff');
  // sea below
  grad(c, 0, 356, 604, 116, [[0, '#16305e'], [1, '#0c1e42']]);
  const r = rng(41);
  for (let i = 0; i < 34; i++) {
    const x = r() * 604, y = 366 + r() * 96;
    line(c, x, y, x + 14 + r() * 30, y, `rgba(170,215,255,${0.14 + r() * 0.3})`, 2.2);
  }
  // moon glitter path
  for (let i = 0; i < 16; i++) {
    const y = 362 + i * 7, w = 12 + i * 3.4;
    line(c, 536 - w / 2 + (r() - 0.5) * 14, y, 536 + w / 2, y, 'rgba(244,236,216,0.4)', 2.6);
  }
  // little sailboat (sail colour swaps)
  poly(c, [[96, 424], [140, 424], [130, 438], [106, 438]], '#6e4526');
  line(c, 118, 424, 118, 386, '#c8ccd6', 3);
  poly(c, [[121, 388], [121, 420], [142, 420]], D.has('sail') ? '#ff9ac0' : '#f6efdc');
  poly(c, [[115, 394], [115, 420], [98, 420]], '#e8ddc0');
  glow(c, 118, 382, 14, '#ffd98a', 0.8); circ(c, 118, 382, 3.5, '#ffd98a');
  ell(c, 118, 444, 30, 4.5, 'rgba(170,215,255,0.35)');
  // cliff headland
  poly(c, [[150, 472], [196, 330], [252, 288], [420, 272], [520, 300], [604, 348], [604, 472]], '#2c3a34');
  poly(c, [[196, 330], [252, 288], [420, 272], [520, 300], [560, 330], [420, 308], [260, 322], [216, 352]], '#3c5a44');
  poly(c, [[210, 380], [260, 330], [300, 400], [260, 472], [196, 472]], 'rgba(0,0,0,0.22)');
  poly(c, [[470, 330], [540, 360], [560, 472], [480, 472]], 'rgba(0,0,0,0.18)');
  // winding path with lanterns (one lantern dies in the twin)
  c.strokeStyle = 'rgba(220,200,160,0.55)'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(560, 466); c.quadraticCurveTo(470, 410, 440, 366);
  c.quadraticCurveTo(420, 336, 392, 322); c.stroke();
  const lanterns = [[540, 448], [486, 408], [446, 372], [414, 340]];
  lanterns.forEach(([x, y], i) => {
    const dead = D.has('lantern') && i === 1;
    line(c, x, y, x, y - 30, '#3a2c1c', 4);
    if (!dead) glow(c, x, y - 38, 24, '#ffd98a', 0.75);
    rr(c, x - 7, y - 47, 14, 17, 4); c.fillStyle = dead ? '#2c3448' : '#ffd98a'; c.fill();
    poly(c, [[x - 10, y - 47], [x + 10, y - 47], [x, y - 57]], '#2c3448');
  });
  // observatory dome (dome colour swaps) + telescope beam
  ell(c, 316, 326, 104, 13, 'rgba(0,0,0,0.35)');
  rect(c, 238, 262, 156, 62, '#e0d6c2');
  for (let i = 0; i < 4; i++) rect(c, 238, 276 + i * 14, 156, 2.5, 'rgba(120,100,70,0.35)');
  rr(c, 300, 284, 30, 40, 5); c.fillStyle = '#5e7a8a'; c.fill();
  circ(c, 324, 304, 3, '#f2d492');
  windowGrid(c, 254, 282, 1, 1, 24, 26, 0, new Set([0]), '#ffd98a', '#22304e');
  rr(c, 352, 282, 24, 26, 3); c.fillStyle = D.has('obsWindow') ? '#7ac4e8' : '#ffd98a'; c.fill();
  c.beginPath(); c.ellipse(316, 264, 84, 66, 0, Math.PI, TAU); c.closePath();
  const dg = c.createLinearGradient(232, 200, 400, 264);
  if (D.has('domeColour')) { dg.addColorStop(0, '#7ac4b8'); dg.addColorStop(1, '#2a7a6e'); }
  else { dg.addColorStop(0, '#e8e4da'); dg.addColorStop(1, '#a8a498'); }
  c.fillStyle = dg; c.fill();
  c.strokeStyle = 'rgba(90,88,80,0.45)'; c.lineWidth = 2;
  for (const f of [-0.55, -0.28, 0.28, 0.55]) {
    c.beginPath(); c.ellipse(316, 264, 84 * Math.abs(f) + 5, 66, 0, Math.PI, TAU); c.stroke();
  }
  // open slit + telescope poking out (aim shifts in the twin)
  poly(c, [[330, 264], [352, 264], [340, 202], [326, 204]], '#101736');
  const aim = D.has('scopeAim') ? -1.28 : -0.82;
  c.save(); c.translate(338, 238); c.rotate(aim);
  rr(c, -8, -9, 74, 18, 8); c.fillStyle = '#39415e'; c.fill();
  rect(c, 46, -9, 12, 18, '#c9a45c');
  ell(c, 66, 0, 5, 9, '#9fd8e8');
  c.restore();
  // keeper's cottage
  rect(c, 440, 292, 76, 48, '#7a5a3e');
  poly(c, [[432, 294], [524, 294], [478, 262]], '#4a3220');
  poly(c, [[432, 294], [524, 294], [510, 282], [446, 282]], 'rgba(240,248,255,0.5)');
  rect(c, 496, 266, 13, 22, '#7a7a82');
  rr(c, 452, 306, 22, 22, 3); c.fillStyle = '#ffd98a'; c.fill();
  line(c, 463, 306, 463, 328, '#7a5a3e', 3.5);
  rr(c, 486, 304, 20, 36, 3); c.fillStyle = '#8a3a2e'; c.fill();
  // signpost (reworded in the twin) + owl (eyes open/closed)
  rect(c, 196, 356, 7, 58, '#5a4028');
  sign(c, 200, 340, 132, 32, D.has('signText') ? 'METEOR CLIFF' : 'COMET CLIFF', '#1d2a4a', '#ffd98a', 16);
  ell(c, 200, 306, 15, 19, '#8a6a4a');
  ell(c, 200, 312, 10, 13, '#c9b096');
  circ(c, 194, 298, 5.5, '#f6efdc'); circ(c, 206, 298, 5.5, '#f6efdc');
  if (D.has('owlEyes')) {
    line(c, 190, 298, 198, 298, '#33302a', 2.4); line(c, 202, 298, 210, 298, '#33302a', 2.4);
  } else {
    circ(c, 194, 298, 2.6, '#22242e'); circ(c, 206, 298, 2.6, '#22242e');
  }
  poly(c, [[196, 304], [204, 304], [200, 309]], '#f2a541');
  poly(c, [[188, 290], [194, 280], [196, 290]], '#8a6a4a');
  poly(c, [[204, 290], [208, 280], [212, 290]], '#8a6a4a');
  // pines on the headland + watcher with telescope
  pine(c, 560, 356, 1.05, '#16382c');
  pine(c, 596, 372, 0.85, '#1a4234');
  pine(c, 232, 348, 0.8, '#16382c');
  person(c, 392, 356, 1.05, '#7a4fd8', '#c98a5e', 'beanie', '#f2d492');
  telescope(c, 428, 360, 0.78, -0.9, '#d8dee9', '#7a4fd8');
  // fence posts along the cliff edge (one vanishes in the twin)
  for (let i = 0; i < 6; i++) {
    if (D.has('fencePost') && i === 3) continue;
    const fx = 268 + i * 34, fy = 352 + Math.sin(i * 0.9) * 7;
    rect(c, fx, fy - 24, 7, 26, '#9a7a52');
    circ(c, fx + 3.5, fy - 26, 5, '#b08c5e');
  }
  c.strokeStyle = 'rgba(216,190,140,0.9)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(271, 336);
  for (let i = 1; i < 6; i++) c.lineTo(268 + i * 34 + 3, 352 + Math.sin(i * 0.9) * 7 - 16);
  c.stroke();
}

export const SCENES_B = [
  {
    id: 'orbital', name: 'Orbital Station EVA', sub: 'A walk above the Earth',
    draw: drawOrbital,
    diffs: [
      { id: 'extraSat', x: 520, y: 66, r: 46, label: 'A satellite drifts into frame' },
      { id: 'solarWing', x: 498, y: 197, r: 50, label: 'A solar wing turns violet' },
      { id: 'moduleLabel', x: 302, y: 218, r: 46, label: 'LAB-1 becomes HAB-1' },
      { id: 'cupola', x: 298, y: 250, r: 36, label: 'A cupola window goes dark' },
      { id: 'capsuleStripe', x: 478, y: 292, r: 46, label: "The capsule's stripe turns blue" },
      { id: 'suitStripe', x: 112, y: 322, r: 44, label: "The suit stripe turns teal" },
      { id: 'tether', x: 208, y: 330, r: 42, label: 'The tether turns gold' },
      { id: 'earthLand', x: 140, y: 420, r: 52, label: 'A continent turns orange' },
      { id: 'beacon', x: 302, y: 168, r: 34, label: 'The beacon turns green' },
      { id: 'patchFlag', x: 243, y: 192, r: 38, label: 'The mission flag swaps' },
    ],
  },
  {
    id: 'desert', name: 'Desert Radio Array', sub: 'Listening at dawn',
    draw: drawDesert,
    diffs: [
      { id: 'sun', x: 452, y: 217, r: 52, label: 'The sun climbs higher' },
      { id: 'cloud', x: 168, y: 146, r: 48, label: 'The dawn cloud turns violet' },
      { id: 'birds', x: 268, y: 109, r: 42, label: 'Two more birds cross' },
      { id: 'mesaStripe', x: 86, y: 286, r: 48, label: 'The mesa stripe pales' },
      { id: 'dishAim', x: 302, y: 298, r: 54, label: 'The great dish re-aims' },
      { id: 'arraySign', x: 242, y: 398, r: 44, label: 'Array 7 becomes Array 9' },
      { id: 'hutWindow', x: 225, y: 432, r: 36, label: 'The hut window goes dark' },
      { id: 'truck', x: 454, y: 422, r: 50, label: 'The pickup is repainted teal' },
      { id: 'cactusArm', x: 88, y: 400, r: 42, label: 'The saguaro grows an arm' },
      { id: 'extraDish', x: 44, y: 408, r: 44, label: 'A small dish appears' },
    ],
  },
  {
    id: 'launch', name: 'Launch Pad, Night', sub: 'T-minus ten seconds',
    draw: drawLaunch,
    diffs: [
      { id: 'moonPhase', x: 84, y: 78, r: 44, label: 'The moon wanes to half' },
      { id: 'nose', x: 330, y: 140, r: 46, label: 'The nose cone turns blue' },
      { id: 'stripe', x: 330, y: 299, r: 44, label: 'The rocket stripe turns teal' },
      { id: 'emblem', x: 330, y: 356, r: 38, label: 'Star emblem becomes a disc' },
      { id: 'towerWindow', x: 208, y: 186, r: 36, label: 'A tower window glows red' },
      { id: 'countdown', x: 474, y: 329, r: 50, label: 'T-minus jumps to one second' },
      { id: 'padSign', x: 96, y: 404, r: 46, label: 'Pad 39 becomes Pad 38' },
      { id: 'van', x: 148, y: 432, r: 48, label: 'The service van turns yellow' },
      { id: 'vapour', x: 440, y: 392, r: 46, label: 'A vapour plume billows out' },
      { id: 'flag', x: 563, y: 382, r: 42, label: 'The pad flag swaps' },
    ],
  },
  {
    id: 'comet', name: 'Comet-Watch Cliff', sub: 'The great comet returns',
    draw: drawComet,
    diffs: [
      { id: 'cometTail', x: 300, y: 62, r: 58, label: 'The comet tail turns amber' },
      { id: 'moonPhase', x: 536, y: 70, r: 40, label: 'The moon wanes' },
      { id: 'domeColour', x: 272, y: 226, r: 50, label: 'The dome turns verdigris' },
      { id: 'scopeAim', x: 372, y: 206, r: 44, label: 'The telescope re-aims' },
      { id: 'obsWindow', x: 364, y: 295, r: 36, label: 'An observatory window cools' },
      { id: 'signText', x: 200, y: 340, r: 52, label: 'Comet Cliff → Meteor Cliff' },
      { id: 'owlEyes', x: 200, y: 300, r: 36, label: 'The owl falls asleep' },
      { id: 'lantern', x: 486, y: 370, r: 38, label: 'A path lantern dies' },
      { id: 'sail', x: 130, y: 404, r: 40, label: 'The sail turns pink' },
      { id: 'fencePost', x: 373, y: 340, r: 38, label: 'A fence post vanishes' },
    ],
  },
];
