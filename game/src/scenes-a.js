// Scenes 1–4. Each draw(c, D, t) paints panel-local 604×472; D is the set of
// difference ids active on this panel (empty for the left/original panel).
import { rr, circ, ell, poly, line, rect, grad, glow, text, stars, moon, pine,
  person, telescope, dish, sign, clockFace, flag, starShape, bird, lampPost,
  windowGrid, FONT, SERIF, TAU } from './draw.js';
import { rng } from './random.js';

/* ---------------- 1 · The Planetarium ---------------- */
function drawPlanetarium(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#0d1230'], [0.55, '#18204a'], [1, '#241b3f']]);
  // domed ceiling with projected sky
  c.save();
  c.beginPath(); c.ellipse(302, 268, 330, 262, 0, Math.PI, TAU); c.closePath(); c.clip();
  grad(c, 0, 0, 604, 270, [[0, '#070b26'], [1, '#1b2a63']]);
  stars(c, 'planetarium', 130, 604, 250);
  // constellation (one star + link vanishes in the twin)
  const con = [[70, 96], [112, 64], [156, 84], [196, 52], [232, 78]];
  c.strokeStyle = 'rgba(160,200,255,0.55)'; c.lineWidth = 1.6;
  c.beginPath(); con.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  con.forEach(([x, y], i) => {
    if (D.has('constellation') && i === 2) return;
    glow(c, x, y, 12, '#bcd8ff', 0.7); circ(c, x, y, 3.4, '#eaf3ff');
  });
  if (D.has('constellation')) { // link reroutes around the missing star
    line(c, 112, 64, 196, 52, 'rgba(160,200,255,0.55)', 1.6);
  }
  // milky-way wash
  c.save(); c.globalAlpha = 0.16; c.translate(430, 40); c.rotate(0.6);
  ell(c, 0, 0, 210, 34, '#cfe0ff'); ell(c, 30, 8, 150, 20, '#ffffff'); c.restore();
  // Saturn projection
  glow(c, 302, 138, 120, '#f2d492', 0.4);
  const ringCol = D.has('saturnRing') ? '#3fd8c8' : '#e8c87a';
  c.save(); c.translate(302, 138); c.rotate(-0.32);
  ell(c, 0, 10, 96, 24, ringCol);
  ell(c, 0, 10, 78, 17, D.has('saturnRing') ? '#2aa79a' : '#c9a45c');
  c.restore();
  const sg = c.createRadialGradient(282, 116, 8, 302, 138, 54);
  sg.addColorStop(0, '#f7e3b0'); sg.addColorStop(0.6, '#e0b878'); sg.addColorStop(1, '#b98a4e');
  circ(c, 302, 138, 52, sg);
  c.save(); c.beginPath(); c.arc(302, 138, 52, 0, TAU); c.clip();
  ell(c, 302, 122, 54, 9, 'rgba(255,244,214,0.55)');
  ell(c, 302, 146, 54, 8, 'rgba(160,110,60,0.4)');
  ell(c, 302, 164, 54, 7, 'rgba(255,244,214,0.35)');
  c.restore();
  c.save(); c.translate(302, 138); c.rotate(-0.32);
  c.beginPath(); c.ellipse(0, 10, 96, 24, 0, 0.15, Math.PI - 0.15);
  c.lineWidth = 13; c.strokeStyle = ringCol; c.stroke();
  c.beginPath(); c.ellipse(0, 10, 80, 18, 0, 0.15, Math.PI - 0.15);
  c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,0.5)'; c.stroke();
  c.restore();
  // small planets + the extra moon that only the twin has
  circ(c, 452, 66, 13, '#d98a6a'); ell(c, 448, 62, 6, 4, 'rgba(255,220,190,0.6)');
  circ(c, 500, 128, 9, '#8fb8e8'); ell(c, 500, 128, 15, 4, 'rgba(180,210,245,0.7)', -0.4);
  circ(c, 128, 168, 8, '#b8a8e0');
  if (D.has('extraMoon')) { glow(c, 416, 168, 26, '#e8e4d0', 0.6); moon(c, 416, 168, 15, 0.72); }
  // dome ribs
  c.strokeStyle = 'rgba(120,140,210,0.28)'; c.lineWidth = 3;
  for (const fx of [-0.75, -0.4, 0, 0.4, 0.75]) {
    c.beginPath(); c.ellipse(302, 268, 330 * Math.abs(fx) + 30, 262, 0, Math.PI, TAU); c.stroke();
  }
  c.restore();
  // wall band + trim
  rect(c, 0, 252, 604, 10, '#c9a45c');
  grad(c, 0, 262, 604, 84, [[0, '#2a2350'], [1, '#1e1a3e']]);
  // clock + exit sign on the side walls
  clockFace(c, 62, 128, 27, D.has('clock') ? 9 : 8, D.has('clock') ? 45 : 10);
  sign(c, 540, 128, 92, 34, D.has('exit') ? '← EXIT' : 'EXIT →', '#14402c', '#a8f0c0', 17);
  // banner
  line(c, 168, 262, 168, 276, '#8a7a52', 2); line(c, 436, 262, 436, 276, '#8a7a52', 2);
  sign(c, 302, 296, 300, 42, D.has('banner') ? 'TONIGHT: METEORS' : 'TONIGHT: COMETS', '#3a2a5e', '#f2d492', 21);
  starShape(c, 172, 296, 9, '#f2d492'); starShape(c, 432, 296, 9, '#f2d492');
  // posters
  rr(c, 34, 262, 96, 76, 5); c.fillStyle = '#101736'; c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.5; c.stroke();
  circ(c, 82, 292, 20, D.has('posterPlanet') ? '#4a7fd8' : '#d85a3a');
  ell(c, 74, 286, 8, 5, 'rgba(255,255,255,0.45)');
  text(c, D.has('posterPlanet') ? 'NEPTUNE' : 'MARS', 82, 326, 13, '#e8ddc0', 'center', 800, FONT, 2);
  rr(c, 474, 262, 96, 76, 5); c.fillStyle = '#101736'; c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.5; c.stroke();
  // little rocket poster
  poly(c, [[522, 272], [534, 292], [534, 312], [510, 312], [510, 292]], '#e6e2d6');
  circ(c, 522, 296, 5.5, '#7fc4e8');
  poly(c, [[510, 304], [500, 318], [510, 318]], '#c94f4f');
  poly(c, [[534, 304], [544, 318], [534, 318]], '#c94f4f');
  poly(c, [[516, 318], [528, 318], [522, 330]], '#f2a541');
  text(c, 'TO THE MOON', 522, 326 + 8, 10, '#e8ddc0', 'center', 800, FONT, 1);
  // tiered audience seats
  const r = rng(77);
  const seatCols = ['#5e2a3e', '#6e3248', '#4e2436'];
  const skinCols = ['#e8b48c', '#c98a5e', '#8a5a3c', '#f0c8a0'];
  const hairCols = ['#2c2118', '#5a4028', '#c9b8a0', '#7a3a2a', '#3a3a44'];
  for (let row = 0; row < 3; row++) {
    const y = 372 + row * 34, n = 9 - row;
    rect(c, 0, y + 16, 604, 8, '#171233');
    for (let i = 0; i < n; i++) {
      const x = 66 + i * 54 + row * 26 + (r() - 0.5) * 6;
      if (row === 2 && i > 5) continue; // presenter aisle
      rr(c, x - 21, y - 6, 42, 30, 9); c.fillStyle = seatCols[row]; c.fill();
      rr(c, x - 21, y - 6, 42, 9, 4); c.fillStyle = 'rgba(255,255,255,0.13)'; c.fill();
      if (r() > 0.22) {
        circ(c, x, y - 14, 11, skinCols[Math.floor(r() * 4)]);
        c.beginPath(); c.arc(x, y - 16, 11, Math.PI * 1.02, Math.PI * 1.98);
        c.lineWidth = 8; c.strokeStyle = hairCols[Math.floor(r() * 5)]; c.stroke();
      }
    }
  }
  // one audience member's beanie (changes colour)
  circ(c, 174, 404, 12, '#e8b48c');
  ell(c, 174, 396, 13, 8, D.has('beanie') ? '#3fae6a' : '#d84a4a');
  circ(c, 174, 387, 4.5, '#f2ead8');
  // projector beam (colour shifts in the twin)
  const beam = D.has('beam') ? 'rgba(170,120,255,0.30)' : 'rgba(255,224,150,0.27)';
  poly(c, [[288, 420], [316, 420], [368, 196], [236, 196]], beam);
  // star projector machine
  rr(c, 272, 414, 60, 34, 8); c.fillStyle = '#39415e'; c.fill();
  circ(c, 302, 408, 17, '#4a5578');
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU;
    circ(c, 302 + Math.cos(a) * 10, 408 + Math.sin(a) * 10, 3, '#ffd98a');
  }
  circ(c, 302, 408, 4.5, '#fff2cc');
  rect(c, 258, 446, 88, 8, '#232a44');
  // globe on a stand, left aisle
  line(c, 96, 452, 96, 420, '#8a6d3b', 5);
  circ(c, 96, 398, 24, D.has('globe') ? '#7a4fd8' : '#3a7bd8');
  ell(c, 86, 390, 10, 7, '#4fae6a', 0.5); ell(c, 106, 408, 8, 6, '#4fae6a', -0.4);
  c.beginPath(); c.ellipse(96, 398, 27, 27, 0.42, 0, TAU);
  c.lineWidth = 3; c.strokeStyle = '#c9a45c'; c.stroke();
  // presenter with pointer (coat colour swaps)
  person(c, 516, 456, 1.55, D.has('presenter') ? '#c94f9e' : '#1f8a8a', '#c98a5e', 'cap', '#f2d492');
  line(c, 536, 402, 574, 356, '#e8ddc0', 3);
  starShape(c, 578, 350, 8, '#ffd98a');
  // wall sconces
  lampPost(c, 20, 352, 0.7); lampPost(c, 584, 352, 0.7);
}

