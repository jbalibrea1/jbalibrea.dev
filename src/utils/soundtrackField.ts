/**
 * Trama de cuadrados que acompaña a la banda sonora de un post: en los márgenes
 * en escritorio y en una franja baja del canvas en pantallas estrechas.
 *
 * El audio suena dentro de un iframe de otro origen, así que no se puede
 * analizar: el movimiento es simulado, no un espectro real.
 */

const FADE_MS = 700;
/** Velocidad del movimiento (1 = muy pausado) */
const SPEED = 1.7;

interface FieldLook {
  frameMs: number;
  /** Separación entre cuadrados y tamaño máximo de cada uno */
  pitch: number;
  maxSize: number;
  maxAlpha: number;
}

const MARGINS: FieldLook = {
  frameMs: 1000 / 24,
  pitch: 26,
  maxSize: 13,
  maxAlpha: 0.28,
};
const STRIP: FieldLook = {
  frameMs: 1000 / 15,
  pitch: 16,
  maxSize: 8,
  maxAlpha: 0.16,
};
const MIN_SIZE = 1.5;
/** Tonos intermedios entre los dos acentos del tema */
const COLOR_STEPS = 12;
/** Ancho de `main` (max-w-5xl): ahí no se pinta nada para no estorbar al leer */
const CONTENT_WIDTH = 1024;
/** Breakpoint `xl`: por debajo no hay márgenes y se pinta la franja inferior */
const DESKTOP_QUERY = '(min-width: 80rem)';

export interface SoundtrackField {
  setActive: (active: boolean) => void;
  destroy: () => void;
}

function smoothstep(from: number, to: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** Ondas lentas superpuestas (0..1): forman manchas orgánicas, sin columnas */
function flow(x: number, y: number, time: number): number {
  const bend = Math.sin(y * 0.0045 + time * 0.35) * 1.4;
  const a = Math.sin(x * 0.009 + bend + time * 0.45);
  const b = Math.sin(y * 0.0085 - x * 0.004 - time * 0.6);
  const c = Math.sin((x + y) * 0.006 + time * 0.3 + bend);
  return 0.5 + (a + b + c) / 6;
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
    const strip = !desktop.matches;
    const { pitch, maxSize, maxAlpha } = strip ? STRIP : MARGINS;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    // En los márgenes basta un píxel por píxel CSS (menos batería); la franja es
    // pequeña y sus cuadrados también, así que ahí se pinta con más nitidez
    const scale = strip ? Math.min(2, window.devicePixelRatio) : 1;
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);

    // Se leen en cada pintado para seguir el cambio de tema
    const styles = getComputedStyle(document.documentElement);
    const accent = `oklch(${styles.getPropertyValue('--theme-accent')})`;
    const accent2 = `oklch(${styles.getPropertyValue('--theme-accent-2')})`;
    const palette = Array.from({ length: COLOR_STEPS + 1 }, (_, step) => {
      const share = Math.round((step / COLOR_STEPS) * 100);
      return `color-mix(in oklab, ${accent} ${share}%, ${accent2})`;
    });

    const pulse = 1 + 0.08 * Math.sin(time * 2.4);
    const draw = (x: number, y: number, wave: number, fade: number) => {
      const strength = smoothstep(0.3, 0.9, wave) * fade * pulse;
      const size = maxSize * Math.sqrt(strength);
      if (size < MIN_SIZE) return;
      const tone = smoothstep(0.55, 0.92, wave);
      context.fillStyle = palette[Math.round(tone * COLOR_STEPS)];
      context.globalAlpha = Math.min(1, 0.3 + strength) * maxAlpha;
      context.fillRect(x - size / 2, y - size / 2, size, size);
    };

    // Desde el borde hacia el contenido: el límite ondula y se deshace
    const fadeOut = (distance: number, length: number, wave: number) =>
      1 - smoothstep(0, length * (0.55 + 0.45 * wave), distance);

    const margin = (width - CONTENT_WIDTH) / 2;
    const rows = Math.ceil(height / pitch) + 1;
    const columns = Math.ceil((strip ? width : margin) / pitch) + 1;

    for (let row = 0; row < rows; row += 1) {
      // Filas al tresbolillo para que no se lea una cuadrícula
      const offset = row % 2 === 0 ? 0 : pitch / 2;

      for (let column = 0; column < columns; column += 1) {
        const inset = column * pitch + offset;

        if (strip) {
          const rise = row * pitch;
          // Las ondas se comprimen para que quepan varias en una pantalla estrecha
          const wave = flow(inset * 2.2, rise * 2.2, time);
          draw(inset, height - rise, wave, fadeOut(rise, height, wave));
          continue;
        }

        if (inset + maxSize > margin) break;
        const y = row * pitch;
        const vertical = 0.45 + 0.55 * smoothstep(0, height, y);
        for (const x of [inset, width - inset]) {
          const wave = flow(x, y, time);
          draw(x, y, wave, fadeOut(inset, margin, wave) * vertical);
        }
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
    const { frameMs } = desktop.matches ? MARGINS : STRIP;
    if (now - lastPaint < frameMs) return;
    lastPaint = now;
    paint((now / 1000) * SPEED);
  };

  const refresh = () => {
    stop();
    if (canvas.hidden || document.hidden) return;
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
