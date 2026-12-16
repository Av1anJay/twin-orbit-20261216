// Shared canvas drawing primitives for the eight observatory scenes.
// Every scene is painted in panel-local coordinates: 604 × 472.
import { rng, hashStr } from './random.js';
import { FONT, SERIF } from './config.js';
export { FONT, SERIF };

export const TAU = Math.PI * 2;
export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } }
export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
export function line(c, x1, y1, x2, y2, stroke, w = 2, dash = null) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.setLineDash(dash || []); c.stroke(); c.setLineDash([]);
}
export function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
export function grad(c, x, y, w, h, stops, vertical = true) {
  const g = vertical ? c.createLinearGradient(x, y, x, y + h) : c.createLinearGradient(x, y, x + w, y);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
  return g;
}
export function glow(c, x, y, r, color, alpha = 0.55) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = alpha; c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
}
export function text(c, s, x, y, size, color, align = 'center', weight = 700, font = FONT, spacing = 0) {
  c.save();
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle';
  try { c.letterSpacing = spacing + 'px'; } catch (e) { /* older canvas */ }
  c.fillStyle = color; c.fillText(s, x, y);
  c.restore();
}
// Deterministic starfield, identical on both panels.
export function stars(c, seedKey, n, w = 604, h = 472, ymax = null, tint = '#ffffff') {
  const r = rng(hashStr(seedKey));
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * (ymax ?? h), s = 0.6 + r() * 1.7, a = 0.35 + r() * 0.65;
    c.save(); c.globalAlpha = a; c.fillStyle = tint;
    c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
    if (s > 1.9) { // sparkle cross on the brightest
      c.globalAlpha = a * 0.7; c.strokeStyle = tint; c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - s * 3.2, y); c.lineTo(x + s * 3.2, y);
      c.moveTo(x, y - s * 3.2); c.lineTo(x, y + s * 3.2);
      c.stroke();
    }
    c.restore();
  }
}
export function moon(c, x, y, r, phase = 1, color = '#f4ecd8') {
  // phase 1 = full, 0.5 = half, -0.5 = crescent the other way
  glow(c, x, y, r * 2.6, '#e8dfc0', 0.35);
  circ(c, x, y, r, color);
  const craters = [[-0.35, -0.2, 0.18], [0.25, 0.3, 0.14], [0.4, -0.35, 0.1], [-0.1, 0.45, 0.11]];
  for (const [dx, dy, dr] of craters) circ(c, x + dx * r, y + dy * r, dr * r, 'rgba(160,150,125,0.35)');
  if (phase < 1) {
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    ell(c, x + (phase >= 0 ? r * (1 - phase * 2) * -1 : r * 0.55), y, r * 0.92, r * 1.02, 'rgba(10,14,34,0.88)');
    c.restore();
  }
}
export function pine(c, x, y, s, color = '#123a2e', snow = null) {
  rect(c, x - 2.5 * s, y - 8 * s, 5 * s, 10 * s, '#3a2a1c');
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, ty = y - (14 + i * 17) * s;
    poly(c, [[x - w / 2, ty], [x + w / 2, ty], [x, ty - 26 * s]], color);
    if (snow) poly(c, [[x - w * 0.28, ty - 12 * s], [x + w * 0.28, ty - 12 * s], [x, ty - 26 * s]], snow);
  }
}
export function person(c, x, y, s, coat, skin = '#e8b48c', hat = null, hatColor = '#c94f4f') {
  // simple standing figure, y = feet
  line(c, x - 4 * s, y, x - 3 * s, y - 16 * s, '#26304a', 5 * s);
  line(c, x + 4 * s, y, x + 3 * s, y - 16 * s, '#26304a', 5 * s);
  rr(c, x - 8 * s, y - 38 * s, 16 * s, 24 * s, 6 * s); c.fillStyle = coat; c.fill();
  line(c, x - 8 * s, y - 32 * s, x - 13 * s, y - 18 * s, coat, 5 * s);
  line(c, x + 8 * s, y - 32 * s, x + 13 * s, y - 18 * s, coat, 5 * s);
  circ(c, x, y - 45 * s, 7.5 * s, skin);
  if (hat === 'cap') { ell(c, x, y - 50 * s, 8.5 * s, 4.5 * s, hatColor); rect(c, x + 4 * s, y - 51 * s, 9 * s, 2.6 * s, hatColor); }
  if (hat === 'beanie') { ell(c, x, y - 50 * s, 8 * s, 5.5 * s, hatColor); circ(c, x, y - 56 * s, 3 * s, '#f2ead8'); }
  if (hat === 'hood') { c.beginPath(); c.arc(x, y - 45 * s, 10 * s, Math.PI * 0.95, Math.PI * 2.05); c.lineWidth = 5 * s; c.strokeStyle = hatColor; c.stroke(); }
}
export function telescope(c, x, y, s, angle, tube = '#d8dee9', accent = '#c94f4f') {
  // tripod telescope pointing up at `angle` (radians from horizontal, negative = up-right)
  line(c, x, y - 26 * s, x - 16 * s, y, '#4a4238', 3.5 * s);
  line(c, x, y - 26 * s, x + 16 * s, y, '#4a4238', 3.5 * s);
  line(c, x, y - 26 * s, x + 2 * s, y, '#5a5044', 3.5 * s);
  c.save(); c.translate(x, y - 30 * s); c.rotate(angle);
  rr(c, -26 * s, -7 * s, 58 * s, 14 * s, 6 * s); c.fillStyle = tube; c.fill();
  rect(c, 18 * s, -7 * s, 8 * s, 14 * s, accent);
  ell(c, 32 * s, 0, 4 * s, 7 * s, '#9fd8e8');
  rr(c, -34 * s, -3.5 * s, 10 * s, 7 * s, 3 * s); c.fillStyle = '#333c52'; c.fill();
  c.restore();
}
export function dish(c, x, y, s, tilt, color = '#e6e2d6', shade = '#b9b2a0') {
  // parabolic radio dish on a pedestal; tilt -1..1 aims the bowl
  poly(c, [[x - 8 * s, y], [x + 8 * s, y], [x + 4 * s, y - 30 * s], [x - 4 * s, y - 30 * s]], shade);
  c.save(); c.translate(x, y - 34 * s); c.rotate(tilt * 0.5);
  c.beginPath(); c.ellipse(0, 0, 44 * s, 15 * s, 0, 0, TAU);
  c.fillStyle = color; c.fill();
  c.beginPath(); c.ellipse(0, -2 * s, 38 * s, 11.5 * s, 0, 0, TAU);
  c.fillStyle = shade; c.fill();
  c.beginPath(); c.ellipse(0, -3.5 * s, 30 * s, 8.5 * s, 0, 0, TAU);
  c.fillStyle = color; c.fill();
  line(c, -30 * s, -4 * s, 0, -26 * s, shade, 2.5 * s);
  line(c, 30 * s, -4 * s, 0, -26 * s, shade, 2.5 * s);
  line(c, 0, -2 * s, 0, -26 * s, shade, 2.5 * s);
  circ(c, 0, -27 * s, 4.5 * s, '#8a8272');
  c.restore();
}
export function sign(c, x, y, w, h, label, bg = '#1d2a4a', fg = '#f2d492', size = 15) {
  rr(c, x - w / 2, y - h / 2, w, h, 6); c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(242,212,146,0.65)'; c.lineWidth = 1.6; c.stroke();
  text(c, label, x, y + 1, size, fg, 'center', 800, FONT, 1);
}
export function clockFace(c, x, y, r, hour, minute, rim = '#8a6d3b') {
  circ(c, x, y, r, '#f6efdc');
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = r * 0.16; c.strokeStyle = rim; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    line(c, x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78,
         x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, '#5a4a30', 2);
  }
  const ha = ((hour % 12) + minute / 60) / 12 * TAU, ma = minute / 60 * TAU;
  line(c, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#33302a', r * 0.13);
  line(c, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, '#33302a', r * 0.09);
  circ(c, x, y, r * 0.1, '#c94f4f');
}
export function flag(c, x, y, w, h, color, emblem = 'star', wave = 4, pole = '#c8ccd6') {
  line(c, x, y, x, y - h * 2.6, pole, 3.5);
  c.beginPath();
  c.moveTo(x, y - h * 2.6);
  c.quadraticCurveTo(x + w / 2, y - h * 2.6 - wave, x + w, y - h * 2.6 + wave * 0.4);
  c.lineTo(x + w, y - h * 2.6 + h + wave * 0.4);
  c.quadraticCurveTo(x + w / 2, y - h * 2.6 + h - wave, x, y - h * 2.6 + h);
  c.closePath(); c.fillStyle = color; c.fill();
  const cx = x + w / 2, cy = y - h * 2.6 + h / 2;
  if (emblem === 'star') starShape(c, cx, cy, h * 0.3, '#ffffff');
  else if (emblem === 'moon') { circ(c, cx, cy, h * 0.26, '#ffffff'); circ(c, cx + h * 0.13, cy - h * 0.06, h * 0.22, color); }
  else if (emblem === 'circle') circ(c, cx, cy, h * 0.24, '#ffffff');
  else if (emblem === 'stripe') rect(c, x, cy - h * 0.14, w, h * 0.28, '#ffffff');
}
export function starShape(c, x, y, r, color) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = color; c.fill();
}
export function bird(c, x, y, s, color = '#1c2438') {
  c.beginPath();
  c.moveTo(x - 9 * s, y);
  c.quadraticCurveTo(x - 3 * s, y - 6 * s, x, y);
  c.quadraticCurveTo(x + 3 * s, y - 6 * s, x + 9 * s, y);
  c.strokeStyle = color; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.stroke();
}
export function lampPost(c, x, y, s, lit = true, color = '#ffd98a') {
  line(c, x, y, x, y - 52 * s, '#2c3448', 4 * s);
  if (lit) glow(c, x, y - 58 * s, 30 * s, color, 0.5);
  circ(c, x, y - 58 * s, 7 * s, lit ? color : '#4a5266');
  poly(c, [[x - 10 * s, y - 63 * s], [x + 10 * s, y - 63 * s], [x, y - 74 * s]], '#2c3448');
}
export function windowGrid(c, x, y, cols, rows, cw, ch, gap, litSet, litColor = '#ffd98a', darkColor = '#22304e') {
  for (let rI = 0; rI < rows; rI++) for (let cI = 0; cI < cols; cI++) {
    const lit = litSet.has(rI * cols + cI);
    rr(c, x + cI * (cw + gap), y + rI * (ch + gap), cw, ch, 2);
    c.fillStyle = lit ? litColor : darkColor; c.fill();
    if (lit) { c.save(); c.globalAlpha = 0.25; rect(c, x + cI * (cw + gap), y + rI * (ch + gap), cw, ch / 2, '#ffffff'); c.restore(); }
  }
}