/* ---------------- 2 · Moonbase Tranquility ---------------- */
function drawMoonbase(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#04060f'], [0.6, '#0a1024'], [1, '#141c36']]);
  stars(c, 'moonbase', 170, 604, 320);
  // Earth
  glow(c, 498, 86, 92, '#6ab0ff', 0.45);
  const eg = c.createRadialGradient(478, 64, 10, 498, 86, 52);
  eg.addColorStop(0, '#9fd0ff'); eg.addColorStop(0.55, '#3a7bd8'); eg.addColorStop(1, '#1c4a8a');
  circ(c, 498, 86, 50, eg);
  c.save(); c.beginPath(); c.arc(498, 86, 50, 0, TAU); c.clip();
  ell(c, 478, 70, 22, 14, D.has('earthLand') ? '#e08a3a' : '#4fae6a', 0.4);
  ell(c, 516, 104, 18, 11, '#4fae6a', -0.3);
  ell(c, 524, 62, 12, 8, '#7ac48a', 0.2);
  for (const [x, y, w] of [[470, 96, 34], [510, 82, 40], [486, 118, 30], [530, 116, 24]]) {
    ell(c, x, y, w / 2, 5.5, 'rgba(255,255,255,0.75)');
  }
  ell(c, 498, 40, 26, 9, 'rgba(255,255,255,0.9)'); // polar cap
  c.restore();
  // distant hills + regolith
  poly(c, [[0, 300], [90, 262], [190, 292], [300, 258], [420, 290], [520, 264], [604, 292], [604, 472], [0, 472]], '#3d4257');
  grad(c, 0, 318, 604, 154, [[0, '#8b90a4'], [1, '#5d6178']]);
  const r = rng(31);
  for (let i = 0; i < 46; i++) {
    ell(c, r() * 604, 330 + r() * 134, 4 + r() * 16, 2 + r() * 5, `rgba(${40 + r() * 30},${44 + r() * 30},${64 + r() * 30},0.35)`);
  }
  // craters
  for (const [x, y, rx] of [[86, 448, 44], [520, 402, 34], [300, 356, 22]]) {
    ell(c, x, y, rx, rx * 0.28, '#4c5069');
    ell(c, x, y - 2, rx * 0.8, rx * 0.2, '#6d7189');
  }
  if (D.has('extraRock')) { // a fresh boulder in the twin
    poly(c, [[408, 446], [424, 420], [448, 414], [464, 432], [458, 448]], '#7d8199');
    poly(c, [[424, 420], [448, 414], [440, 432], [420, 434]], '#9aa0b8');
    ell(c, 436, 450, 30, 6, 'rgba(20,22,36,0.4)');
  }
  // habitat domes
  function dome(x, y, rad, windows) {
    c.beginPath(); c.ellipse(x, y, rad, rad * 0.82, 0, Math.PI, TAU); c.closePath();
    const g = c.createLinearGradient(x - rad, y - rad, x + rad, y);
    g.addColorStop(0, '#e8e4da'); g.addColorStop(0.6, '#b8b4a8'); g.addColorStop(1, '#8a867c');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(90,88,80,0.5)'; c.lineWidth = 2;
    for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
      c.beginPath(); c.ellipse(x, y, rad * Math.abs(f) + 6, rad * 0.82, 0, Math.PI, TAU); c.stroke();
    }
    rect(c, x - rad - 4, y - 4, rad * 2 + 8, 9, '#6d6a60');
    windows.forEach(([wx, wy, lit], i) => {
      circ(c, x + wx, y + wy, 11, '#39415e');
      circ(c, x + wx, y + wy, 8, lit ? '#ffd98a' : '#1c2438');
    });
  }
  dome(150, 330, 96, [[-52, -38, true], [-16, -58, !(D.has('domeWindow'))], [24, -52, true], [56, -30, true]]);
  dome(268, 338, 58, [[-24, -30, true], [18, -38, true]]);
  // connecting tunnel + airlock
  rr(c, 196, 306, 66, 30, 12); c.fillStyle = '#a8a498'; c.fill();
  rr(c, 128, 292, 46, 44, 6); c.fillStyle = '#7d7a6e'; c.fill();
  circ(c, 151, 310, 10, '#39415e'); circ(c, 151, 310, 6.5, '#9fd8e8');
  sign(c, 151, 278, 104, 26, D.has('airlock') ? 'AIRLOCK 3' : 'AIRLOCK 2', '#1d2a4a', '#a8e0f0', 15);
  // antenna mast + beacon
  line(c, 392, 330, 392, 196, '#9aa0b0', 4);
  line(c, 392, 240, 368, 268, '#9aa0b0', 2.5); line(c, 392, 240, 416, 268, '#9aa0b0', 2.5);
  line(c, 392, 206, 374, 228, '#9aa0b0', 2.5); line(c, 392, 206, 410, 228, '#9aa0b0', 2.5);
  const beacon = D.has('beacon') ? '#3fe08a' : '#ff5a5a';
  glow(c, 392, 190, 26, beacon, 0.75); circ(c, 392, 190, 7, beacon); circ(c, 392, 190, 3, '#ffffff');
  // comms dish (aims the other way in the twin)
  dish(c, 548, 332, 1.05, D.has('dishAim') ? -0.95 : 0.55);
  // solar array
  c.save(); c.translate(452, 356); c.transform(1, 0, -0.22, 1, 0, 0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const dead = D.has('solarPanel') && i === 1 && j === 0;
    rect(c, i * 40, j * 30, 36, 26, dead ? '#232838' : '#2456a8');
    rect(c, i * 40 + 3, j * 30 + 3, 30, 8, dead ? '#2c3244' : 'rgba(150,200,255,0.55)');
  }
  c.restore();
  line(c, 496, 416, 496, 392, '#6d7189', 5); line(c, 462, 416, 496, 392, '#6d7189', 3.5); line(c, 530, 416, 496, 392, '#6d7189', 3.5);
  // rover (body colour swaps)
  ell(c, 118, 442, 74, 10, 'rgba(20,22,36,0.45)');
  rr(c, 62, 388, 112, 34, 9); c.fillStyle = D.has('rover') ? '#c8ccd6' : '#d8a13a'; c.fill();
  rr(c, 62, 388, 112, 11, 5); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
  rect(c, 78, 398, 34, 16, '#39415e'); circ(c, 95, 406, 5, '#9fd8e8');
  line(c, 150, 388, 150, 366, '#9aa0b0', 4);
  rr(c, 132, 350, 38, 18, 5); c.fillStyle = '#e6e2d6'; c.fill();
  circ(c, 143, 359, 5, '#22304e'); circ(c, 159, 359, 5, '#22304e');
  line(c, 174, 396, 206, 376, '#9aa0b0', 5); circ(c, 208, 374, 7, '#c8ccd6');
  for (const wx of [78, 118, 158]) {
    circ(c, wx, 432, 17, '#2c3040'); circ(c, wx, 432, 9, '#8b90a4'); circ(c, wx, 432, 3.5, '#39415e');
    for (let s = 0; s < 6; s++) {
      const a = s / 6 * TAU;
      line(c, wx + Math.cos(a) * 10, 432 + Math.sin(a) * 10, wx + Math.cos(a) * 16, 432 + Math.sin(a) * 16, '#565c74', 3);
    }
  }
  // astronaut + flag
  ell(c, 262, 446, 34, 7, 'rgba(20,22,36,0.45)');
  line(c, 252, 442, 254, 408, '#d8dce6', 11); line(c, 274, 442, 272, 408, '#d8dce6', 11);
  ell(c, 250, 446, 10, 5, '#8b90a4'); ell(c, 276, 446, 10, 5, '#8b90a4');
  rr(c, 240, 362, 46, 52, 14); c.fillStyle = '#eef0f4'; c.fill();
  rr(c, 240, 362, 46, 14, 7); c.fillStyle = 'rgba(160,170,195,0.5)'; c.fill();
  rr(c, 278, 366, 18, 38, 6); c.fillStyle = D.has('backpack') ? '#1f9e9e' : '#c94f4f'; c.fill();
  rect(c, 248, 380, 20, 15, '#39415e');
  circ(c, 254, 387, 3, '#ff5a5a'); circ(c, 262, 387, 3, '#3fe08a');
  line(c, 242, 374, 222, 398, '#eef0f4', 10);
  line(c, 284, 374, 306, 352, '#eef0f4', 10); // waving arm
  circ(c, 308, 348, 7, '#d8dce6');
  circ(c, 263, 344, 19, '#eef0f4');
  ell(c, 263, 346, 13.5, 11.5, '#2a3a5e');
  ell(c, 258, 341, 6, 4, 'rgba(170,220,255,0.85)', -0.4);
  flag(c, 326, 442, 54, 34, D.has('flag') ? '#2456c8' : '#c93a3a', D.has('flag') ? 'moon' : 'star', 4, '#4a4e66');
  // crates
  rr(c, 330, 416, 40, 30, 4); c.fillStyle = D.has('crate') ? '#7a4fd8' : '#e07a2a'; c.fill();
  line(c, 330, 416, 370, 446, 'rgba(0,0,0,0.25)', 3); line(c, 370, 416, 330, 446, 'rgba(0,0,0,0.25)', 3);
  rr(c, 366, 428, 32, 22, 4); c.fillStyle = '#8a94a8'; c.fill();
  // footprints trailing from the airlock
  const fr = rng(9);
  for (let i = 0; i < 8; i++) {
    ell(c, 176 + i * 13, 404 + Math.sin(i * 1.4) * 7 + fr() * 3, 6, 3.4, 'rgba(52,56,76,0.55)', 0.3);
  }
}

