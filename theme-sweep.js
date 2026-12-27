// Gus的书桌: liquid-glass optical wave transition for dark <-> light theme switching,
// matching gusgumee.studio's sweepPage / glass-sweep parameters.
import { sweepFrom, sweepPage, warmSweep } from './liquid-glass/glass-sweep.js';

const TUNE = {
  gather: 140,
  hold: 0.35,
  strike: 0.65,
  snap: 320,
  letGo: 320,
  release: 720,
  dusk: 0.04,
  wave: {
    anticipation: 0.08,
    travel: 0.92,
    linger: 0.25,
    rimFade: 0.35,
    pull: 0.2,
    inhale: 0.08,
    gatherGlow: 0.2,
    gatherDots: 0,
    amplitude: 16,
    lensWidth: 88,
    aberration: 3.2,
    swell: 0.36,
    blur: 5,
    blurAhead: 0.15,
    blurBehind: 0.35,
    lead: 0.35,
    tail: 0.6,
    strength: 0.72,
    rimWidth: 32,
    rimStrength: 0.26,
    rimSoftness: 1.4,
    hairlineWidth: 1.0,
    hairlineOpacity: 0.42,
    hairlineWhite: 0.32,
    particleCount: 16,
    particleSize: 2.0,
    particleReach: 80,
  },
};

export function warm(el) {
  if (!el) return null;
  try {
    return warmSweep(el, 'center');
  } catch {
    return null;
  }
}

/**
 * Trigger an optical liquid-glass wave from `el` while running `change()`.
 * Falls back cleanly to calling `change()` directly if WebGL2/reduced-motion blocks the sweep.
 */
export function runSweep({ el, toDark, colors, change }) {
  const palette = colors || (toDark
    ? ['#16130f', '#7a3b2e', '#b38936', '#e9e2d4']
    : ['#4c2822', '#8c3b2b', '#c9a54e', '#fbf8f1']);
  try {
    const origin = el ? sweepFrom(el, 'center') : { x: window.innerWidth - 40, y: 38 };
    const started = sweepPage({
      ...origin,
      from: 'center',
      colors: palette,
      work: Promise.resolve(),
      change,
      tune: TUNE,
    });
    if (!started) change();
    return started;
  } catch {
    change();
    return false;
  }
}

window.ThemeSweep = { warm, run: runSweep };
