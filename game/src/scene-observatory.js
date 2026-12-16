// Scene 3 — Snowbound Observatory: aurora over a domed observatory, a log
// cabin and a lantern-lit path through pines. Variant 0 is the left picture,
// variant 1 the right; OBSERVATORY_DIFFERENCES lists the ten disagreements.

import { PANEL } from './config.js';
import {
  circle, ellipse, fillRoundedRect, glow, litWindow, paperLantern, pineTree,
  polygon, starField, strokeLine, verticalGradient,
} from './draw-helpers.js';

export const OBSERVATORY_DIFFERENCES = [
  { id: 'aurora-band', x: 150, y: 62, r: 38, label: 'the aurora changed colour' },
  { id: 'constellation-star', x: 458, y: 58, r: 34, label: 'a constellation star went out' },
  { id: 'dome-slit', x: 248, y: 196, r: 38, label: 'the dome slit closed' },
  { id: 'chimney-smoke', x: 512, y: 158, r: 34, label: 'a smoke puff vanished' },
  { id: 'owl-eyes', x: 86, y: 216, r: 32, label: 'the owl fell asleep' },
  { id: 'icicle', x: 414, y: 264, r: 30, label: 'an icicle fell' },
  { id: 'snowman-hat', x: 104, y: 282, r: 32, label: 'the snowman changed hats' },
  { id: 'skis-color', x: 384, y: 320, r: 32, label: 'the skis changed colour' },
  { id: 'path-lantern', x: 322, y: 326, r: 32, label: 'a path lantern turned teal' },
  { id: 'footprints', x: 240, y: 394, r: 34, label: 'extra footprints appeared' },
];

function aurora(ctx, alt) {
  // Three translucent ribbons; difference: the lowest band is teal, then violet.
  const ribbons = [
    { y: 34, color: 'rgba(62,198,184,0.34)', width: 30 },
    { y: 58, color: alt ? 'rgba(167,120,230,0.42)' : 'rgba(94,220,170,0.42)', width: 36 },
    { y: 86, color: 'rgba(74,127,201,0.26)', width: 26 },
  ];
  for (const ribbon of ribbons) {
    ctx.fillStyle = ribbon.color;
    ctx.beginPath();
    ctx.moveTo(-20, ribbon.y + 26);
    ctx.bezierCurveTo(130, ribbon.y - 34, 300, ribbon.y + 40, 580, ribbon.y - 18);
    ctx.lineTo(580, ribbon.y - 18 + ribbon.width);
    ctx.bezierCurveTo(300, ribbon.y + 40 + ribbon.width, 130, ribbon.y - 34 + ribbon.width, -20, ribbon.y + 26 + ribbon.width);
    ctx.closePath();
    ctx.fill();
  }
}

function constellation(ctx, alt) {
  // A small ladle of stars; difference: its brightest star is missing on the right.
  const points = [[414, 84], [434, 66], [458, 58], [482, 66], [500, 50], [516, 66]];
  ctx.save();
  ctx.strokeStyle = 'rgba(200,222,248,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
  points.forEach(([x, y], i) => {
    if (alt && i === 2) return;
    glow(ctx, x, y, 13, '#dbeafe', 0.65);
    circle(ctx, x, y, i === 2 ? 4.2 : 3, '#f2f8ff');
    strokeLine(ctx, x - 7, y, x + 7, y, 'rgba(242,248,255,0.7)', 1.6);
    strokeLine(ctx, x, y - 7, x, y + 7, 'rgba(242,248,255,0.7)', 1.6);
  });
}

function mountains(ctx) {
  polygon(ctx, [[0, 252], [92, 156], [178, 252]], '#2c4262');
  polygon(ctx, [[66, 184], [92, 156], [120, 186], [104, 178], [92, 190], [80, 178]], '#dbe9f6');
  polygon(ctx, [[330, 252], [438, 140], [560, 252]], '#263c5c');
  polygon(ctx, [[404, 176], [438, 140], [474, 178], [454, 168], [438, 184], [420, 168]], '#dbe9f6');
  polygon(ctx, [[120, 252], [236, 176], [360, 252]], '#31496e');
  polygon(ctx, [[206, 200], [236, 176], [268, 202], [250, 194], [236, 206], [222, 194]], '#c9dcf0');
}

