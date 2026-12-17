// Twin Orbit — layout constants and difficulty table.
export const W = 1280, H = 720;
// The two picture panels (the "twin" observatory windows).
export const PANELS = [
  { x: 22, y: 124, w: 604, h: 472 },
  { x: 654, y: 124, w: 604, h: 472 },
];
export const DIFFS = [
  { id: 'cadet',       name: 'Cadet',       count: 6,  time: 210, hints: 4, wrongSecs: 5,  blurb: '6 differences · 3:30 · 4 hints' },
  { id: 'astronomer',  name: 'Astronomer',  count: 8,  time: 180, hints: 3, wrongSecs: 8,  blurb: '8 differences · 3:00 · 3 hints' },
  { id: 'cosmologist', name: 'Cosmologist', count: 10, time: 165, hints: 2, wrongSecs: 12, blurb: '10 differences · 2:45 · 2 hints' },
  { id: 'zen',         name: 'Zen',         count: 99, time: 0,   hints: 5, wrongSecs: 0,  blurb: 'every difference · no clock · 5 hints' },
];
// Footer buttons during play (shared by render + input).
export const BUTTONS = [
  { id: 'hint',    label: 'Hint',    key: 'H', x: 330, y: 628, w: 118, h: 52 },
  { id: 'pause',   label: 'Pause',   key: 'P', x: 460, y: 628, w: 118, h: 52 },
  { id: 'restart', label: 'Restart', key: 'R', x: 590, y: 628, w: 132, h: 52 },
  { id: 'mute',    label: 'Sound',   key: 'M', x: 734, y: 628, w: 118, h: 52 },
  { id: 'scenes',  label: 'Scenes',  key: 'Esc', x: 864, y: 628, w: 132, h: 52 },
];
// Results-card buttons.
export const CARD_BUTTONS = [
  { id: 'replay', label: 'Replay', x: 408, y: 520, w: 140, h: 52 },
  { id: 'next',   label: 'Next ▸', x: 564, y: 520, w: 152, h: 52 },
  { id: 'scenes', label: 'Scenes', x: 732, y: 520, w: 140, h: 52 },
];
// Title-screen difficulty pills.
export const PILLS = DIFFS.map((d, i) => ({ id: d.id, x: 316 + i * 166, y: 168, w: 154, h: 44 }));
// Title-screen scene cards (5 × 2).
export const CARDS = Array.from({ length: 10 }, (_, i) => ({
  x: 28 + (i % 5) * 248, y: 242 + Math.floor(i / 5) * 214, w: 232, h: 196,
}));
export const FONT = '"Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
