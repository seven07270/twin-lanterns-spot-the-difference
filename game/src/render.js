// Painting the two panels: each scene is rendered once to an offscreen canvas
// (twice panel size, for crisp lines), then every frame copies it and draws
// the living layer on top — found markers, the hint ring, miss marks, the
// mirrored cursor, and floating score popups.

import { PANEL } from './config.js';

const SCALE = 2;

function makeSceneCanvas(level, variant) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.width * SCALE;
  canvas.height = PANEL.height * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);
  level.paint(ctx, variant);
  return canvas;
}

/** Paint a scene into a menu-card thumbnail canvas. */
export function paintThumbnail(canvas, level) {
  const ctx = canvas.getContext('2d');
  const scaleX = canvas.width / PANEL.width;
  const scaleY = canvas.height / PANEL.height;
  ctx.save();
  ctx.scale(scaleX, scaleY);
  level.paint(ctx, 0);
  ctx.restore();
}

function drawFoundMarker(ctx, diff, age) {
  const pop = age < 0.35 ? 0.6 + (age / 0.35) * 0.55 : 1.15 - Math.min(0.15, (age - 0.35) * 0.4);
  const radius = Math.max(20, diff.r * 0.82) * pop;
  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(16,24,38,0.85)';
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#ffb454';
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  if (age < 0.6) {
    ctx.globalAlpha = 0.55 * (1 - age / 0.6);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius + age * 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Check badge on the ring's shoulder.
  const badgeX = diff.x + radius * 0.72;
  const badgeY = diff.y - radius * 0.72;
  ctx.fillStyle = '#ffb454';
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#101826';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = '#101826';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(badgeX - 4.5, badgeY + 0.5);
  ctx.lineTo(badgeX - 1.2, badgeY + 3.8);
  ctx.lineTo(badgeX + 4.8, badgeY - 3.6);
  ctx.stroke();
  ctx.restore();
}

function drawRevealMarker(ctx, diff, now) {
  const pulse = 1 + Math.sin(now * 4) * 0.08;
  const radius = Math.max(20, diff.r * 0.82) * pulse;
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 4.6;
  ctx.strokeStyle = 'rgba(16,24,38,0.8)';
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ff7a66';
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, hint, now) {
  const pulse = (Math.sin(now * 5) + 1) / 2;
  ctx.save();
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -now * 26;
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = 'rgba(62,198,184,0.95)';
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, 52 + pulse * 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.16 + pulse * 0.1;
  ctx.fillStyle = '#3ec6b8';
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, 52 + pulse * 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMissMark(ctx, miss, age) {
  const alpha = Math.max(0, 1 - age / 0.9);
  const size = 11 + age * 8;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ff7a66';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(miss.x - size, miss.y - size);
  ctx.lineTo(miss.x + size, miss.y + size);
  ctx.moveTo(miss.x + size, miss.y - size);
  ctx.lineTo(miss.x - size, miss.y + size);
  ctx.stroke();
  ctx.restore();
}

function drawCursor(ctx, cursor) {
  if (!cursor || !cursor.visible) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(16,24,38,0.75)';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, cursor.keyboard ? 17 : 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = cursor.keyboard ? '#3ec6b8' : 'rgba(255,233,189,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, cursor.keyboard ? 17 : 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = cursor.keyboard ? '#3ec6b8' : '#ffe9bd';
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (cursor.keyboard) {
    ctx.strokeStyle = '#3ec6b8';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const [dx, dy] of [[0, -24], [0, 24], [-24, 0], [24, 0]]) {
      ctx.beginPath();
      ctx.moveTo(cursor.x + dx * 0.72, cursor.y + dy * 0.72);
      ctx.lineTo(cursor.x + dx, cursor.y + dy);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function createRenderer(leftCanvas, rightCanvas) {
  const panels = [leftCanvas, rightCanvas].map((canvas) => {
    canvas.width = PANEL.width * SCALE;
    canvas.height = PANEL.height * SCALE;
    return canvas.getContext('2d');
  });
  let scenes = [null, null];
  let markerBorn = new Map();
  let floaters = [];

  return {
    setLevel(level) {
      scenes = [makeSceneCanvas(level, 0), makeSceneCanvas(level, 1)];
      markerBorn = new Map();
      floaters = [];
    },
    resetMarks() {
      markerBorn = new Map();
      floaters = [];
    },
    addFloater(x, y, text, now) {
      floaters.push({ x, y, text, born: now });
    },
    /**
     * view: { now, cursor, reveal } — now is a free-running animation clock in
     * seconds; reveal shows the unfound differences (after a loss).
     */
    draw(game, view) {
      panels.forEach((ctx, variant) => {
        ctx.save();
        ctx.scale(SCALE, SCALE);
        ctx.clearRect(0, 0, PANEL.width, PANEL.height);
        if (scenes[variant]) ctx.drawImage(scenes[variant], 0, 0, PANEL.width, PANEL.height);
        if (game) {
          for (const diff of game.level.differences) {
            if (game.found.has(diff.id)) {
              if (!markerBorn.has(diff.id)) markerBorn.set(diff.id, view.now);
              drawFoundMarker(ctx, diff, view.now - markerBorn.get(diff.id));
            } else if (view.reveal) {
              drawRevealMarker(ctx, diff, view.now);
            }
          }
          if (game.hint) drawHintRing(ctx, game.hint, view.now);
          for (const miss of game.misses) {
            drawMissMark(ctx, miss, game.elapsed - miss.at);
          }
          drawCursor(ctx, view.cursor);
          floaters = floaters.filter((floater) => view.now - floater.born < 1.15);
          for (const floater of floaters) {
            const age = view.now - floater.born;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
            ctx.font = '700 21px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(16,24,38,0.85)';
            const y = floater.y - 30 - age * 34;
            ctx.strokeText(floater.text, floater.x, y);
            ctx.fillStyle = '#ffd9a0';
            ctx.fillText(floater.text, floater.x, y);
            ctx.restore();
          }
        }
        ctx.restore();
      });
    },
  };
}