function observatory(ctx, alt) {
  // Stone drum with a door and two small windows.
  fillRoundedRect(ctx, 152, 238, 146, 116, 8, '#546b8a');
  ctx.save();
  ctx.strokeStyle = 'rgba(16,24,38,0.35)';
  ctx.lineWidth = 2;
  for (let y = 262; y < 350; y += 22) {
    ctx.beginPath();
    ctx.moveTo(156, y);
    ctx.lineTo(294, y);
    ctx.stroke();
  }
  for (let x = 182; x < 294; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 242);
    ctx.lineTo(x, 350);
    ctx.stroke();
  }
  ctx.restore();
  fillRoundedRect(ctx, 206, 296, 38, 58, 6, '#274b4a');
  circle(ctx, 236, 326, 3.5, '#ffb454');
  litWindow(ctx, 168, 268, 24, 30, { lit: true });
  litWindow(ctx, 258, 268, 24, 30, { lit: false });
  // Snow ledge and the dome.
  fillRoundedRect(ctx, 144, 230, 162, 14, 7, '#e8f2fc');
  ctx.fillStyle = '#7e97b5';
  ctx.beginPath();
  ctx.arc(225, 238, 76, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.strokeStyle = 'rgba(38,54,80,0.55)';
  ctx.lineWidth = 2.5;
  for (const t of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(225, 238, Math.abs(t) * 76 + 2, 76, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(225, 238, 52, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  ellipse(ctx, 196, 188, 34, 18, 'rgba(232,242,252,0.5)', -0.5);
  // Difference: the slit stands open with the telescope raised, then shut.
  if (!alt) {
    polygon(ctx, [[236, 164], [262, 168], [268, 238], [240, 238]], '#101c30');
    ctx.save();
    ctx.translate(252, 214);
    ctx.rotate(-0.62);
    fillRoundedRect(ctx, -9, -52, 18, 64, 7, '#c7d6e8');
    fillRoundedRect(ctx, -11, -58, 22, 12, 5, '#ffb454');
    fillRoundedRect(ctx, -6, 8, 12, 16, 4, '#42597a');
    ctx.restore();
    glow(ctx, 258, 168, 20, '#ffe9bd', 0.4);
  } else {
    polygon(ctx, [[236, 164], [262, 168], [268, 238], [240, 238]], '#6d87a8');
    strokeLine(ctx, 249, 166, 254, 238, 'rgba(38,54,80,0.7)', 3);
    for (const y of [186, 208, 228]) strokeLine(ctx, 240, y, 266, y + 2, 'rgba(38,54,80,0.5)', 2.5);
  }
  circle(ctx, 225, 158, 6, '#42597a');
  strokeLine(ctx, 225, 158, 225, 142, '#42597a', 3);
  polygon(ctx, [[225, 142], [243, 147], [225, 153]], '#ff7a66');
}

function cabin(ctx, alt) {
  // Log walls.
  fillRoundedRect(ctx, 398, 252, 134, 104, 6, '#6d4a2f');
  ctx.save();
  ctx.strokeStyle = 'rgba(40,22,10,0.55)';
  ctx.lineWidth = 3;
  for (let y = 268; y < 354; y += 15) {
    ctx.beginPath();
    ctx.moveTo(402, y);
    ctx.lineTo(528, y);
    ctx.stroke();
  }
  ctx.restore();
  // Roof with a thick snow cap.
  polygon(ctx, [[386, 256], [465, 204], [544, 256]], '#4a3220');
  polygon(ctx, [[386, 256], [465, 204], [544, 256], [530, 256], [465, 216], [400, 256]], '#e8f2fc');
  // Chimney; difference: three smoke puffs, then two.
  fillRoundedRect(ctx, 500, 190, 22, 40, 3, '#546b8a');
  fillRoundedRect(ctx, 496, 184, 30, 10, 3, '#e8f2fc');
  const puffs = [[512, 168, 9, 0.55], [524, 150, 12, 0.42], [540, 132, 15, 0.3]];
  puffs.forEach(([x, y, r, a], i) => {
    if (alt && i === 1) return;
    ctx.save();
    ctx.globalAlpha = a;
    circle(ctx, x, y, r, '#dbe9f6');
    ctx.restore();
  });
  // Difference: the long icicle at the left eave has fallen on the right.
  const icicles = [[402, 16], [414, 30], [428, 14], [500, 18], [514, 12], [526, 20]];
  for (const [x, len] of icicles) {
    if (alt && x === 414) continue;
    polygon(ctx, [[x - 4, 254], [x + 4, 254], [x, 254 + len]], 'rgba(196,228,250,0.92)');
  }
  litWindow(ctx, 420, 278, 34, 38, { lit: true, curtain: '#8f4a56' });
  fillRoundedRect(ctx, 484, 286, 34, 70, 5, '#274b4a');
  circle(ctx, 490, 322, 3.5, '#ffb454');
  // Wreath and porch lantern.
  ctx.strokeStyle = '#5da271';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(501, 304, 10, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 501, 294, 3, '#ff7a66');
  paperLantern(ctx, 472, 282, 11, '#ffb454');
  // Firewood stack.
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4 - (row === 2 ? 1 : 0); col += 1) {
      const x = 404 + col * 17 + row * 4;
      const y = 344 - row * 14;
      circle(ctx, x, y, 8, '#8a5a33');
      circle(ctx, x, y, 4.5, '#c9a86a');
    }
  }
}

function skis(ctx, alt) {
  // Difference: the skis leaning on the cabin are coral, then blue.
  const color = alt ? '#4a7fc9' : '#ff7a66';
  for (const dx of [0, 13]) {
    ctx.save();
    ctx.translate(378 + dx, 352);
    ctx.rotate(0.24);
    fillRoundedRect(ctx, -4, -72, 8, 72, 4, color);
    fillRoundedRect(ctx, -4, -72, 8, 14, 4, '#f3e9d2');
    ctx.restore();
  }
  strokeLine(ctx, 366, 352, 392, 292, '#8fa6bd', 3);
  circle(ctx, 393, 290, 4, '#8fa6bd');
}

function snowman(ctx, alt) {
  ellipse(ctx, 104, 396, 42, 8, 'rgba(120,150,190,0.35)');
  circle(ctx, 104, 364, 30, '#f2f8ff');
  circle(ctx, 104, 326, 21, '#f7fbff');
  circle(ctx, 104, 300, 15, '#ffffff');
  // Twig arms, one waving.
  strokeLine(ctx, 86, 322, 58, 300, '#5b3a22', 4);
  strokeLine(ctx, 64, 306, 54, 292, '#5b3a22', 3);
  strokeLine(ctx, 64, 306, 52, 308, '#5b3a22', 3);
  strokeLine(ctx, 122, 322, 148, 336, '#5b3a22', 4);
  // Face and buttons.
  circle(ctx, 98, 297, 2.2, '#101826');
  circle(ctx, 110, 297, 2.2, '#101826');
  polygon(ctx, [[104, 300], [122, 304], [104, 306]], '#ff9a3d');
  for (const [x, y] of [[96, 308], [102, 311], [108, 308]]) circle(ctx, x, y, 1.6, '#101826');
  circle(ctx, 104, 322, 3, '#22314a');
  circle(ctx, 104, 334, 3, '#22314a');
  // Coral scarf in both pictures.
  ctx.strokeStyle = '#ff7a66';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(104, 312, 14, Math.PI * 0.1, Math.PI * 0.9);
  ctx.stroke();
  strokeLine(ctx, 116, 318, 122, 340, '#ff7a66', 8);
  // Difference: a top hat on the left, teal earmuffs on the right.
  if (!alt) {
    ellipse(ctx, 104, 288, 20, 5, '#22314a');
    fillRoundedRect(ctx, 90, 260, 28, 29, 4, '#2c3d57');
    fillRoundedRect(ctx, 90, 280, 28, 8, 2, '#ff7a66');
  } else {
    ctx.strokeStyle = '#2e9e94';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(104, 298, 16, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    circle(ctx, 88, 300, 8, '#3ec6b8');
    circle(ctx, 120, 300, 8, '#3ec6b8');
    circle(ctx, 88, 300, 4, '#bff3ec');
    circle(ctx, 120, 300, 4, '#bff3ec');
  }
}

function owlOnBranch(ctx, alt) {
  pineTree(ctx, 42, 366, 196);
  strokeLine(ctx, 48, 238, 104, 228, '#4a3220', 6);
  ellipse(ctx, 86, 224, 15, 18, '#7a5c8f');
  ellipse(ctx, 86, 230, 9, 12, '#e8ddf2');
  circle(ctx, 86, 204, 13, '#8a6ca3');
  polygon(ctx, [[75, 196], [78, 184], [84, 194]], '#7a5c8f');
  polygon(ctx, [[97, 196], [94, 184], [88, 194]], '#7a5c8f');
  // Difference: wide amber eyes on the left, closed sleepy eyes on the right.
  if (!alt) {
    circle(ctx, 80, 203, 5.5, '#ffd9a0');
    circle(ctx, 92, 203, 5.5, '#ffd9a0');
    circle(ctx, 80, 203, 2.6, '#101826');
    circle(ctx, 92, 203, 2.6, '#101826');
  } else {
    ctx.strokeStyle = '#2c2140';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const x of [80, 92]) {
      ctx.beginPath();
      ctx.arc(x, 201, 5, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }
  polygon(ctx, [[83, 209], [89, 209], [86, 214]], '#ffb454');
  strokeLine(ctx, 80, 242, 80, 248, '#ffb454', 3);
  strokeLine(ctx, 92, 242, 92, 248, '#ffb454', 3);
}

function snowyGround(ctx, alt) {
  verticalGradient(ctx, 0, 330, PANEL.width, 90, [[0, '#dbe9f6'], [1, '#aec6e2']]);
  ellipse(ctx, 120, 352, 190, 30, '#e8f2fc');
  ellipse(ctx, 450, 348, 200, 32, '#eef6fe');
  // The winding path from the observatory door.
  polygon(ctx, [[208, 356], [244, 356], [330, 420], [196, 420]], 'rgba(159,182,207,0.55)');
  // Difference: an extra pair of footprints crosses the path on the right.
  const prints = [[232, 372], [248, 384], [228, 396], [246, 408]];
  if (alt) prints.push([214, 386], [262, 394]);
  for (const [x, y] of prints) {
    ellipse(ctx, x, y, 6, 9, 'rgba(110,140,180,0.65)', 0.3);
    ellipse(ctx, x + 2, y - 8, 4, 3, 'rgba(110,140,180,0.5)', 0.3);
  }
  // Sparkles on the snow.
  const sparkles = [[70, 386], [160, 404], [350, 392], [430, 402], [510, 384], [300, 372]];
  for (const [x, y] of sparkles) {
    strokeLine(ctx, x - 5, y, x + 5, y, 'rgba(255,255,255,0.9)', 1.8);
    strokeLine(ctx, x, y - 5, x, y + 5, 'rgba(255,255,255,0.9)', 1.8);
  }
}

function pathLanterns(ctx, alt) {
  const post = (x, groundY, height, color) => {
    strokeLine(ctx, x, groundY, x, groundY - height, '#33465f', 5);
    paperLantern(ctx, x, groundY - height - 12, 12, color);
    ellipse(ctx, x, groundY + 4, 20, 5, 'rgba(255,180,84,0.3)');
  };
  post(282, 392, 44, '#ffb454');
  // Difference: the middle path lantern is amber, then teal.
  post(322, 378, 40, alt ? '#3ec6b8' : '#ffb454');
  post(362, 366, 36, '#ff8a5c');
}

export function paintSnowboundObservatory(ctx, variant) {
  const alt = variant === 1;
  verticalGradient(ctx, 0, 0, PANEL.width, PANEL.height, [
    [0, '#0d1730'], [0.42, '#1b2c4e'], [0.72, '#2c4462'], [1, '#aec6e2'],
  ]);
  starField(ctx, 37, 110, PANEL.width, 210);
  aurora(ctx, alt);
  constellation(ctx, alt);
  mountains(ctx);
  // Background pines along the ridge.
  pineTree(ctx, 128, 348, 120);
  pineTree(ctx, 330, 344, 104);
  pineTree(ctx, 366, 352, 132);
  pineTree(ctx, 548, 356, 150);
  snowyGround(ctx, alt);
  observatory(ctx, alt);
  cabin(ctx, alt);
  skis(ctx, alt);
  owlOnBranch(ctx, alt);
  snowman(ctx, alt);
  pathLanterns(ctx, alt);
  // Foreground pine framing the right edge.
  pineTree(ctx, 552, 420, 170);
}
