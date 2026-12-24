/**
 * Fondo de píxeles que acompaña a la banda sonora de un post.
 *
 * El audio suena dentro de un iframe de otro origen, así que no se puede
 * analizar: el movimiento es simulado, no un espectro real.
 */

const FRAME_MS = 1000 / 15;
const FADE_MS = 700;
const CELL = 12;
const GAP = 2;
/** Ancho de `main` (max-w-5xl): ahí no se pinta nada para no estorbar al leer */
const CONTENT_WIDTH = 1024;
/** Distancia al contenido en la que el fondo gana toda su intensidad */
const EDGE_FADE = 96;
/** Breakpoint `xl`: por debajo no hay márgenes laterales donde pintar */
const DESKTOP_QUERY = '(min-width: 80rem)';

const DITHER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export interface SoundtrackField {
  setActive: (active: boolean) => void;
  destroy: () => void;
}

/** Altura (0..1) de la columna que está en la posición `x` (0..1) */
function columnHeight(x: number, time: number): number {
  const swell = 0.5 + 0.5 * Math.sin(x * 9 + time * 1.3);
  const ripple = 0.5 + 0.5 * Math.sin(x * 31 - time * 3.1);
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.2 + x * 4);
  return 0.1 + 0.3 * swell + 0.16 * ripple * pulse;
}

export function createSoundtrackField(
  canvas: HTMLCanvasElement,
): SoundtrackField {
  const context = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia(DESKTOP_QUERY);
  const listeners = new AbortController();
  let active = false;
  let frame: number | null = null;
  let hideTimer: number | null = null;
  let lastPaint = 0;

  const paint = (time: number) => {
    if (!context) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    // Un píxel por píxel CSS basta: son cuadrados grandes y se ahorra batería
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    context.clearRect(0, 0, width, height);

    // Se leen en cada pintado para seguir el cambio de tema
    const styles = getComputedStyle(document.documentElement);
    const accent = `oklch(${styles.getPropertyValue('--theme-accent')})`;
    const accent2 = `oklch(${styles.getPropertyValue('--theme-accent-2')})`;

    const columns = Math.ceil(width / CELL);
    const rows = Math.ceil(height / CELL);

    for (let column = 0; column < columns; column += 1) {
      const x = column * CELL;
      const distance =
        Math.abs(x + CELL / 2 - width / 2) - (CONTENT_WIDTH + CELL) / 2;
      if (distance < 0) continue;
      const dim = Math.min(1, 0.25 + distance / EDGE_FADE);
      const top = columnHeight(column / columns, time);

      for (let row = 0; row < rows; row += 1) {
        const level = 1 - row / rows;
        const threshold = (DITHER[row % 4][column % 4] + 0.5) / 16;
        const body = level < top ? 1 - level / top : 0;
        const drift =
          0.5 +
          0.25 * Math.sin(column * 0.21 + time * 0.5) +
          0.25 * Math.sin(row * 0.27 - column * 0.08 - time * 0.4);

        if (body * 1.15 > threshold) {
          context.fillStyle = body > 0.55 ? accent : accent2;
          context.globalAlpha = (0.16 + 0.26 * body) * dim;
        } else if (drift * drift * 0.4 > threshold) {
          context.fillStyle = accent2;
          context.globalAlpha = 0.16 * dim;
        } else {
          continue;
        }
        context.fillRect(x, row * CELL, CELL - GAP, CELL - GAP);
      }
    }
    context.globalAlpha = 1;
  };

  const stop = () => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    frame = null;
  };

  const tick = (now: number) => {
    frame = window.requestAnimationFrame(tick);
    if (now - lastPaint < FRAME_MS) return;
    lastPaint = now;
    paint(now / 1000);
  };

  const refresh = () => {
    stop();
    if (canvas.hidden || document.hidden || !desktop.matches) return;
    if (reducedMotion.matches) {
      paint(0);
    } else {
      frame = window.requestAnimationFrame(tick);
    }
  };

  const { signal } = listeners;
  document.addEventListener('visibilitychange', refresh, { signal });
  window.addEventListener('resize', refresh, { signal });
  reducedMotion.addEventListener('change', refresh, { signal });
  desktop.addEventListener('change', refresh, { signal });
  // Con movimiento reducido no hay bucle: hay que repintar al cambiar de tema
  const themeObserver = new MutationObserver(refresh);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  return {
    setActive(next) {
      if (next === active) return;
      active = next;
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      hideTimer = null;

      if (active) {
        canvas.hidden = false;
        refresh();
        // Fuerza el estilo inicial para que la opacidad haga la transición
        void canvas.offsetWidth;
        canvas.dataset.active = 'true';
      } else {
        canvas.dataset.active = 'false';
        hideTimer = window.setTimeout(() => {
          canvas.hidden = true;
          stop();
        }, FADE_MS);
      }
    },
    destroy() {
      stop();
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      listeners.abort();
      themeObserver.disconnect();
      canvas.hidden = true;
      canvas.dataset.active = 'false';
    },
  };
}
