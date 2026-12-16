// Small canvas vocabulary shared by the three scene painters: deterministic
// randomness (so both panels and every screenshot agree), shapes, glows, and the
// props that recur across scenes — lanterns, windows, bunting, pines, gulls.

/** Deterministic pseudo-random generator; the same seed paints the same sky. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  roundedRect(ctx, x, y, width, height, radius);
  ctx.fill();
}

export function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, radiusX, radiusY, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A soft radial halo — lantern light, window spill, the moon's bloom. */
export function glow(ctx, x, y, radius, color, alpha = 0.35) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function verticalGradient(ctx, x, y, width, height, stops) {
  const gradient = ctx.createLinearGradient(x, y, x, y + height);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, height);
}

/** A field of stars; `skip` drops the stars whose index is in the set (a difference). */
export function starField(ctx, seed, count, width, height, skip = null) {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 0.7 + random() * 1.5;
    const alpha = 0.35 + random() * 0.65;
    if (skip && skip.has(i)) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    circle(ctx, x, y, radius, '#eaf2ff');
    ctx.restore();
  }
}

/** A paper lantern: ribbed oval body, caps, tassel, and its warm halo. */
export function paperLantern(ctx, x, y, radius, color, lit = true) {
  if (lit) glow(ctx, x, y, radius * 3.1, color, 0.4);
  ellipse(ctx, x, y, radius, radius * 0.86, color);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,40,10,0.35)';
  ctx.lineWidth = 1.4;
  for (const t of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, radius * Math.abs(t)), radius * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  fillRoundedRect(ctx, x - radius * 0.34, y - radius * 0.98, radius * 0.68, radius * 0.24, 2, '#5b3a22');
  fillRoundedRect(ctx, x - radius * 0.34, y + radius * 0.76, radius * 0.68, radius * 0.24, 2, '#5b3a22');
  strokeLine(ctx, x, y + radius, x, y + radius * 1.45, '#c94f3d', 2.4);
  circle(ctx, x, y + radius * 1.52, radius * 0.14, '#c94f3d');
}

/** A window with a frame, cross mullions, and optional curtains. */
export function litWindow(ctx, x, y, width, height, options = {}) {
  const { lit = true, curtain = null, frame = '#22314a' } = options;
  if (lit) glow(ctx, x + width / 2, y + height / 2, width * 1.15, '#ffb454', 0.28);
  fillRoundedRect(ctx, x - 3, y - 3, width + 6, height + 6, 4, frame);
  fillRoundedRect(ctx, x, y, width, height, 3, lit ? '#ffd9a0' : '#1d2c44');
  if (curtain) {
    polygon(ctx, [[x, y], [x + width * 0.42, y], [x + width * 0.2, y + height]], curtain);
    polygon(ctx, [[x + width, y], [x + width * 0.58, y], [x + width * 0.8, y + height]], curtain);
  }
  strokeLine(ctx, x + width / 2, y, x + width / 2, y + height, frame, 3);
  strokeLine(ctx, x, y + height / 2, x + width, y + height / 2, frame, 3);
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    polygon(ctx, [[x + 3, y + height - 3], [x + width * 0.45, y + 3], [x + width * 0.62, y + 3], [x + width * 0.2, y + height - 3]], '#fff6e0');
    ctx.restore();
  }
}

/** A sagging string of triangular bunting between two points. */
export function buntingString(ctx, x1, y1, x2, y2, sag, colors, overrides = {}) {
  const flags = colors.length;
  ctx.strokeStyle = 'rgba(16,24,38,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flags; i += 1) {
    const t0 = (i + 0.12) / flags;
    const t1 = (i + 0.88) / flags;
    const point = (t) => {
      const mx = (x1 + x2) / 2;
      const my = Math.max(y1, y2) + sag * 2;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      return [x, y];
    };
    const [ax, ay] = point(t0);
    const [bx, by] = point(t1);
    const [cx, cy] = point((t0 + t1) / 2);
    polygon(ctx, [[ax, ay], [bx, by], [cx, cy + 20]], overrides[i] ?? colors[i]);
  }
}

/** A snow-dusted pine: layered branches over a short trunk. */
export function pineTree(ctx, x, groundY, height, snow = true) {
  const width = height * 0.52;
  fillRoundedRect(ctx, x - 3, groundY - height * 0.14, 6, height * 0.14, 2, '#4a3220');
  const layers = [
    [0.16, 1.0],
    [0.42, 0.78],
    [0.66, 0.54],
    [0.86, 0.32],
  ];
  for (const [rise, spread] of layers) {
    const topY = groundY - height * (rise + 0.3);
    const baseY = groundY - height * rise;
    polygon(ctx, [[x - (width / 2) * spread, baseY], [x + (width / 2) * spread, baseY], [x, topY]], '#24473c');
    if (snow) {
      polygon(
        ctx,
        [[x - (width / 2) * spread * 0.55, baseY - height * 0.1], [x + (width / 2) * spread * 0.55, baseY - height * 0.1], [x, topY + height * 0.04]],
        'rgba(232,242,252,0.85)',
      );
    }
  }
}

/** A gull in flight: two arcs and a small body. */
export function gull(ctx, x, y, size, color = '#dfeaf5') {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.12);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - size * 0.55, y, size * 0.55, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + size * 0.55, y, size * 0.55, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
  ellipse(ctx, x, y + size * 0.08, size * 0.34, size * 0.16, color);
}

/** A crescent or full moon with a halo; `phase` is 'crescent' or 'full'. */
export function moon(ctx, x, y, radius, phase) {
  glow(ctx, x, y, radius * 3.4, '#ffe9bd', 0.32);
  if (phase === 'crescent') {
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath();
    ctx.arc(x, y, radius, Math.PI * 0.42, Math.PI * 1.58, false);
    ctx.quadraticCurveTo(x + radius * 0.72, y, x + radius * Math.cos(Math.PI * 0.42), y + radius * Math.sin(Math.PI * 0.42));
    ctx.closePath();
    ctx.fill();
    return;
  }
  circle(ctx, x, y, radius, '#f7ead0');
  circle(ctx, x - radius * 0.32, y - radius * 0.18, radius * 0.16, '#e6d3ab');
  circle(ctx, x + radius * 0.28, y + radius * 0.34, radius * 0.12, '#e6d3ab');
  circle(ctx, x + radius * 0.42, y - radius * 0.3, radius * 0.09, '#e6d3ab');
}
