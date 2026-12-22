import { Wifi } from 'lucide-react';
import type { PortalSkin } from '../../../types/portal';
import { BrandLines, brandTextCss } from '../BrandText';
import { formatMinutes, formatSpeed } from '../guest/format';
import type { GuestFlow } from '../guest/useGuestFlow';
import { PortalBackground } from './Background';
import type { ShellProps } from './types';

/** Karşılama başlığı olan temalarda marka adı onunla yarışmasın diye küçülür */
const BRAND_SIZE: Partial<Record<PortalSkin, number>> = { glass: 18, cover: 14, aurora: 15 };

function Brand({ flow, skin }: { flow: GuestFlow; skin: PortalSkin }) {
  const { config } = flow;
  return (
    <div className="mc-brand">
      {config.brandLogoUrl && <img className="mc-logo" src={config.brandLogoUrl} alt={config.brandName} />}
      <div>
        {config.brandName.trim() && <div className="mc-brand-name" style={brandTextCss(config.brandNameStyle, BRAND_SIZE[skin] ?? 17)}>{config.brandName}</div>}
        <BrandLines lines={config.brandLines} basePx={skin === 'glass' ? 14 : 12.5} />
      </div>
    </div>
  );
}

/** Biniş kartının koçanı: marka ve bağlantının özeti */
function TicketStub({ flow }: { flow: GuestFlow }) {
  const { site, text, profile } = flow;
  const facts = [['Wi-Fi', site.ssid], [text.t('speed'), formatSpeed(profile.downMbps, text)], [text.t('timeLeft'), formatMinutes(profile.sessionMinutes, text)]];
  return (
    <div className="mc-stub">
      <Brand flow={flow} skin="ticket" />
      <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  );
}

/** Ortada kart yerleşimi. Temalar arasındaki fark `data-skin` ile themes.css'te çizilir. */
export function CardShell({ flow, effective, skin, actions, children }: ShellProps) {
  const { config, site, screen } = flow;
  const depth = effective.overlayOpacity / 100;
  const shade = skin === 'cover' ? 'color-mix(in srgb, var(--mc-card) 38%, transparent)'
    : skin === 'glass' ? `linear-gradient(160deg, rgba(0,0,0,${depth}), rgba(0,0,0,${depth * 0.25}))` : `rgba(4,8,14,${depth})`;
  // Modern Captive'in kendi başlığı yoktur (KcLogger); yalnızca özel günlerde görünür
  const title = effective.holidayTitle ?? (skin === 'glass' ? '' : config.heading);
  const subtitle = effective.holidayTitle ? effective.holidaySubtitle : skin === 'glass' ? '' : config.subtitle;
  return (
    <>
      <PortalBackground effective={effective} blur={config.backgroundBlur + (skin === 'cover' ? 26 : 0)} shade={shade} />
      <div className="mc-scroll">
        <div className="mc-page" data-position={config.form.cardPosition}>
          <main className="mc-card" data-skin={skin}>
            {actions}
            {skin === 'cover' && (
              <div className="mc-cover">
                <PortalBackground effective={effective} blur={config.backgroundBlur} shade={`linear-gradient(180deg, transparent 40%, rgba(0,0,0,${depth}))`} />
                {!config.brandLogoUrl && <span className="mc-medal"><Wifi size={30} strokeWidth={2.2} /></span>}
              </div>
            )}
            {skin === 'ticket' ? <TicketStub flow={flow} /> : <Brand flow={flow} skin={skin} />}
            <div className="mc-body">
              {screen === 'entry' && (title || subtitle) && (
                <div className="mc-intro">
                  {effective.holidayBadge && skin !== 'glass' && <span className="mc-badge">{effective.holidayBadge}</span>}
                  {title && <h1>{title}</h1>}
                  {subtitle && <p>{subtitle}</p>}
                </div>
              )}
              {children}
              {config.showNetworkBadge && <p className="mc-footer">{skin === 'ticket' ? <><i className="mc-barcode" />{site.code} · 5651</> : `${site.ssid} · 5651`}</p>}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
