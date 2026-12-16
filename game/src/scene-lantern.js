// Scene 1 — Lantern Row: a night-market street in cold blue-grey, lit by warm
// paper lanterns. paintLanternRow(ctx, variant) paints the left picture with
// variant 0 and the right picture with variant 1; the eight places where the
// two paintings disagree are LANTERN_DIFFERENCES, in panel coordinates.

import { PANEL } from './config.js';
import {
  buntingString, circle, ellipse, fillRoundedRect, glow, litWindow, moon,
  paperLantern, polygon, roundedRect, starField, strokeLine, verticalGradient,
} from './draw-helpers.js';

export const LANTERN_DIFFERENCES = [
  { id: 'moon-phase', x: 472, y: 58, r: 36, label: 'the moon changed phase' },
  { id: 'lantern-color', x: 280, y: 136, r: 32, label: 'the middle lantern turned teal' },
  { id: 'window-lit', x: 92, y: 172, r: 32, label: 'a window went dark' },
  { id: 'sign-icon', x: 184, y: 224, r: 32, label: 'the hanging sign changed its mark' },
  { id: 'bunting-flag', x: 315, y: 238, r: 30, label: 'one bunting flag changed colour' },
  { id: 'awning-stripe', x: 104, y: 284, r: 36, label: 'an awning stripe changed colour' },
  { id: 'cat-bell', x: 466, y: 244, r: 34, label: 'the cat lost its bell' },
  { id: 'oranges', x: 90, y: 350, r: 34, label: 'an orange went missing' },
];

function distantRoofs(ctx) {
  ctx.fillStyle = '#1d2c44';
  const roofs = [
    [0, 196, 90, 70], [78, 178, 84, 88], [150, 202, 96, 64],
    [316, 190, 88, 76], [392, 172, 92, 94], [472, 198, 88, 68],
  ];
  for (const [x, y, w, h] of roofs) {
    ctx.fillRect(x, y, w, h);
    polygon(ctx, [[x - 4, y], [x + w / 2, y - 26], [x + w + 4, y]], '#18263c');
  }
  // Tiny far windows, identical in both pictures.
  const lit = [[30, 222], [112, 206], [196, 228], [348, 216], [428, 200], [508, 224], [64, 244], [452, 232]];
  for (const [x, y] of lit) fillRoundedRect(ctx, x, y, 9, 12, 2, 'rgba(255,201,120,0.75)');
}

function brickLines(ctx, x, y, width, height, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.16;
  for (let row = y + 14; row < y + height; row += 16) {
    ctx.beginPath();
    ctx.moveTo(x + 4, row);
    ctx.lineTo(x + width - 4, row);
    ctx.stroke();
  }
  ctx.restore();
}

function roofTiles(ctx, x, y, width) {
  polygon(ctx, [[x - 8, y], [x + width / 2, y - 34], [x + width + 8, y]], '#31435f');
  ctx.save();
  ctx.strokeStyle = 'rgba(10,16,28,0.45)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    ctx.beginPath();
    ctx.moveTo(x - 8 + (width + 16) * t * 0.5, y - 34 * t);
    ctx.lineTo(x + width + 8 - (width + 16) * t * 0.5, y - 34 * t);
    ctx.stroke();
  }
  ctx.restore();
  strokeLine(ctx, x + width / 2 - 26, y - 33, x + width / 2 + 26, y - 33, '#42597a', 5);
}

function leftBuilding(ctx, alt) {
  fillRoundedRect(ctx, 16, 128, 152, 228, 6, '#3a4d68');
  brickLines(ctx, 16, 128, 152, 228, '#dbe7f5');
  roofTiles(ctx, 16, 128, 152);
  // Chimney with three smoke puffs in both pictures.
  fillRoundedRect(ctx, 128, 78, 20, 42, 3, '#2c3d57');
  fillRoundedRect(ctx, 124, 72, 28, 10, 3, '#42597a');
  for (const [x, y, r, a] of [[140, 58, 9, 0.5], [150, 42, 12, 0.38], [164, 26, 15, 0.26]]) {
    ctx.save();
    ctx.globalAlpha = a;
    circle(ctx, x, y, r, '#c7d6e8');
    ctx.restore();
  }
  litWindow(ctx, 38, 150, 34, 44, { lit: true, curtain: '#8f4a56' });
  // Difference: this window is lit on the left, dark on the right.
  litWindow(ctx, 74, 150, 36, 44, { lit: !alt, curtain: alt ? null : '#3f6d6a' });
  litWindow(ctx, 122, 150, 34, 44, { lit: true });
  litWindow(ctx, 38, 214, 34, 40, { lit: false });
  litWindow(ctx, 122, 214, 34, 40, { lit: true, curtain: '#8f4a56' });
  // Flower box under the middle window.
  fillRoundedRect(ctx, 70, 198, 44, 10, 3, '#5b3a22');
  for (const x of [78, 90, 102]) {
    circle(ctx, x, 196, 5, '#e88ca0');
    circle(ctx, x + 5, 199, 4, '#5da271');
  }
}

