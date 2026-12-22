import { useEffect, useRef } from 'react';
import { playCelebration } from './celebrationEngine';
import type { CelebrationOptions } from './celebrationEngine';

/** Kutlama tuvali. Bulunduğu kutuyu kaplar, tıklamaları engellemez; hareketi azaltan cihazlarda oynamaz. */
export function Celebration({ effect, palette, amount, loop, accent, zoom }: CelebrationOptions) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return playCelebration(ref.current, { effect, palette, amount, loop, accent, zoom });
  }, [effect, palette, amount, loop, accent, zoom]);
  return effect === 'none' ? null : <canvas ref={ref} className="mc-celebration" aria-hidden="true" />;
}
