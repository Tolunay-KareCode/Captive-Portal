import { useEffect, useState } from 'react';
import { ArrowRight, Check, ExternalLink, Heart, MapPin, PartyPopper, Phone, Wifi } from 'lucide-react';
import { safeLink } from '../../../captive/campaigns';
import type { SuccessBlock } from '../../../captive/types';
import { CampaignCarousel, CouponCode } from './CampaignViews';
import { Celebration } from './Celebration';
import { formatMinutes, formatQuota, formatSpeed } from './format';
import { Overlay } from './Overlay';
import { SurveyForm } from './SurveyForm';
import type { GuestFlow } from './useGuestFlow';

const ICONS = { check: Check, wifi: Wifi, heart: Heart, party: PartyPopper };

function SessionBlock({ flow, block }: { flow: GuestFlow; block: SuccessBlock }) {
  const { text, site, profile, reference } = flow;
  const rows: Array<[string, string, string]> = [
    ['speed', text.t('speed'), formatSpeed(profile.downMbps, text)],
    ['time', text.t('timeLeft'), formatMinutes(profile.sessionMinutes, text)],
    ['quota', text.t('quota'), formatQuota(profile.quotaMb, text)],
    ['devices', text.t('devices'), String(profile.devices)],
    ['ip', text.t('ipAddress'), '10.40.12.84'],
    ['reference', text.t('logReference'), reference || `${site.code}-20261222-1042`],
  ];
  const shown = rows.filter(([key]) => block.options[key]);
  return shown.length ? (
    <dl className="mc-session">
      {shown.map(([key, label, value]) => <div key={key} data-wide={key === 'reference' || undefined}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  ) : null;
}

export function SuccessScreen({ flow }: { flow: GuestFlow }) {
  const { text, config } = flow;
  const { success } = config;
  const target = safeLink(success.redirectUrl);
  const [left, setLeft] = useState(success.redirectSeconds);
  const counting = success.redirectMode === 'auto' && left > 0;

  useEffect(() => setLeft(success.redirectSeconds), [success.redirectSeconds, success.redirectMode]);
  useEffect(() => {
    if (!counting) return;
    const timer = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [counting, left]);

  const Icon = success.icon in ICONS ? ICONS[success.icon as keyof typeof ICONS] : null;

  const render = (block: SuccessBlock) => {
    const title = text.l(block.title);
    const body = text.l(block.text);
    const option = (key: string) => String(block.options[key] ?? '');
    const link = safeLink(block.url);
    switch (block.type) {
      case 'hero':
        return (
          <div className="mc-hero">
            {Icon && <span className="mc-hero-icon" data-icon={success.icon} data-motion={success.iconMotion}><Icon size={34} strokeWidth={2.4} /></span>}
            {success.icon === 'logo' && config.brandLogoUrl && <img className="mc-hero-logo" src={config.brandLogoUrl} alt={config.brandName} />}
            <h2 className="mc-title">{text.l(block.title, 'connectedTitle')}</h2>
            <p className="mc-subtitle">{text.l(block.text, 'connectedText')}</p>
          </div>
        );
      case 'button':
        if (success.redirectMode === 'none') return null;
        return (
          <div>
            <a className="mc-btn" href={target} target="_blank" rel="noreferrer">{text.l(block.title, 'goOnline')} <ArrowRight size={18} className="mc-flip" /></a>
            {counting && <p className="mc-help mc-help--center">{text.t('redirectIn', { s: left })}</p>}
          </div>
        );
      case 'session':
        return <SessionBlock flow={flow} block={block} />;
      case 'campaign': {
        const campaigns = flow.campaigns('success');
        return campaigns.length ? <CampaignCarousel flow={flow} campaigns={campaigns} autoplay={Boolean(block.options.autoplay)} /> : null;
      }
      case 'survey': {
        const survey = flow.survey('success');
        return survey ? <div className="mc-panel"><SurveyForm key={survey.id} flow={flow} survey={survey} /></div> : null;
      }
      case 'letter':
        if (!title && !body && !block.imageUrl) return null;
        return (
          <div className="mc-panel mc-letter">
            {block.imageUrl && <img src={block.imageUrl} alt={option('name')} />}
            <div>
              {title && <h3>{title}</h3>}
              <p>{body}</p>
              {option('name') && <strong>{option('name')}</strong>}
              {option('role') && <small>{option('role')}</small>}
            </div>
          </div>
        );
      case 'coupon':
        return (
          <div className="mc-panel mc-panel--center">
            {title && <h3>{title}</h3>}
            {body && <p>{body}</p>}
            {option('code') && <CouponCode flow={flow} code={option('code')} />}
            {option('expires') && <small>{option('expires')}</small>}
          </div>
        );
      case 'links':
      case 'social':
        if (!block.links.length) return null;
        return (
          <div>
            {title && <h3 className="mc-block-title">{title}</h3>}
            <div className={block.type === 'social' ? 'mc-social' : 'mc-links'}>
              {block.links.map((item) => <a key={item.id} href={safeLink(item.url)} target="_blank" rel="noreferrer">{text.l(item.label) || item.url}<ExternalLink size={14} /></a>)}
            </div>
          </div>
        );
      case 'location':
        return (
          <div className="mc-panel">
            {title && <h3>{title}</h3>}
            {body && <p>{body}</p>}
            {option('hours') && <small>{option('hours')}</small>}
            <div className="mc-links mc-links--row">
              {link && <a href={link} target="_blank" rel="noreferrer"><MapPin size={15} /> {text.t('openMap')}</a>}
              {option('phone') && <a href={`tel:${option('phone').replace(/[^\d+]/g, '')}`}><Phone size={15} /> {option('phone')}</a>}
            </div>
          </div>
        );
      case 'apps':
        return (
          <div>
            {title && <h3 className="mc-block-title">{title}</h3>}
            <div className="mc-links mc-links--row">
              {safeLink(option('ios')) && <a href={safeLink(option('ios'))} target="_blank" rel="noreferrer">App Store</a>}
              {safeLink(option('android')) && <a href={safeLink(option('android'))} target="_blank" rel="noreferrer">Google Play</a>}
            </div>
          </div>
        );
      case 'image': {
        if (!block.imageUrl) return null;
        const image = <img className="mc-block-image" src={block.imageUrl} alt="" />;
        return link ? <a href={link} target="_blank" rel="noreferrer">{image}</a> : image;
      }
      case 'text':
        return title || body ? <div className="mc-panel">{title && <h3>{title}</h3>}{body && <p>{body}</p>}</div> : null;
    }
  };

  return (
    <div className="mc-success">
      {/* Anma günlerinde kutlama yapılmaz */}
      {!flow.memorialDay && <Overlay><Celebration {...success.celebration} accent={config.accentColor} /></Overlay>}
      {success.blocks.filter((b) => b.enabled).map((block) => <div key={block.id} className="mc-block">{render(block)}</div>)}
    </div>
  );
}