function centreBuilding(ctx) {
  fillRoundedRect(ctx, 196, 188, 168, 168, 6, '#46597a');
  brickLines(ctx, 196, 188, 168, 168, '#dbe7f5');
  roofTiles(ctx, 196, 188, 168);
  // Round attic window.
  glow(ctx, 280, 214, 34, '#ffb454', 0.3);
  circle(ctx, 280, 214, 17, '#ffd9a0');
  ctx.strokeStyle = '#22314a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(280, 214, 17, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, 280, 197, 280, 231, '#22314a', 3);
  strokeLine(ctx, 263, 214, 297, 214, '#22314a', 3);
  litWindow(ctx, 216, 244, 32, 42, { lit: true, curtain: '#3f6d6a' });
  litWindow(ctx, 312, 244, 32, 42, { lit: true });
  // Arched door with a wreath.
  ctx.fillStyle = '#274b4a';
  ctx.beginPath();
  ctx.moveTo(262, 356);
  ctx.lineTo(262, 292);
  ctx.quadraticCurveTo(280, 272, 298, 292);
  ctx.lineTo(298, 356);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b3534';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#5da271';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(280, 306, 11, 0, Math.PI * 2);
  ctx.stroke();
  for (const [x, y] of [[272, 298], [288, 300], [280, 317]]) circle(ctx, x, y, 3, '#ff7a66');
  circle(ctx, 291, 326, 3.5, '#ffb454');
  fillRoundedRect(ctx, 254, 356, 52, 8, 3, '#5a6d88');
}

function rightBuilding(ctx) {
  fillRoundedRect(ctx, 392, 116, 152, 240, 6, '#354862');
  brickLines(ctx, 392, 116, 152, 240, '#dbe7f5');
  roofTiles(ctx, 392, 116, 152);
  litWindow(ctx, 412, 140, 34, 44, { lit: true });
  litWindow(ctx, 488, 140, 34, 44, { lit: false });
  litWindow(ctx, 412, 204, 34, 40, { lit: true, curtain: '#8f4a56' });
  litWindow(ctx, 488, 204, 34, 40, { lit: true });
  // Balcony with a potted plant.
  fillRoundedRect(ctx, 404, 248, 52, 8, 3, '#22314a');
  for (let x = 408; x <= 452; x += 8) strokeLine(ctx, x, 248, x, 232, '#22314a', 2.5);
  strokeLine(ctx, 404, 232, 456, 232, '#22314a', 3);
  polygon(ctx, [[420, 248], [440, 248], [436, 232], [424, 232]], '#b45a41');
  for (const [x, y] of [[424, 226], [432, 220], [440, 227]]) circle(ctx, x, y, 6, '#5da271');
}

