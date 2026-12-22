import type { CelebrationConfig, CelebrationEffect } from '../../../captive/types';

/** Kutlamaların parçacık motoru. Tarayıcı dışında hiçbir şeye bağlı değildir. */
interface Particle {
  draw: Shape;
  x: number; y: number; vx: number; vy: number;
  gravity: number;
  drag: number; // Saniyede kalan hız oranı
  sway: number; // Sağa sola salınım genişliği
  size: number;
  angle: number; spin: number; phase: number;
  age: number; life: number;
  color: string;
  trail?: Array<[number, number]>;
  onEnd?: () => void;
}
type Shape = (c: CanvasRenderingContext2D, p: Particle) => void;

const TAU = Math.PI * 2;
const between = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const MIXED = ['#F5B83D', '#E8505B', '#2FA58E', '#3C7DD9', '#F28C5B', '#8E6CC9'];
const OWN_COLORS: Partial<Record<CelebrationEffect, string[]>> = {
  hearts: ['#E11D48', '#F43F5E', '#FB7185', '#FDA4AF'], petals: ['#C81E3A', '#E0475B', '#F2889A', '#B0122C'],
  snow: ['#FFFFFF', '#E3EEF9', '#C9DDF2'], lanterns: ['#FF9F43', '#F97B3D', '#FFBE5C'], stars: ['#F7C948', '#FFE08A', '#F0A72F'],
};

const paper: Shape = (c, p) => {
  // Kendi ekseninde dönen kâğıt: genişliği açıyla daralır
  c.rotate(p.angle);
  c.scale(Math.cos(p.age * 7 + p.phase), 1);
  c.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
};
const ribbon: Shape = (c, p) => {
  c.lineWidth = p.size * 0.34;
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i <= 14; i++) {
    const x = Math.sin(i * 0.95 + p.age * 6 + p.phase) * p.size * 0.95;
    c.lineTo(x, (i - 7) * p.size * 0.52);
  }
  c.stroke();
};
const spark: Shape = (c, p) => {
  const trail = p.trail ?? [];
  c.lineWidth = p.size;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  for (const [x, y] of trail) c.lineTo(x - p.x, y - p.y);
  c.stroke();
};
const balloon: Shape = (c, p) => {
  const r = p.size;
  c.rotate(Math.sin(p.age * 1.6 + p.phase) * 0.09);
  c.save();
  c.globalAlpha *= 0.45;
  c.lineWidth = Math.max(0.6, r * 0.035);
  c.beginPath();
  c.moveTo(0, r * 1.28);
  c.bezierCurveTo(r * 0.3, r * 1.8, -r * 0.3, r * 2.3, 0, r * 2.9);
  c.stroke();
  c.restore();
  c.beginPath();
  c.moveTo(0, r * 1.2);
  c.bezierCurveTo(-r * 1.05, r * 0.65, -r, -r, 0, -r);
  c.bezierCurveTo(r, -r, r * 1.05, r * 0.65, 0, r * 1.2);
  c.fill();
  c.fillRect(-r * 0.12, r * 1.16, r * 0.24, r * 0.13);
  c.fillStyle = 'rgba(255,255,255,.42)';
  c.beginPath();
  c.ellipse(-r * 0.36, -r * 0.42, r * 0.14, r * 0.28, 0.5, 0, TAU);
  c.fill();
};
const lantern: Shape = (c, p) => {
  const r = p.size;
  c.rotate(Math.sin(p.age * 1.2 + p.phase) * 0.07);
  const glow = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.6);
  glow.addColorStop(0, 'rgba(255,196,110,.5)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  const { fillStyle } = c;
  c.fillStyle = glow;
  c.fillRect(-r * 2.6, -r * 2.6, r * 5.2, r * 5.2);
  c.fillStyle = fillStyle;
  c.beginPath();
  c.moveTo(-r * 0.62, r);
  c.bezierCurveTo(-r * 1.15, -r * 0.2, -r * 0.8, -r * 1.15, 0, -r * 1.15);
  c.bezierCurveTo(r * 0.8, -r * 1.15, r * 1.15, -r * 0.2, r * 0.62, r);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,244,205,.8)';
  c.beginPath();
  c.ellipse(0, r * 0.5, r * 0.4, r * 0.55, 0, 0, TAU);
  c.fill();
};
const star: Shape = (c, p) => {
  c.rotate(p.angle);
  c.globalAlpha *= 0.55 + 0.45 * Math.sin(p.age * 6 + p.phase);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? p.size * 0.24 : p.size;
    c.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
  }
  c.fill();
};
const heart: Shape = (c, p) => {
  const r = p.size;
  c.rotate(Math.sin(p.age * 2 + p.phase) * 0.22);
  c.beginPath();
  c.moveTo(0, r * 0.9);
  c.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.8, -r * 1.25, 0, -r * 0.42);
  c.bezierCurveTo(r * 0.8, -r * 1.25, r * 1.6, -r * 0.2, 0, r * 0.9);
  c.fill();
};
const petal: Shape = (c, p) => {
  c.rotate(p.angle);
  c.scale(1, 0.45 + 0.4 * Math.abs(Math.cos(p.age * 2.4 + p.phase)));
  c.beginPath();
  c.moveTo(-p.size, 0);
  c.bezierCurveTo(-p.size * 0.4, -p.size, p.size * 0.7, -p.size * 0.8, p.size, 0);
  c.bezierCurveTo(p.size * 0.7, p.size * 0.8, -p.size * 0.4, p.size, -p.size, 0);
  c.fill();
};
const flake: Shape = (c, p) => {
  c.shadowColor = 'rgba(30,60,100,.35)';
  c.shadowBlur = p.size * 0.5;
  if (p.size < 3.4) {
    c.beginPath();
    c.arc(0, 0, p.size * 0.72, 0, TAU);
    c.fill();
    return;
  }
  c.rotate(p.angle);
  c.lineWidth = Math.max(0.8, p.size * 0.18);
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.rotate(TAU / 6);
    c.moveTo(0, 0);
    c.lineTo(0, -p.size * 1.25);
    c.moveTo(-p.size * 0.32, -p.size * 1.05);
    c.lineTo(0, -p.size * 0.72);
    c.lineTo(p.size * 0.32, -p.size * 1.05);
  }
  c.stroke();
};

