// Pointer and keyboard input for the two panels. A click on either picture
// guesses at that panel spot; hovering mirrors a ring on both pictures so the
// eye can compare the same place. Arrow keys (or WASD) move a crosshair and
// Enter or Space guesses with it — Shift makes the crosshair creep for aim.

import { PANEL } from './config.js';

const KEY_STEP = 16;
const KEY_STEP_FINE = 4;

export function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL.width,
    y: ((event.clientY - rect.top) / rect.height) * PANEL.height,
  };
}

export function createInput({ canvases, onGuess }) {
  const cursor = { x: PANEL.width / 2, y: PANEL.height / 2, visible: false, keyboard: false };
  let active = false;

  function clampCursor() {
    cursor.x = Math.min(PANEL.width - 4, Math.max(4, cursor.x));
    cursor.y = Math.min(PANEL.height - 4, Math.max(4, cursor.y));
  }

  for (const canvas of canvases) {
    canvas.addEventListener('pointermove', (event) => {
      const point = panelPoint(canvas, event);
      cursor.x = point.x;
      cursor.y = point.y;
      cursor.visible = true;
      cursor.keyboard = false;
      clampCursor();
    });
    canvas.addEventListener('pointerleave', () => {
      if (!cursor.keyboard) cursor.visible = false;
    });
    canvas.addEventListener('pointerdown', (event) => {
      if (!active) return;
      const point = panelPoint(canvas, event);
      cursor.x = point.x;
      cursor.y = point.y;
      cursor.visible = true;
      cursor.keyboard = false;
      onGuess(point.x, point.y);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!active) return;
    const step = event.shiftKey ? KEY_STEP_FINE : KEY_STEP;
    const moves = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0],
      ArrowUp: [0, -step], ArrowDown: [0, step],
      a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
    };
    if (moves[event.key]) {
      event.preventDefault();
      cursor.x += moves[event.key][0];
      cursor.y += moves[event.key][1];
      cursor.visible = true;
      cursor.keyboard = true;
      clampCursor();
    } else if ((event.key === 'Enter' || event.key === ' ') && cursor.keyboard) {
      event.preventDefault();
      onGuess(cursor.x, cursor.y);
    }
  });

  return {
    cursor,
    setActive(value) {
      active = value;
      if (!value) cursor.visible = false;
    },
    placeCursor(x, y, keyboard = false) {
      cursor.x = x;
      cursor.y = y;
      cursor.visible = true;
      cursor.keyboard = keyboard;
      clampCursor();
    },
  };
}
