import { backgroundCss, findTheme } from '../data/themes';
import type { PortalConfig } from '../types/portal';

/** Captive'in simgesi: kendi giriş sayfasının minik hâli */
export function CaptiveMark({ config }: { config: PortalConfig }) {
  const split = findTheme(config.presetId).layout === 'split';
  return (
    <span className="ks-mark" data-split={split || undefined} style={{ backgroundImage: backgroundCss(config) }} aria-hidden="true">
      <span style={{ background: config.colors.card }}><i style={{ background: config.accentColor }} /></span>
    </span>
  );
}
