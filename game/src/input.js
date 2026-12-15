// Mouse and keyboard input, translated into the game's 1280x720 logical space.
// The canvas is scaled to fit the window, so pointer coordinates are mapped
// through the canvas bounding rect before the game sees them.

import { W, H } from './config.js';

export function attachInput(canvas, handlers) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.focus();
    const p = toLogical(event);
    handlers.onClick(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      event.preventDefault();
    }
    if (event.repeat && !code.startsWith('Arrow') && !['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) {
      return;
    }
    handlers.onKey(code, event.shiftKey);
  });
}
