import { Wifi } from 'lucide-react';
import { BrandLines, brandTextCss } from '../BrandText';
import type { GuestFlow } from '../guest/useGuestFlow';
import { PortalBackground } from './Background';
import type { ShellProps } from './types';

function BrandRow({ flow }: { flow: GuestFlow }) {
  const { config, site } = flow;
  return (
    <div className="sp-brand">
      {config.brandLogoUrl && <img src={config.brandLogoUrl} alt={config.brandName} />}
      <div>
        {config.brandName.trim() && <div style={brandTextCss(config.brandNameStyle, 14.5)}>{config.brandName}</div>}
        <BrandLines lines={config.brandLines} basePx={11.5} />
        <small><Wifi size={11} /> {site.ssid}</small>
      </div>
    </div>
  );
}

/**
 * Bölünmüş yerleşim: geniş ekranda görsel ve form yan yana, telefonda görsel üstte.
 * İki düzen de aynı parçalardan kurulur; hangisinin görüneceğine themes.css karar verir.
 */
export function SplitShell({ flow, effective, skin, actions, children }: ShellProps) {
  const { config, site } = flow;
  const depth = effective.overlayOpacity / 100;
  // Görünmez birleştirici: "Wi-Fi" satır sonunda ortadan bölünmesin
  const title = (effective.holidayTitle ?? config.heading).replace(/-/g, '-\u2060');
  const subtitle = effective.holidaySubtitle ?? config.subtitle;
  const badge = effective.holidayBadge && <span className="mc-badge">{effective.holidayBadge}</span>;
  const shade = skin === 'poster' ? 'none' : `linear-gradient(180deg, rgba(6,9,14,.46), transparent 30%), linear-gradient(180deg, rgba(6,9,14,${depth * 0.4}), rgba(6,9,14,${depth * 0.4}) 45%, rgba(6,9,14,${Math.min(0.92, depth + 0.56)}) 92%)`;
  return (
    <div className="sp" data-skin={skin}>
      <section className="sp-visual">
        <div className="sp-frame">
          <PortalBackground effective={effective} blur={config.backgroundBlur} shade={shade} />
          <BrandRow flow={flow} />
          <p className="sp-place"><span className="mc-dot" /> {site.location}</p>
          <div className="sp-hero">
            {badge}
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
        </div>
      </section>
      <div className="sp-form">
        <div>
          <BrandRow flow={flow} />
          {children}
          {config.showNetworkBadge && <p className="mc-footer">{site.code} · 5651</p>}
        </div>
      </div>
      {actions}
    </div>
  );
}
