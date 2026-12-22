import { useState } from 'react';
import { isRtl } from '../../captive/i18n';
import type { Moment } from '../../captive/schedule';
import type { GuestScreen, MethodId } from '../../captive/types';
import { findTheme } from '../../data/themes';
import type { EffectivePortalState, PortalConfig, SiteProfile } from '../../types/portal';
import { GuestScreens } from './guest/GuestScreens';
import { OverlayRoot } from './guest/Overlay';
import { useGuestFlow } from './guest/useGuestFlow';
import type { GuestPlatform } from './guest/useGuestFlow';
import { PortalActions } from './PortalActions';
import type { A11yMode } from './PortalActions';
import { CardShell } from './shells/CardShell';
import { SplitShell } from './shells/SplitShell';
import { portalTheme } from './theme';
import './modern-captive.css';
import './guest.css';
import './themes.css';

export interface PortalViewProps {
  site: SiteProfile;
  config: PortalConfig;
  effective: EffectivePortalState;
  screen: GuestScreen;
  onScreenChange: (screen: GuestScreen) => void;
  methodId: MethodId | null;
  onMethodChange: (id: MethodId) => void;
  moment: Moment;
  platform?: GuestPlatform;
  /** Bütün pencereyi kaplar */
  fullscreen?: boolean;
  onExitFullscreen?: () => void;
  simulatedDateLabel?: string;
}

/** Misafirin gördüğü sayfa: akış motoru + seçilen temanın kabuğu. */
export function PortalView({ effective, fullscreen = false, onExitFullscreen, simulatedDateLabel, ...input }: PortalViewProps) {
  const { config, screen } = input;
  const flow = useGuestFlow({ ...input, memorialDay: effective.monochromeMode });
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [a11y, setA11y] = useState<A11yMode[]>([]);
  const { layout, skin } = findTheme(config.presetId);
  const Shell = layout === 'card' ? CardShell : SplitShell;
  const compact = config.form.density === 'compact' || screen === 'register';

  return (
    <div
      ref={setRoot}
      className={['mc-root', fullscreen && 'mc-root--fullscreen', compact && 'mc-compact', ...a11y.map((m) => `a11y-${m}`)].filter(Boolean).join(' ')}
      style={portalTheme(config, effective)}
      dir={isRtl(flow.lang) ? 'rtl' : 'ltr'}
      lang={flow.lang}
    >
      <OverlayRoot.Provider value={root}>
        <Shell flow={flow} effective={effective} skin={skin} actions={<PortalActions flow={flow} a11y={a11y} onA11yChange={setA11y} />}>
          <GuestScreens flow={flow} />
        </Shell>
      </OverlayRoot.Provider>
      {fullscreen && onExitFullscreen && (
        <button type="button" className="mc-exit" onClick={onExitFullscreen}>← Stüdyoya Dön{simulatedDateLabel ? ` · ${simulatedDateLabel}` : ''}</button>
      )}
    </div>
  );
}
