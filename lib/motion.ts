'use client';

import { prefersReducedMotion } from './utils';

export const EASE = 'cubic-bezier(.22,1,.36,1)';

/**
 * Web Animations API helper — returns a Promise that resolves when the
 * animation finishes (or immediately for reduced-motion users).
 */
export function waapi(
  el: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {},
): Promise<void> {
  if (prefersReducedMotion()) {
    return Promise.resolve();
  }
  try {
    const anim = el.animate(keyframes, {
      easing: EASE,
      fill: 'forwards',
      ...options,
    });
    return anim.finished.then(() => undefined).catch(() => undefined);
  } catch {
    return Promise.resolve();
  }
}

export interface SpringOptions {
  stiffness?: number;
  damping?: number;
  mass?: number;
  from?: number;
  to?: number;
  onUpdate: (value: number) => void;
  onComplete?: () => void;
}

/**
 * Tiny spring integrator (semi-implicit Euler at display rate).
 * Used for slider/settle physics: stiffness ≈ 170, damping ≈ 26, mass 1
 * gives the calm, slightly-underdamped settle the brand uses.
 */
export function spring({
  stiffness = 170,
  damping = 26,
  mass = 1,
  from = 0,
  to = 1,
  onUpdate,
  onComplete,
}: SpringOptions): () => void {
  if (prefersReducedMotion()) {
    onUpdate(to);
    onComplete?.();
    return () => {};
  }
  let value = from;
  let velocity = 0;
  let raf = 0;
  let last = performance.now();
  let cancelled = false;

  const step = (now: number) => {
    if (cancelled) return;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const force = -stiffness * (value - to) - damping * velocity;
    velocity += (force / mass) * dt;
    value += velocity * dt;
    onUpdate(value);
    const settled = Math.abs(value - to) < 0.0005 && Math.abs(velocity) < 0.0005;
    if (settled) {
      onUpdate(to);
      onComplete?.();
      return;
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
  };
}

/** Promise-based delay, resolves instantly for reduced-motion users. */
export function wait(ms: number): Promise<void> {
  if (prefersReducedMotion()) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}