/* ---------------- 3 · Aurora Research Station ---------------- */
function drawAurora(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#060d24'], [0.55, '#0e1e3e'], [1, '#1a2c4a']]);
  stars(c, 'aurora', 150, 604, 300);
  moon(c, 70, 74, 30, D.has('moonPhase') ? 0.28 : 1);
  // aurora ribbons
  function ribbon(yBase, amp, thick, col, alpha, phase) {
    c.save(); c.globalAlpha = alpha;
    c.beginPath();
    for (let x = -20; x <= 624; x += 16) {
      const y = yBase + Math.sin(x / 130 + phase) * amp + Math.sin(x / 47 + phase * 2) * 7;
      x === -20 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    for (let x = 624; x >= -20; x -= 16) {
      const y = yBase + thick + Math.sin(x / 130 + phase) * amp + Math.sin(x / 47 + phase * 2) * 7;
      c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
    // hanging rays
    c.save(); c.globalAlpha = alpha * 0.5; c.strokeStyle = col; c.lineWidth = 5;
    for (let x = 30; x < 604; x += 34) {
      const y = yBase + Math.sin(x / 130 + phase) * amp;
      c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x - 8, y + thick + 34); c.stroke();
    }
    c.restore();
  }
  ribbon(58, 26, 44, D.has('auroraBand') ? '#ff7ac0' : '#3fe08a', 0.5, 0.6);
  ribbon(96, 30, 34, '#2ab8a8', 0.38, 2.1);
  ribbon(30, 20, 26, '#7a5fd8', 0.34, 4.0);
  // constellation top-right (gains a star in the twin)
  const con = [[438, 56], [472, 84], [508, 62], [540, 96]];
  c.strokeStyle = 'rgba(170,215,255,0.6)'; c.lineWidth = 1.6;
  c.beginPath(); con.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  if (D.has('constellation')) line(c, 540, 96, 566, 64, 'rgba(170,215,255,0.6)', 1.6);
  con.forEach(([x, y]) => { glow(c, x, y, 11, '#bcd8ff', 0.7); circ(c, x, y, 3.2, '#eaf3ff'); });
  if (D.has('constellation')) { glow(c, 566, 64, 13, '#ffd98a', 0.8); circ(c, 566, 64, 4, '#fff2cc'); }
  // snowy hills + ground
  poly(c, [[0, 322], [120, 282], [260, 312], [400, 278], [604, 316], [604, 472], [0, 472]], '#aebfd8');
  grad(c, 0, 348, 604, 124, [[0, '#e8f0fa'], [1, '#bccfe6']]);
  const r = rng(53);
  for (let i = 0; i < 30; i++) ell(c, r() * 604, 360 + r() * 104, 10 + r() * 26, 3 + r() * 5, 'rgba(140,165,205,0.35)');
  // pine forest edges
  pine(c, 30, 372, 1.5, '#14362c', 'rgba(240,248,255,0.85)');
  pine(c, 76, 356, 1.15, '#173f32', 'rgba(240,248,255,0.85)');
  pine(c, 566, 360, 1.3, '#14362c', 'rgba(240,248,255,0.85)');
  pine(c, 516, 348, 0.95, '#173f32', 'rgba(240,248,255,0.85)');
  if (D.has('extraPine')) pine(c, 462, 392, 1.25, '#12402f', 'rgba(240,248,255,0.9)');
  // research station cabin
  ell(c, 238, 418, 150, 14, 'rgba(90,115,160,0.4)');
  rect(c, 132, 292, 212, 118, '#6e4a30');
  for (let i = 0; i < 6; i++) rect(c, 132, 300 + i * 19, 212, 3, 'rgba(0,0,0,0.22)');
  poly(c, [[118, 296], [358, 296], [322, 238], [154, 238]], '#4a3220');
  poly(c, [[118, 296], [358, 296], [344, 272], [132, 272]], '#f0f6fc'); // snow on roof edge
  rect(c, 306, 222, 20, 34, '#7a7a82');
  // chimney smoke
  for (let i = 0; i < 4; i++) {
    c.save(); c.globalAlpha = 0.4 - i * 0.08;
    circ(c, 316 + i * 13, 208 - i * 17, 9 + i * 5, '#dfe9f4'); c.restore();
  }
  // roof dish (re-aims in the twin)
  dish(c, 178, 252, 0.72, D.has('roofDish') ? 0.95 : -0.5);
  sign(c, 238, 316, 150, 28, 'AURORA STATION', '#1d2a4a', '#a8e0f0', 15);
  // windows — one turns cold blue in the twin
  windowGrid(c, 150, 340, 2, 1, 34, 40, 14, new Set([0, 1]), '#ffd98a', '#22304e');
  rr(c, 262, 340, 40, 40, 3); c.fillStyle = D.has('coldWindow') ? '#7ac4e8' : '#ffd98a'; c.fill();
  line(c, 282, 340, 282, 380, '#6e4a30', 4); line(c, 262, 360, 302, 360, '#6e4a30', 4);
  // door + porch + string lights (one bulb dies in the twin)
  rr(c, 196, 344, 38, 66, 4); c.fillStyle = '#8a3a2e'; c.fill();
  circ(c, 226, 378, 3.5, '#f2d492');
  rect(c, 186, 336, 58, 8, '#4a3220');
  const bulbCols = ['#ffd98a', '#ff9a7a', '#a8e0f0', '#b8f0a8', '#ffd98a', '#ff9ac0', '#a8e0f0'];
  c.strokeStyle = 'rgba(20,26,44,0.8)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(128, 332); c.quadraticCurveTo(238, 362, 348, 332); c.stroke();
  bulbCols.forEach((col, i) => {
    const bx = 142 + i * 32, by = 340 + Math.sin((i / 6) * Math.PI) * 13;
    const dead = D.has('stringLight') && i === 3;
    if (!dead) glow(c, bx, by + 6, 15, col, 0.65);
    circ(c, bx, by + 6, 5, dead ? '#3a4258' : col);
  });
  // snowman (hat colour swaps)
  ell(c, 92, 438, 30, 8, 'rgba(90,115,160,0.4)');
  circ(c, 92, 420, 24, '#f4f8fc'); circ(c, 92, 382, 17, '#f8fbfe'); circ(c, 92, 354, 12.5, '#ffffff');
  circ(c, 88, 351, 1.9, '#222'); circ(c, 97, 351, 1.9, '#222');
  poly(c, [[92, 355], [108, 358], [92, 360]], '#e07a2a');
  line(c, 78, 384, 54, 366, '#5a4028', 4); line(c, 106, 384, 130, 368, '#5a4028', 4);
  ell(c, 92, 342, 14, 6, D.has('snowmanHat') ? '#2456c8' : '#c93a3a');
  rect(c, 82, 326, 20, 15, D.has('snowmanHat') ? '#2456c8' : '#c93a3a');
  circ(c, 92, 392, 3, '#39415e'); circ(c, 92, 406, 3, '#39415e');
  // researcher with scarf (colour swaps) + sled
  telescope(c, 356, 450, 1.0, -0.8, '#d8dee9', '#2ab8a8');
  person(c, 404, 442, 1.5, '#c93a3a', '#e8b48c', 'beanie', '#f2d492');
  rr(c, 390, 388, 28, 9, 4); c.fillStyle = D.has('scarf') ? '#2456c8' : '#f2c53a'; c.fill();
  rect(c, 410, 394, 9, 22, D.has('scarf') ? '#2456c8' : '#f2c53a');
  // sled with crate (crate colour swaps)
  line(c, 486, 448, 556, 448, '#8a5a34', 5);
  poly(c, [[556, 448], [568, 436], [560, 448]], '#8a5a34');
  rect(c, 492, 430, 56, 7, '#a06a3c');
  rr(c, 498, 402, 44, 30, 4); c.fillStyle = D.has('sledCrate') ? '#c93a3a' : '#1f8a8a'; c.fill();
  line(c, 498, 402, 542, 432, 'rgba(0,0,0,0.25)', 3); line(c, 542, 402, 498, 432, 'rgba(0,0,0,0.25)', 3);
  line(c, 412, 414, 492, 438, '#5a4028', 2.5);
  // thermometer signpost
  rect(c, 536, 356, 7, 66, '#5a4028');
  sign(c, 540, 338, 104, 36, D.has('tempSign') ? '−21°C' : '−12°C', '#123a4a', '#a8f0e0', 22);
  // footprints in snow
  for (let i = 0; i < 7; i++) ell(c, 250 + i * 22, 436 + Math.sin(i * 1.6) * 6, 7, 3.6, 'rgba(120,150,195,0.55)', 0.25);
}

/* ---------------- 4 · Eclipse Festival ---------------- */
function drawEclipse(c, D, t) {
  grad(c, 0, 0, 604, 472, [[0, '#2a2a5e'], [0.45, '#6a4a7a'], [0.72, '#c97a5e'], [1, '#e8a86a']]);
  stars(c, 'eclipse', 70, 604, 190);
  // corona
  glow(c, 302, 112, 150, '#ffe9c0', 0.55);
  const rays = 26;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * TAU + 0.12;
    const long = i % 2 === 0;
    const extra = D.has('corona') && i === 3;
    const len = extra ? 118 : (long ? 84 : 56);
    const wdt = extra ? 0.16 : 0.07;
    poly(c, [
      [302 + Math.cos(a - wdt) * 40, 112 + Math.sin(a - wdt) * 40],
      [302 + Math.cos(a) * len, 112 + Math.sin(a) * len],
      [302 + Math.cos(a + wdt) * 40, 112 + Math.sin(a + wdt) * 40],
    ], extra ? 'rgba(255,214,140,0.95)' : 'rgba(255,240,210,0.75)');
  }
  circ(c, 302, 112, 44, '#fff6e0');
  circ(c, 302, 112, 38, '#14122e'); // the Moon's disc
  // diamond ring sparkle
  glow(c, 334, 82, 30, '#ffffff', 0.9);
  starShape(c, 334, 82, 13, '#ffffff');
  // distant hills + festival meadow
  poly(c, [[0, 300], [110, 262], [230, 292], [360, 258], [480, 290], [604, 266], [604, 472], [0, 472]], '#3e5e46');
  grad(c, 0, 330, 604, 142, [[0, '#5e8a52'], [1, '#3c6238']]);
  const r = rng(21);
  for (let i = 0; i < 60; i++) {
    const x = r() * 604, y = 344 + r() * 120;
    line(c, x, y, x + 3, y - 8 - r() * 6, 'rgba(30,70,36,0.6)', 2);
    if (r() > 0.82) circ(c, x, y - 9, 2.6, ['#f2d492', '#ff9ac0', '#ffffff'][Math.floor(r() * 3)]);
  }
  // trees
  for (const [x, y, s] of [[44, 348, 1.2], [560, 342, 1.35], [96, 330, 0.9]]) {
    rect(c, x - 4 * s, y - 34 * s, 8 * s, 36 * s, '#4a3626');
    circ(c, x, y - 58 * s, 30 * s, '#2c5238');
    circ(c, x - 22 * s, y - 42 * s, 20 * s, '#356244');
    circ(c, x + 22 * s, y - 42 * s, 20 * s, '#2c5238');
    circ(c, x - 8 * s, y - 66 * s, 14 * s, 'rgba(255,214,160,0.35)');
  }
  // birds (an extra flock crosses in the twin)
  bird(c, 96, 92, 1.35, '#120e28'); bird(c, 132, 74, 1.05, '#120e28'); bird(c, 62, 120, 0.9, '#120e28');
  if (D.has('birds')) { bird(c, 468, 84, 1.4, '#120e28'); bird(c, 506, 64, 1.1, '#120e28'); bird(c, 434, 106, 1.0, '#120e28'); bird(c, 530, 98, 0.85, '#120e28'); }
  // bunting poles + banner
  line(c, 128, 392, 128, 222, '#5a4632', 5);
  line(c, 476, 392, 476, 222, '#5a4632', 5);
  circ(c, 128, 218, 6, '#f2d492'); circ(c, 476, 218, 6, '#f2d492');
  c.strokeStyle = 'rgba(40,30,40,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(128, 226); c.quadraticCurveTo(302, 262, 476, 226); c.stroke();
  const flagCols = ['#c94f4f', '#f2a541', '#3fae6a', '#4a7fd8', '#c94f9e', '#f2d492', '#2ab8a8', '#c94f4f', '#f2a541', '#3fae6a', '#4a7fd8'];
  flagCols.forEach((col, i) => {
    const fx = 146 + i * 31.5, fy = 230 + Math.sin((i / 10) * Math.PI) * 16;
    const useCol = (D.has('bunting') && i === 2) ? '#ffffff' : col;
    poly(c, [[fx, fy], [fx + 24, fy + 2], [fx + 12, fy + 24]], useCol);
  });
  sign(c, 302, 292, 252, 44, D.has('banner') ? 'TOTALITY!' : 'ECLIPSE DAY', '#2a1e4a', '#ffd98a', 27);
  // tents
  function tent(x, y, s, stripe) {
    poly(c, [[x - 52 * s, y], [x, y - 62 * s], [x + 52 * s, y]], '#f0e6d2');
    poly(c, [[x - 52 * s, y], [x - 26 * s, y - 31 * s], [x - 8 * s, y]], stripe);
    poly(c, [[x + 52 * s, y], [x + 26 * s, y - 31 * s], [x + 8 * s, y]], stripe);
    poly(c, [[x - 15 * s, y], [x, y - 34 * s], [x + 15 * s, y]], '#4a3626');
    line(c, x, y - 62 * s, x, y - 78 * s, '#5a4632', 3);
    poly(c, [[x, y - 78 * s], [x + 20 * s, y - 72 * s], [x, y - 66 * s]], stripe);
  }
  tent(104, 420, 1.0, '#c94f4f');
  tent(500, 414, 1.1, D.has('tentStripe') ? '#2456c8' : '#e07a2a');
  // balloon cluster (one balloon changes colour)
  const balloons = [[168, 316, '#c94f4f'], [192, 300, '#f2a541'], [216, 318, '#3fae6a']];
  balloons.forEach(([x, y, col], i) => {
    line(c, x, y + 18, 192, 392, 'rgba(40,30,40,0.6)', 1.6);
    ell(c, x, y, 16, 19, (D.has('balloon') && i === 0) ? '#7a4fd8' : col);
    ell(c, x - 5, y - 7, 5, 7, 'rgba(255,255,255,0.5)');
  });
  // crowd with eclipse glasses
  const crowd = [
    [238, 446, '#4a7fd8', 'cap', '#f2d492'], [282, 452, D.has('shirt') ? '#3fae6a' : '#c94f9e', null, null],
    [326, 448, '#f2a541', 'beanie', '#2456c8'], [368, 454, '#2ab8a8', null, null],
    [196, 438, '#7a4fd8', null, null], [412, 442, '#c94f4f', 'cap', '#3fae6a'],
  ];
  for (const [x, y, coat, hat, hc] of crowd) {
    person(c, x, y, 1.12, coat, '#e8b48c', hat, hc || '#c94f4f');
    rect(c, x - 9, y - 56, 18, 6, '#1c2438'); // eclipse glasses
  }
  // telescopes
  telescope(c, 448, 456, 0.95, -0.95, D.has('telescope') ? '#c94f4f' : '#2a4a7a', '#f2d492');
  telescope(c, 150, 462, 0.8, -1.05, '#d8dee9', '#3fae6a');
  // picnic blanket (pattern colour swaps)
  c.save(); c.translate(262, 466); c.transform(1, 0, -0.35, 0.42, 0, 0);
  const bl = D.has('blanket') ? '#2456c8' : '#c93a3a';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    rect(c, -52 + i * 26, -26 + j * 18, 26, 18, (i + j) % 2 ? '#f6efdc' : bl);
  }
  c.restore();
  circ(c, 238, 458, 8, '#f2a541'); rr(c, 282, 450, 20, 13, 3); c.fillStyle = '#8a5a34'; c.fill();
  // dog (coat colour swaps)
  const dogCol = D.has('dog') ? '#f0ead8' : '#8a5a34';
  ell(c, 404, 458, 21, 11, dogCol);
  circ(c, 424, 448, 10.5, dogCol);
  ell(c, 419, 441, 5.5, 8.5, D.has('dog') ? '#3a3a44' : '#6e4526', 0.4);
  line(c, 384, 454, 372, 440, dogCol, 5.5);
  line(c, 392, 466, 392, 472, dogCol, 5); line(c, 416, 466, 416, 472, dogCol, 5);
  circ(c, 428, 446, 2.2, '#222');
  circ(c, 434, 452, 3, '#33302a');
  // totality time board
  rect(c, 540, 428, 6, 40, '#5a4632');
  sign(c, 543, 414, 96, 34, D.has('timeBoard') ? '12:40' : '12:04', '#1d2a4a', '#ffd98a', 20);
  text(c, 'TOTALITY', 543, 442, 10, '#3a2c1c', 'center', 800, FONT, 2);
}