function hangingSign(ctx, alt) {
  strokeLine(ctx, 168, 196, 196, 196, '#101826', 4);
  strokeLine(ctx, 184, 196, 184, 206, '#101826', 3);
  glow(ctx, 184, 224, 40, '#ffb454', 0.22);
  fillRoundedRect(ctx, 164, 206, 40, 38, 7, '#f3e9d2');
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  roundedRect(ctx, 164, 206, 40, 38, 7);
  ctx.stroke();
  if (!alt) {
    // A fish mark.
    ellipse(ctx, 182, 225, 12, 7, '#2e7f86');
    polygon(ctx, [[192, 225], [200, 217], [200, 233]], '#2e7f86');
    circle(ctx, 176, 223, 2, '#f3e9d2');
  } else {
    // A star mark.
    ctx.fillStyle = '#d98a2b';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 === 0 ? 13 : 5.5;
      const x = 184 + Math.cos(angle) * radius;
      const y = 225 + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function lanternStrings(ctx, alt) {
  // Two sagging wires; lanterns hang from the upper one, bulbs from the lower.
  const wire = (y, sag) => {
    ctx.strokeStyle = 'rgba(10,16,28,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, y - 18);
    ctx.quadraticCurveTo(PANEL.width / 2, y + sag, PANEL.width + 6, y - 18);
    ctx.stroke();
  };
  wire(96, 46);
  const lanterns = [
    [64, 104, '#ff8a5c'], [140, 122, '#ffb454'], [212, 132, '#ff7a66'],
    [280, 136, alt ? '#3ec6b8' : '#ffb454'], // Difference: the middle lantern.
    [348, 132, '#ff8a5c'], [420, 122, '#ffb454'], [496, 104, '#ff7a66'],
  ];
  for (const [x, y, color] of lanterns) {
    strokeLine(ctx, x, y - 26, x, y - 15, '#101826', 2.5);
    paperLantern(ctx, x, y, 17, color);
  }
  wire(168, 34);
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const x = -6 + (PANEL.width + 12) * t;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 202 + t * t * 150;
    glow(ctx, x, y + 6, 12, '#ffd9a0', 0.5);
    circle(ctx, x, y + 6, 3.2, '#ffe9bd');
  }
}

function awningStall(ctx, alt) {
  // Striped awning; one stripe changes colour on the right picture.
  const stripes = ['#c94f3d', '#f3e9d2', '#c94f3d', '#f3e9d2', '#c94f3d', '#f3e9d2', '#c94f3d'];
  if (alt) stripes[3] = '#2e7f86';
  for (let i = 0; i < stripes.length; i += 1) {
    const x = 30 + i * 21;
    polygon(ctx, [[x, 268], [x + 21, 268], [x + 26, 296], [x - 5, 296]], stripes[i]);
    ctx.beginPath();
    ctx.arc(x + 10.5, 296, 10.5, 0, Math.PI);
    ctx.fillStyle = stripes[i];
    ctx.fill();
  }
  strokeLine(ctx, 38, 296, 38, 356, '#5b3a22', 5);
  strokeLine(ctx, 170, 296, 170, 356, '#5b3a22', 5);
  // Counter with jars and a scale.
  fillRoundedRect(ctx, 34, 330, 140, 12, 3, '#7a4a2b');
  fillRoundedRect(ctx, 40, 342, 128, 16, 3, '#5b3a22');
  for (const [x, color] of [[56, '#e88ca0'], [78, '#ffb454'], [100, '#3ec6b8']]) {
    fillRoundedRect(ctx, x, 306, 16, 24, 4, color);
    fillRoundedRect(ctx, x + 2, 301, 12, 6, 2, '#5b3a22');
  }
  strokeLine(ctx, 140, 330, 140, 306, '#8fa6bd', 3);
  strokeLine(ctx, 126, 308, 154, 308, '#8fa6bd', 3);
  ellipse(ctx, 126, 316, 10, 4, '#c7d6e8');
  ellipse(ctx, 154, 316, 10, 4, '#c7d6e8');
  circle(ctx, 126, 311, 5, '#ff9a3d');
}

function orangeCrates(ctx, alt) {
  const crate = (x, y) => {
    fillRoundedRect(ctx, x, y, 76, 34, 4, '#8a5a33');
    ctx.strokeStyle = 'rgba(60,34,14,0.6)';
    ctx.lineWidth = 2;
    for (const dy of [11, 22]) {
      ctx.beginPath();
      ctx.moveTo(x + 3, y + dy);
      ctx.lineTo(x + 73, y + dy);
      ctx.stroke();
    }
    for (const dx of [19, 38, 57]) strokeLine(ctx, x + dx, y + 3, x + dx, y + 31, 'rgba(60,34,14,0.45)', 2);
  };
  crate(46, 356);
  crate(128, 362);
  const oranges = [[60, 352], [80, 348], [100, 352], [70, 340], [92, 339]];
  oranges.forEach(([x, y], index) => {
    // Difference: the top-right orange is gone on the right picture.
    if (alt && index === 4) return;
    circle(ctx, x, y, 10, '#ff9a3d');
    circle(ctx, x - 3, y - 3, 3, '#ffc078');
    ellipse(ctx, x + 4, y - 10, 5, 2.6, '#5da271', -0.5);
  });
  for (const [x, y] of [[142, 358], [162, 354], [182, 358], [152, 346]]) {
    circle(ctx, x, y, 9, '#e88ca0');
    circle(ctx, x - 3, y - 3, 2.6, '#f6c3d0');
  }
}

function sittingCat(ctx, alt) {
  // The cat sits on the right-hand stall canopy; its bell is the difference.
  polygon(ctx, [[408, 300], [528, 300], [512, 268], [424, 268]], '#2e7f86');
  for (let i = 0; i < 5; i += 1) {
    const x = 424 + i * 21;
    polygon(ctx, [[x, 268], [x + 11, 268], [x + 16, 300], [x + 4, 300]], 'rgba(243,233,210,0.85)');
  }
  strokeLine(ctx, 420, 300, 420, 356, '#5b3a22', 5);
  strokeLine(ctx, 516, 300, 516, 356, '#5b3a22', 5);
  fillRoundedRect(ctx, 414, 330, 108, 12, 3, '#7a4a2b');
  for (const [x, color] of [[432, '#ffb454'], [456, '#ff7a66'], [480, '#3ec6b8']]) {
    paperLantern(ctx, x + 8, 316, 10, color);
  }
  const cat = '#22314a';
  ellipse(ctx, 466, 258, 17, 14, cat); // haunches
  ellipse(ctx, 466, 240, 12, 15, cat); // chest
  circle(ctx, 466, 220, 12, cat); // head
  polygon(ctx, [[456, 212], [458, 200], [464, 210]], cat);
  polygon(ctx, [[476, 212], [474, 200], [468, 210]], cat);
  polygon(ctx, [[458, 209], [459, 203], [462, 208]], '#e88ca0');
  polygon(ctx, [[474, 209], [473, 203], [470, 208]], '#e88ca0');
  // Tail curling around the front.
  ctx.strokeStyle = cat;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(482, 262, 13, Math.PI * 0.1, Math.PI * 1.15);
  ctx.stroke();
  circle(ctx, 461, 219, 2, '#ffd9a0');
  circle(ctx, 471, 219, 2, '#ffd9a0');
  // Collar in both; the gold bell only on the left.
  ctx.strokeStyle = '#c94f3d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(466, 230, 10, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  if (!alt) {
    glow(ctx, 466, 243, 12, '#ffd9a0', 0.55);
    circle(ctx, 466, 243, 5, '#ffcf5c');
    circle(ctx, 464, 241, 1.6, '#fff3cf');
  }
}

