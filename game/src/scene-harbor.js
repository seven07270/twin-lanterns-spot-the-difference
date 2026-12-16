// Scene 2 — Harbor Lights: a dusk harbour with a lighthouse, a moored sailboat
// and a quay in the foreground. Variant 0 is the left picture, variant 1 the
// right; HARBOR_DIFFERENCES lists the nine places where they disagree.

import { PANEL } from './config.js';
import {
  circle, ellipse, fillRoundedRect, glow, gull, litWindow, paperLantern,
  polygon, roundedRect, starField, strokeLine, verticalGradient,
} from './draw-helpers.js';

export const HARBOR_DIFFERENCES = [
  { id: 'lighthouse-beam', x: 176, y: 128, r: 40, label: 'the lighthouse beam went out' },
  { id: 'pennant-color', x: 310, y: 138, r: 30, label: 'the pennant changed colour' },
  { id: 'gull-missing', x: 438, y: 78, r: 32, label: 'a gull flew away' },
  { id: 'sail-stripe', x: 310, y: 214, r: 36, label: 'the sail lost its stripe' },
  { id: 'post-lantern', x: 516, y: 252, r: 32, label: 'the quay lantern went out' },
  { id: 'buoy-color', x: 148, y: 338, r: 32, label: 'the buoy changed colour' },
  { id: 'gull-scarf', x: 398, y: 330, r: 32, label: 'the gull lost its scarf' },
  { id: 'crate-star', x: 62, y: 380, r: 34, label: 'the crate lost its star' },
  { id: 'rowboat-oar', x: 228, y: 386, r: 34, label: 'an oar went missing' },
];

function headlands(ctx) {
  polygon(ctx, [[0, 252], [120, 206], [250, 238], [360, 252]], '#243650');
  polygon(ctx, [[330, 252], [452, 214], [560, 240], [560, 252]], '#1d2c44');
  // A distant ship with a row of portholes, the same in both pictures.
  polygon(ctx, [[462, 246], [532, 246], [524, 256], [470, 256]], '#16233a');
  fillRoundedRect(ctx, 486, 232, 30, 14, 2, '#16233a');
  fillRoundedRect(ctx, 504, 220, 7, 14, 2, '#16233a');
  for (const x of [474, 486, 498, 510]) circle(ctx, x, 250, 2.2, '#ffd9a0');
}

function lighthouse(ctx, alt) {
  // Rocks.
  polygon(ctx, [[18, 268], [58, 238], [104, 244], [132, 268]], '#2c3d57');
  polygon(ctx, [[44, 268], [76, 250], [112, 268]], '#354862');
  ellipse(ctx, 74, 270, 62, 8, 'rgba(220,238,250,0.35)');
  // Difference: the beam sweeps the water on the left, and is gone on the right.
  if (!alt) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    polygon(ctx, [[88, 88], [268, 140], [268, 196], [88, 104]], '#ffe9bd');
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.18;
    polygon(ctx, [[88, 90], [330, 158], [330, 214], [88, 102]], '#ffe9bd');
    ctx.restore();
  }
  // Striped tower, slightly tapered.
  const stripes = ['#e8eef4', '#c94f3d', '#e8eef4', '#c94f3d', '#e8eef4'];
  stripes.forEach((color, i) => {
    const y = 118 + i * 26;
    const inset = i * 1.6;
    polygon(ctx, [[58 + inset, y], [94 - inset, y], [96 - inset, y + 26], [56 + inset, y + 26]], color);
  });
  litWindow(ctx, 68, 168, 16, 22, { lit: true });
  fillRoundedRect(ctx, 68, 224, 16, 26, 6, '#274b4a');
  // Gallery and lamp room.
  fillRoundedRect(ctx, 50, 110, 52, 9, 3, '#22314a');
  for (let x = 54; x <= 98; x += 8) strokeLine(ctx, x, 110, x, 98, '#22314a', 2.5);
  glow(ctx, 76, 92, 42, '#ffe9bd', alt ? 0.16 : 0.55);
  fillRoundedRect(ctx, 62, 80, 28, 24, 3, alt ? '#8fa6bd' : '#ffe9bd');
  ctx.strokeStyle = '#22314a';
  ctx.lineWidth = 3;
  roundedRect(ctx, 62, 80, 28, 24, 3);
  ctx.stroke();
  strokeLine(ctx, 76, 80, 76, 104, '#22314a', 2.5);
  polygon(ctx, [[56, 80], [76, 62], [96, 80]], '#c94f3d');
  circle(ctx, 76, 60, 4, '#22314a');
}

