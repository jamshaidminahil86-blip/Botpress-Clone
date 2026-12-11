import React, { useEffect, useRef } from 'react';
import { MobiusHero } from '../lib/mobiusHero.js';

const HD_HERO_RING = {
  desktop: {
    preset: 'Meadow',
    tilt: 30,
    roll: 0,
    size: 5,
    shift: 0,
    topVw: 2,
    speed: -0.06,
    selfSpin: 12,
    count: 10,
    length: 0.6,
    spin: 8,
    twist: 0.25,
    mouseTilt: 2,
    mouseTurn: 10,
    fitWidth: 0.86,
    minWidth: 1024,
    maxWidth: 1680,
    spinStagger: 12.86,
    bleed: 240,
  },
  mobile: {
    preset: 'Meadow',
    tilt: 20,
    roll: 26,
    size: 3,
    shift: 0,
    lift: -0.09,
    speed: 0.03,
    selfSpin: 12,
    count: 14,
    length: 0.6,
    spin: 8,
    twist: 0.25,
    fitWidth: 1.9,
    bleed: 200,
  },
  outer: {
    preset: 'Peach',
    tilt: 30,
    roll: 0,
    size: 4.65,
    shift: 0,
    speed: 0,
    selfSpin: -12,
    count: 12,
    pieces: [4, 5, 6, 9, 10, 11],
    length: 0.6,
    spin: 8,
    twist: 0.25,
    mouseTilt: 2,
    mouseTurn: 10,
    fitWidth: 1.13,
    minWidth: 1024,
    maxWidth: 1680,
    spinStagger: 11.25,
    bleed: 240,
  },
  halftone: {
    halftone: 1,
    htMode: 0,
    htCell: 2.25,
    htAngle: 45,
    htGain: 1,
    htRough: 1,
    htGrain: 0.4,
    htMisreg: 0.15,
    htSolid: 1,
    htRate: 8,
    htShift: 0.5,
    htFlicker: 0.3,
    htStep: 1,
  },
};

export function HeroMobiusCanvas() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || !MobiusHero) return;
    const engine = MobiusHero;

    const mq = window.matchMedia('(min-width: 480px)');
    const bp = (): 'desktop' | 'mobile' => (mq.matches ? 'desktop' : 'mobile');
    const opts = (k: 'desktop' | 'mobile' | 'outer') => ({
      ...HD_HERO_RING[k],
      ...HD_HERO_RING.halftone,
    });

    let cur = bp();
    const ring = engine.mountNow
      ? engine.mountNow(slot, opts(cur))
      : engine.mount(slot, opts(cur));

    const getCentre = () =>
      engine.centerVwFor(
        (ring.get && ring.get()) || opts(cur),
        Math.max(1, slot.clientWidth),
        Math.max(1, slot.clientHeight)
      );

    const mountOuter = () => {
      const cfg = { ...opts('outer'), centerVw: getCentre() };
      return engine.mountNow ? engine.mountNow(slot, cfg) : engine.mount(slot, cfg);
    };

    let outer: ReturnType<typeof mountOuter> | null = cur === 'desktop' ? mountOuter() : null;

    const onChange = () => {
      const next = bp();
      if (next !== cur) {
        cur = next;
        ring.set?.(opts(cur));
        if (cur === 'desktop' && !outer) outer = mountOuter();
        if (cur !== 'desktop' && outer) {
          outer.destroy?.();
          outer = null;
        }
      }
      if (outer) {
        outer.set?.({ centerVw: getCentre() });
      }
    };

    mq.addEventListener?.('change', onChange);
    window.addEventListener('resize', onChange, { passive: true });

    return () => {
      mq.removeEventListener?.('change', onChange);
      window.removeEventListener('resize', onChange);
      ring?.destroy?.();
      outer?.destroy?.();
    };
  }, []);

  return (
    <div
      ref={slotRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-full z-0"
    />
  );
}
