import type { EffectivePortalState } from '../../../types/portal';

const PARTICLES = [
  { left: '14%', top: '20%', size: 3, animationDelay: '0s', animationDuration: '8s' },
  { left: '82%', top: '16%', size: 3, animationDelay: '1.6s', animationDuration: '9s' },
  { left: '72%', top: '70%', size: 4, animationDelay: '0.8s', animationDuration: '10s' },
  { left: '22%', top: '76%', size: 3, animationDelay: '2.4s', animationDuration: '7.5s' },
];

export function PortalBackground({ effective, blur = 0, shade }: { effective: EffectivePortalState; blur?: number; shade: string }) {
  const filter = [blur > 0 ? `blur(${blur}px)` : '', effective.monochromeMode ? 'grayscale(100%) contrast(1.06)' : ''].filter(Boolean).join(' ');
  return (
    <div className="mc-backdrop" aria-hidden="true">
      {/* Bulanıklıkta kenarlar açılmasın diye görsel biraz taşırılır */}
      <div className="mc-bg" style={{ backgroundImage: effective.background, filter: filter || undefined, inset: blur ? -blur * 2 : undefined }} />
      <div className="mc-shade" style={{ background: shade }} />
      {effective.ambiance === 'subtle-glow' && (
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[460px] h-[220px] rounded-full blur-[80px] opacity-28" style={{ backgroundColor: effective.accentColor }} />
      )}
      {effective.ambiance === 'soft-particles' && PARTICLES.map(({ size, ...style }, index) => (
        <span key={index} className="np-ambient-particle absolute rounded-full" style={{ ...style, width: size, height: size, backgroundColor: effective.accentColor, boxShadow: `0 0 10px ${effective.accentColor}` }} />
      ))}
    </div>
  );
}