function sailboat(ctx, alt) {
  // Hull with a painted stripe and a name board.
  polygon(ctx, [[222, 292], [356, 292], [336, 322], [244, 322]], '#7a4a2b');
  polygon(ctx, [[222, 292], [356, 292], [350, 304], [230, 304]], '#c94f3d');
  fillRoundedRect(ctx, 268, 306, 44, 10, 4, '#f3e9d2');
  for (const x of [278, 290, 302]) circle(ctx, x, 311, 2.4, '#7a4a2b');
  ellipse(ctx, 290, 326, 78, 7, 'rgba(220,238,250,0.3)');
  // Mast, boom and rigging.
  strokeLine(ctx, 290, 292, 290, 128, '#5b3a22', 5);
  strokeLine(ctx, 290, 282, 348, 282, '#5b3a22', 4);
  strokeLine(ctx, 290, 132, 230, 290, 'rgba(220,232,245,0.65)', 1.8);
  strokeLine(ctx, 290, 132, 352, 290, 'rgba(220,232,245,0.65)', 1.8);
  // Difference: the pennant at the masthead is coral, then blue.
  polygon(ctx, [[290, 128], [326, 136], [290, 146]], alt ? '#4a7fc9' : '#ff7a66');
  // Main sail; difference: its amber stripe vanishes on the right.
  polygon(ctx, [[296, 150], [296, 276], [344, 276]], '#f3e9d2');
  if (!alt) polygon(ctx, [[296, 196], [318, 196], [332, 232], [296, 232]], '#ffb454');
  ctx.strokeStyle = 'rgba(122,74,43,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(296, 150);
  ctx.lineTo(296, 276);
  ctx.lineTo(344, 276);
  ctx.closePath();
  ctx.stroke();
  // Jib sail with a teal edge.
  polygon(ctx, [[284, 156], [284, 276], [238, 276]], '#e3ecf5');
  polygon(ctx, [[284, 156], [252, 276], [238, 276]], '#3ec6b8');
  // A lantern at the stern and coiled rope on deck.
  paperLantern(ctx, 238, 272, 10, '#ffb454');
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(322, 286, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(322, 286, 4.5, 0, Math.PI * 2);
  ctx.stroke();
}

function sea(ctx) {
  verticalGradient(ctx, 0, 252, PANEL.width, 118, [[0, '#2c4a68'], [0.5, '#223c5a'], [1, '#1a2f47']]);
  // Wave glints, deterministic and identical in both pictures.
  const glints = [
    [40, 292, 26], [120, 306, 34], [200, 288, 22], [368, 300, 30], [452, 290, 24],
    [512, 312, 34], [84, 332, 28], [250, 340, 36], [420, 336, 28], [180, 356, 24],
    [486, 352, 30], [330, 356, 22],
  ];
  ctx.save();
  ctx.strokeStyle = 'rgba(190,220,245,0.5)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const [x, y, w] of glints) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    ctx.stroke();
  }
  ctx.restore();
  // Amber reflections under the boat and lighthouse.
  for (const [x, y, w] of [[262, 334, 44], [282, 346, 30], [60, 284, 36], [70, 296, 24]]) {
    ellipse(ctx, x, y, w / 2, 3.4, 'rgba(255,180,84,0.4)');
  }
}

function buoy(ctx, alt) {
  // Difference: red-and-white on the left, teal-and-white on the right.
  const main = alt ? '#2e9e94' : '#d94f3d';
  ellipse(ctx, 148, 356, 26, 5, 'rgba(220,238,250,0.35)');
  polygon(ctx, [[132, 352], [164, 352], [156, 326], [140, 326]], main);
  polygon(ctx, [[136, 342], [160, 342], [157, 333], [139, 333]], '#f3e9d2');
  fillRoundedRect(ctx, 143, 314, 10, 13, 3, main);
  glow(ctx, 148, 310, 16, '#ffe9bd', 0.5);
  circle(ctx, 148, 310, 4.5, '#ffe9bd');
}