/** Bir sahnenin ölçüsü: u = 400 px genişlikteki telefona göre çarpan */
interface Scene {
  w: number; h: number; u: number;
  color: () => string;
  add: (particle: Partial<Particle> & Pick<Particle, 'draw' | 'x' | 'y'>) => void;
}

interface Effect {
  /** Saniyede kaç kez `emit` çağrılır */
  rate: number;
  /** Tek seferlik kutlamada kaç saniye üretilir */
  seconds: number;
  emit: (scene: Scene) => void;
}

const falling = (draw: Shape, size: [number, number], speed: [number, number], sway: number) => ({ w, h, u, color, add }: Scene) => {
  const vy = between(...speed) * u;
  add({ draw, x: between(-0.05, 1.05) * w, y: -20 * u, vx: between(-14, 14) * u, vy, sway: sway * u, size: between(...size) * u, spin: between(-2.4, 2.4), life: (h + 60 * u) / vy, color: color() });
};
const rising = (draw: Shape, size: [number, number], speed: [number, number], sway: number) => ({ w, h, u, color, add }: Scene) => {
  const vy = between(...speed) * u;
  const s = between(...size) * u;
  add({ draw, x: between(0.04, 0.96) * w, y: h + s * 1.6, vy: -vy, sway: sway * u, size: s, life: (h + s * 6) / vy, color: color() });
};

const EFFECTS: Record<Exclude<CelebrationEffect, 'none'>, Effect> = {
  burst: {
    rate: 60, seconds: 0.5,
    emit: ({ w, h, u, color, add }) => {
      // İki alt köşeden yukarı fışkırır
      for (const side of [0, 1]) for (let i = 0; i < 2; i++) {
        const angle = -Math.PI / 2 + (side ? -1 : 1) * between(0.08, 0.72);
        const speed = between(0.75, 1.45) * h;
        add({ draw: paper, x: side * w, y: h * 0.82, vx: Math.cos(angle) * speed * Math.min(1, (w / h) * 1.5), vy: Math.sin(angle) * speed, gravity: 0.62 * h, drag: 0.32, size: between(7, 13) * u, spin: between(-6, 6), life: between(2.6, 4), color: color() });
      }
    },
  },
  rain: { rate: 46, seconds: 2.6, emit: falling(paper, [7, 13], [130, 260], 22) },
  streamers: { rate: 9, seconds: 2.4, emit: falling(ribbon, [9, 14], [110, 190], 26) },
  fireworks: {
    rate: 1.9, seconds: 3.4,
    emit: ({ w, h, u, color, add }) => {
      const x = between(0.14, 0.86) * w;
      const top = between(0.1, 0.42) * h;
      const tint = color();
      const rise = between(0.55, 0.8);
      const rocket: Partial<Particle> & Pick<Particle, 'draw' | 'x' | 'y'> = {
        draw: spark, x, y: h, vy: -(h - top) / rise, size: 2 * u, life: rise, color: tint, trail: [],
        onEnd: () => {
          const second = color();
          for (let i = 0; i < 46; i++) {
            const angle = (i / 46) * TAU + between(-0.05, 0.05);
            const speed = between(90, 215) * u;
            add({ draw: spark, x, y: top, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, gravity: 70 * u, drag: 0.22, size: between(1.3, 2.4) * u, life: between(1.1, 1.8), color: i % 3 ? tint : second, trail: [] });
          }
        },
      };
      add(rocket);
    },
  },
  balloons: { rate: 5, seconds: 3, emit: rising(balloon, [15, 27], [95, 170], 13) },
  lanterns: { rate: 3.6, seconds: 4, emit: rising(lantern, [9, 18], [48, 92], 11) },
  stars: {
    rate: 34, seconds: 2.8,
    emit: ({ w, h, u, color, add }) => add({ draw: star, x: Math.random() * w, y: Math.random() * h * 0.92, vy: between(6, 22) * u, size: between(3, 10) * u, spin: between(-0.8, 0.8), life: between(1, 2.2), color: color() }),
  },
  hearts: { rate: 11, seconds: 3, emit: rising(heart, [6, 15], [90, 190], 20) },
  petals: { rate: 13, seconds: 3.4, emit: falling(petal, [6, 11], [62, 115], 38) },
  snow: { rate: 26, seconds: 4, emit: falling(flake, [1.6, 5.6], [38, 88], 24) },
};