function street(ctx) {
  verticalGradient(ctx, 0, 352, PANEL.width, 68, [[0, '#2c3d57'], [1, '#1a2739']]);
  // Cobblestone arcs.
  ctx.save();
  ctx.strokeStyle = 'rgba(159,182,207,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const y = 368 + row * 18;
    for (let x = -20 + (row % 2) * 26; x < PANEL.width + 20; x += 52) {
      ctx.beginPath();
      ctx.arc(x, y, 24, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  }
  ctx.restore();
  // A puddle catching the lantern light.
  ellipse(ctx, 288, 392, 72, 13, 'rgba(62,110,150,0.55)');
  ellipse(ctx, 262, 390, 26, 5, 'rgba(255,180,84,0.5)');
  ellipse(ctx, 318, 395, 18, 4, 'rgba(255,122,102,0.45)');
  ellipse(ctx, 288, 388, 10, 3, 'rgba(255,233,189,0.7)');
  // Flower pots flanking the door.
  for (const x of [226, 330]) {
    polygon(ctx, [[x - 13, 356], [x + 13, 356], [x + 9, 378], [x - 9, 378]], '#b45a41');
    for (const [dx, dy, color] of [[-8, -8, '#e88ca0'], [0, -14, '#ffb454'], [8, -8, '#e88ca0'], [-3, -4, '#5da271'], [5, -3, '#5da271']]) {
      circle(ctx, x + dx, 356 + dy, 6, color);
    }
  }
  // A leaning bicycle wheel and frame at the right edge.
  ctx.strokeStyle = '#8fa6bd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(540, 378, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(492, 378, 20, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, 492, 378, 514, 348, '#3ec6b8', 4);
  strokeLine(ctx, 514, 348, 540, 378, '#3ec6b8', 4);
  strokeLine(ctx, 514, 348, 500, 346, '#8fa6bd', 3);
}

export function paintLanternRow(ctx, variant) {
  const alt = variant === 1;
  verticalGradient(ctx, 0, 0, PANEL.width, PANEL.height, [
    [0, '#101c30'], [0.45, '#1d3050'], [0.78, '#2c4462'], [1, '#1a2739'],
  ]);
  starField(ctx, 11, 90, PANEL.width, 190);
  // Difference: crescent moon on the left, full moon on the right.
  moon(ctx, 472, 58, 26, alt ? 'full' : 'crescent');
  distantRoofs(ctx);
  leftBuilding(ctx, alt);
  centreBuilding(ctx);
  rightBuilding(ctx);
  hangingSign(ctx, alt);
  lanternStrings(ctx, alt);
  // Difference: the fifth flag is coral on the left, blue on the right.
  buntingString(
    ctx, 176, 214, 392, 214, 16,
    ['#ff7a66', '#ffb454', '#3ec6b8', '#f3e9d2', '#ff7a66', '#ffb454', '#3ec6b8'],
    alt ? { 4: '#4a7fc9' } : {},
  );
  street(ctx);
  awningStall(ctx, alt);
  orangeCrates(ctx, alt);
  sittingCat(ctx, alt);
}