function quay(ctx, alt) {
  verticalGradient(ctx, 0, 366, PANEL.width, 54, [[0, '#3a4d68'], [1, '#263650']]);
  ctx.save();
  ctx.strokeStyle = 'rgba(10,16,28,0.4)';
  ctx.lineWidth = 2;
  for (let x = 30; x < PANEL.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 368);
    ctx.lineTo(x - 10, 420);
    ctx.stroke();
  }
  ctx.restore();
  fillRoundedRect(ctx, 0, 362, PANEL.width, 8, 0, '#546b8a');
  // Mooring posts with rope.
  for (const x of [196, 428]) {
    fillRoundedRect(ctx, x, 338, 12, 34, 4, '#5b3a22');
    fillRoundedRect(ctx, x - 2, 334, 16, 8, 3, '#7a4a2b');
  }
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(202, 344);
  ctx.quadraticCurveTo(314, 368, 434, 344);
  ctx.stroke();
}

function crateStack(ctx, alt) {
  const crate = (x, y, size) => {
    fillRoundedRect(ctx, x, y, size, size, 4, '#8a5a33');
    ctx.strokeStyle = 'rgba(60,34,14,0.65)';
    ctx.lineWidth = 2.5;
    roundedRect(ctx, x + 3, y + 3, size - 6, size - 6, 3);
    ctx.stroke();
    strokeLine(ctx, x + 3, y + 3, x + size - 3, y + size - 3, 'rgba(60,34,14,0.4)', 2.5);
    strokeLine(ctx, x + size - 3, y + 3, x + 3, y + size - 3, 'rgba(60,34,14,0.4)', 2.5);
  };
  crate(34, 352, 54);
  crate(96, 364, 42);
  crate(52, 306, 44);
  // Difference: a painted star on the big crate, gone on the right.
  if (!alt) {
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 === 0 ? 13 : 5.5;
      const x = 61 + Math.cos(angle) * radius;
      const y = 379 + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Barrels beside the crates.
  for (const x of [148, 178]) {
    fillRoundedRect(ctx, x, 344, 26, 40, 8, '#6d4a2f');
    fillRoundedRect(ctx, x, 354, 26, 5, 2, '#42597a');
    fillRoundedRect(ctx, x, 370, 26, 5, 2, '#42597a');
  }
}

function rowboat(ctx, alt) {
  polygon(ctx, [[196, 382], [300, 382], [282, 406], [214, 406]], '#2e7f86');
  polygon(ctx, [[196, 382], [300, 382], [294, 392], [204, 392]], '#f3e9d2');
  fillRoundedRect(ctx, 228, 374, 44, 8, 3, '#7a4a2b');
  // Difference: the oar resting across the boat is missing on the right.
  if (!alt) {
    strokeLine(ctx, 206, 398, 262, 372, '#c9a86a', 5);
    ellipse(ctx, 268, 369, 12, 5, '#c9a86a', -0.45);
    circle(ctx, 204, 399, 4, '#8a5a33');
  }
  // A fishing net draped over the bow.
  ctx.save();
  ctx.strokeStyle = 'rgba(220,232,245,0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(282 + i * 5, 384);
    ctx.lineTo(276 + i * 5, 404);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(280, 388 + i * 5);
    ctx.lineTo(298, 388 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
}

function harbourHut(ctx, alt) {
  fillRoundedRect(ctx, 452, 268, 92, 94, 5, '#3d5474');
  polygon(ctx, [[442, 268], [498, 232], [554, 268]], '#274b4a');
  polygon(ctx, [[442, 268], [498, 232], [554, 268], [544, 268], [498, 242], [452, 268]], '#2f5c5a');
  litWindow(ctx, 466, 288, 30, 36, { lit: true, curtain: '#8f4a56' });
  fillRoundedRect(ctx, 508, 296, 26, 66, 4, '#5b3a22');
  circle(ctx, 514, 330, 3, '#ffb454');
  // Hanging sign with an anchor.
  strokeLine(ctx, 452, 282, 436, 282, '#101826', 4);
  fillRoundedRect(ctx, 424, 282, 26, 30, 5, '#f3e9d2');
  ctx.strokeStyle = '#2e7f86';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(437, 290, 4, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, 437, 294, 437, 306, '#2e7f86', 3);
  ctx.beginPath();
  ctx.arc(437, 300, 7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // Difference: the lamp on the post beside the hut is lit, then dark.
  strokeLine(ctx, 516, 268, 516, 232, '#101826', 4);
  if (!alt) glow(ctx, 516, 252, 34, '#ffb454', 0.55);
  paperLantern(ctx, 516, 252, 13, alt ? '#5a6d88' : '#ffb454', !alt);
  // Life ring on the hut wall.
  circle(ctx, 482, 344, 13, '#f3e9d2');
  circle(ctx, 482, 344, 7, '#3d5474');
  for (const angle of [0.4, 1.9, 3.5, 5.1]) {
    circle(ctx, 482 + Math.cos(angle) * 10, 344 + Math.sin(angle) * 10, 4, '#d94f3d');
  }
}

function postGull(ctx, alt) {
  // A gull perched on a mooring post; difference: its coral scarf.
  fillRoundedRect(ctx, 392, 344, 12, 30, 4, '#5b3a22');
  ellipse(ctx, 398, 332, 17, 11, '#e8eef4');
  polygon(ctx, [[384, 330], [366, 338], [385, 340]], '#b9c9da');
  circle(ctx, 412, 320, 9, '#e8eef4');
  polygon(ctx, [[420, 320], [432, 323], [420, 326]], '#ffb454');
  circle(ctx, 414, 318, 1.8, '#101826');
  ellipse(ctx, 396, 331, 11, 6, '#b9c9da', -0.25);
  strokeLine(ctx, 396, 342, 396, 348, '#ffb454', 2.5);
  strokeLine(ctx, 404, 342, 404, 348, '#ffb454', 2.5);
  if (!alt) {
    ctx.strokeStyle = '#ff7a66';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(408, 326, 8, Math.PI * 0.1, Math.PI * 0.95);
    ctx.stroke();
    strokeLine(ctx, 402, 332, 396, 346, '#ff7a66', 6);
    strokeLine(ctx, 393, 346, 399, 346, '#ffd9a0', 3);
  }
}

export function paintHarborLights(ctx, variant) {
  const alt = variant === 1;
  verticalGradient(ctx, 0, 0, PANEL.width, PANEL.height, [
    [0, '#141f38'], [0.38, '#2a3f63'], [0.6, '#7a5a63'], [0.62, '#2c4a68'], [1, '#1a2f47'],
  ]);
  starField(ctx, 23, 70, PANEL.width, 150);
  // Low amber sun glow on the horizon and two cloud bands.
  glow(ctx, 392, 248, 120, '#ffb454', 0.4);
  circle(ctx, 392, 250, 24, '#ffd9a0');
  for (const [x, y, w] of [[120, 64, 120], [330, 44, 150], [470, 108, 110]]) {
    ellipse(ctx, x, y, w / 2, 11, 'rgba(38,54,80,0.85)');
    ellipse(ctx, x + 26, y - 8, w / 3, 9, 'rgba(48,66,96,0.85)');
  }
  // Gulls; difference: the third gull is absent on the right.
  gull(ctx, 356, 92, 17);
  gull(ctx, 402, 118, 13);
  if (!alt) gull(ctx, 438, 78, 19);
  gull(ctx, 486, 140, 12);
  headlands(ctx);
  sea(ctx);
  lighthouse(ctx, alt);
  sailboat(ctx, alt);
  buoy(ctx, alt);
  quay(ctx, alt);
  crateStack(ctx, alt);
  rowboat(ctx, alt);
  postGull(ctx, alt);
  harbourHut(ctx, alt);
}