const AMOUNT = { light: 0.5, normal: 1, heavy: 1.9 };

/** Ana rengin açık ve koyu tonları */
function brandColors(hex: string): string[] {
  const n = parseInt(hex.slice(1), 16);
  const rgb = [n >> 16, (n >> 8) & 255, n & 255];
  const mix = (target: number, t: number) => `rgb(${rgb.map((v) => Math.round(v + (target - v) * t)).join(',')})`;
  return [hex, mix(255, 0.28), mix(255, 0.52), mix(0, 0.2)];
}

export interface CelebrationOptions extends CelebrationConfig {
  accent: string;
  /** Küçük örnekte parçalar tuvale göre iri çizilir */
  zoom?: number;
}

/** Tuvalde kutlamayı oynatır; durdurmak için dönen işlev çağrılır. */
export function playCelebration(canvas: HTMLCanvasElement, { effect, palette, amount, loop, accent, zoom = 1 }: CelebrationOptions): () => void {
  const c = canvas.getContext('2d');
  if (!c || effect === 'none') return () => undefined;
  const { rate, seconds, emit } = EFFECTS[effect];
  const colors = palette === 'brand' ? brandColors(accent) : OWN_COLORS[effect] ?? MIXED;
  const particles: Particle[] = [];
  const scene: Scene = {
    w: 0, h: 0, u: 1,
    color: () => pick(colors),
    add: (p) => particles.push({ vx: 0, vy: 0, gravity: 0, drag: 1, sway: 0, size: 6, angle: Math.random() * TAU, spin: 0, phase: Math.random() * TAU, age: 0, life: 3, color: colors[0], ...p }),
  };
  const resize = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    scene.w = canvas.offsetWidth;
    scene.h = canvas.offsetHeight;
    scene.u = Math.min(1.7, Math.max(0.3, Math.sqrt(scene.w / 400))) * zoom;
    canvas.width = Math.round(scene.w * ratio);
    canvas.height = Math.round(scene.h * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  // Geniş ekranda aynı yoğunluk için daha çok parça gerekir
  const perSecond = rate * AMOUNT[amount] * (effect === 'burst' || effect === 'fireworks' ? 1 : Math.min(2.6, Math.max(1, scene.w / 420)));
  // Sürekli patlama yerine 3,5 saniyede bir tekrarlanır
  const period = effect === 'burst' && loop ? 3.5 : 0;
  let clock = 0;
  let debt = 1;
  let last = performance.now();
  let frame = 0;

  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    if (period ? clock % period < seconds : loop || clock < seconds) debt += perSecond * dt;
    for (; debt >= 1; debt--) emit(scene);

    c.clearRect(0, 0, scene.w, scene.h);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        p.onEnd?.();
        continue;
      }
      const slow = p.drag === 1 ? 1 : p.drag ** dt;
      p.vx *= slow;
      p.vy = p.vy * slow + p.gravity * dt;
      if (p.trail) {
        p.trail.unshift([p.x, p.y]);
        p.trail.length = Math.min(p.trail.length, 7);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      const left = 1 - p.age / p.life;
      c.save();
      c.globalAlpha = Math.min(1, left * 4, p.age * 9 + 0.15);
      c.translate(p.x + Math.sin(p.age * 1.7 + p.phase) * p.sway, p.y);
      c.fillStyle = p.color;
      c.strokeStyle = p.color;
      p.draw(c, p);
      c.restore();
    }
    if (loop || clock < seconds || particles.length) frame = requestAnimationFrame(step);
    else observer.disconnect();
  };
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}