export const SCENES_A = [
  {
    id: 'planetarium', name: 'The Planetarium', sub: 'Saturn, projected',
    draw: drawPlanetarium,
    diffs: [
      { id: 'saturnRing', x: 214, y: 166, r: 40, label: "Saturn's ring turns teal" },
      { id: 'extraMoon', x: 416, y: 168, r: 34, label: 'A moon appears by Saturn' },
      { id: 'constellation', x: 156, y: 84, r: 34, label: 'A constellation star vanishes' },
      { id: 'clock', x: 62, y: 128, r: 36, label: 'The wall clock jumps' },
      { id: 'exit', x: 540, y: 128, r: 42, label: 'The exit sign flips' },
      { id: 'banner', x: 302, y: 296, r: 52, label: 'Tonight: comets → meteors' },
      { id: 'posterPlanet', x: 82, y: 292, r: 38, label: 'Mars becomes Neptune' },
      { id: 'beam', x: 302, y: 352, r: 44, label: 'The projector beam turns violet' },
      { id: 'beanie', x: 174, y: 396, r: 34, label: 'A beanie changes colour' },
      { id: 'globe', x: 96, y: 398, r: 38, label: 'The globe turns purple' },
      { id: 'presenter', x: 516, y: 408, r: 44, label: "The presenter's coat swaps" },
    ],
  },
  {
    id: 'moonbase', name: 'Moonbase Tranquility', sub: 'Earthrise over the domes',
    draw: drawMoonbase,
    diffs: [
      { id: 'earthLand', x: 478, y: 70, r: 42, label: "Earth's continent turns orange" },
      { id: 'airlock', x: 151, y: 278, r: 44, label: 'Airlock 2 becomes Airlock 3' },
      { id: 'domeWindow', x: 134, y: 272, r: 34, label: 'A dome window goes dark' },
      { id: 'beacon', x: 392, y: 190, r: 34, label: 'The beacon turns green' },
      { id: 'dishAim', x: 548, y: 298, r: 46, label: 'The comms dish re-aims' },
      { id: 'solarPanel', x: 492, y: 371, r: 42, label: 'A solar panel dies' },
      { id: 'rover', x: 118, y: 404, r: 48, label: 'The rover is repainted silver' },
      { id: 'backpack', x: 287, y: 384, r: 36, label: "The astronaut's pack turns teal" },
      { id: 'flag', x: 353, y: 352, r: 44, label: 'The flag changes colours' },
      { id: 'crate', x: 350, y: 431, r: 38, label: 'A crate turns purple' },
      { id: 'extraRock', x: 436, y: 430, r: 40, label: 'A boulder appears' },
    ],
  },
  {
    id: 'aurora', name: 'Aurora Research Station', sub: '−12° and glowing',
    draw: drawAurora,
    diffs: [
      { id: 'auroraBand', x: 330, y: 84, r: 56, label: 'The aurora blushes pink' },
      { id: 'moonPhase', x: 70, y: 74, r: 42, label: 'The moon wanes' },
      { id: 'constellation', x: 566, y: 64, r: 34, label: 'A new star joins the constellation' },
      { id: 'roofDish', x: 178, y: 226, r: 42, label: 'The roof dish re-aims' },
      { id: 'stringLight', x: 238, y: 359, r: 36, label: 'A porch bulb dies' },
      { id: 'coldWindow', x: 282, y: 360, r: 38, label: 'A window turns cold blue' },
      { id: 'snowmanHat', x: 92, y: 334, r: 36, label: "The snowman's hat swaps" },
      { id: 'scarf', x: 404, y: 392, r: 38, label: "The researcher's scarf swaps" },
      { id: 'sledCrate', x: 520, y: 417, r: 40, label: 'The sled crate turns red' },
      { id: 'tempSign', x: 540, y: 338, r: 46, label: 'It gets nine degrees colder' },
      { id: 'extraPine', x: 462, y: 350, r: 44, label: 'A pine tree appears' },
    ],
  },
  {
    id: 'eclipse', name: 'Eclipse Festival', sub: 'Totality over the meadow',
    draw: drawEclipse,
    diffs: [
      { id: 'corona', x: 362, y: 178, r: 48, label: 'A corona ray flares longer' },
      { id: 'birds', x: 482, y: 84, r: 48, label: 'A flock crosses the sky' },
      { id: 'bunting', x: 221, y: 258, r: 36, label: 'A bunting flag turns white' },
      { id: 'banner', x: 302, y: 292, r: 52, label: 'The banner changes its mind' },
      { id: 'balloon', x: 168, y: 316, r: 38, label: 'A balloon turns purple' },
      { id: 'tentStripe', x: 500, y: 368, r: 48, label: 'The tent stripes turn blue' },
      { id: 'shirt', x: 282, y: 416, r: 38, label: 'A festival shirt swaps' },
      { id: 'telescope', x: 448, y: 424, r: 42, label: 'The telescope is repainted' },
      { id: 'blanket', x: 262, y: 462, r: 44, label: 'The picnic blanket swaps' },
      { id: 'dog', x: 406, y: 454, r: 40, label: 'The dog changes coat' },
      { id: 'timeBoard', x: 543, y: 414, r: 44, label: 'Totality moves to 12:40' },
    ],
  },
];
