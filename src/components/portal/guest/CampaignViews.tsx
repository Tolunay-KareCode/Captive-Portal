import { useEffect, useState } from 'react';
import { ImageOff, X } from 'lucide-react';
import { embedUrl, safeLink } from '../../../captive/campaigns';
import type { Campaign } from '../../../captive/types';
import { Overlay } from './Overlay';
import type { GuestFlow } from './useGuestFlow';

interface CampaignProps {
  flow: GuestFlow;
  campaign: Campaign;
}

export function CouponCode({ flow, code }: { flow: GuestFlow; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button" className="mc-coupon"
      onClick={() => {
        void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined);
      }}
    >
      <strong>{code}</strong><span>{flow.text.t(copied ? 'copied' : 'copy')}</span>
    </button>
  );
}

function CampaignMedia({ campaign, alt }: { campaign: Campaign; alt: string }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [campaign.mediaUrl]);
  if (campaign.media === 'text') return null;
  if (!campaign.mediaUrl || broken) {
    return <span className="mc-media mc-media--empty"><ImageOff size={24} />{campaign.media === 'video' ? 'Video eklenmedi' : 'Görsel eklenmedi'}</span>;
  }
  if (campaign.media === 'image') return <img className="mc-media" src={campaign.mediaUrl} alt={alt} onError={() => setBroken(true)} />;
  const embed = embedUrl(campaign.mediaUrl);
  return embed
    ? <iframe className="mc-media mc-media--video" src={embed} title={alt} allow="autoplay; encrypted-media" />
    : <video className="mc-media mc-media--video" src={campaign.mediaUrl} autoPlay muted loop playsInline controls onError={() => setBroken(true)} />;
}

export function CampaignBody({ flow, campaign }: CampaignProps) {
  const { text } = flow;
  const title = text.l(campaign.title);
  const body = text.l(campaign.text);
  const link = safeLink(campaign.link);
  const button = text.l(campaign.buttonLabel);
  const media = <CampaignMedia campaign={campaign} alt={title || campaign.name} />;
  return (
    <div className="mc-campaign">
      {link && !button && campaign.media === 'image' ? <a href={link} target="_blank" rel="noreferrer">{media}</a> : media}
      {(title || body || campaign.couponCode || button) && (
        <div className="mc-campaign-body">
          {title && <h3>{title}</h3>}
          {body && <p>{body}</p>}
          {campaign.couponCode && <CouponCode flow={flow} code={campaign.couponCode} />}
          {button && <a className="mc-btn" href={link} target="_blank" rel="noreferrer">{button}</a>}
        </div>
      )}
    </div>
  );
}

export function CampaignPopup({ flow }: { flow: GuestFlow }) {
  const [closed, setClosed] = useState<string[]>([]);
  const campaign = flow.campaigns('popup').find((c) => !closed.includes(c.id));
  if (!campaign) return null;
  return (
    <Overlay>
      <div className="mc-modal" role="dialog" aria-modal="true" aria-label={campaign.name}>
        <div className="mc-modal-box mc-modal-box--media">
          <button type="button" className="mc-close" aria-label={flow.text.t('close')} onClick={() => setClosed((prev) => [...prev, campaign.id])}><X size={18} /></button>
          <CampaignBody flow={flow} campaign={campaign} />
        </div>
      </div>
    </Overlay>
  );
}

export function CampaignFullscreen({ flow }: { flow: GuestFlow }) {
  const campaign = flow.campaigns('fullscreen')[0];
  const [left, setLeft] = useState(campaign?.skipAfterSeconds ?? 0);
  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);
  if (!campaign) return null;
  return (
    <Overlay>
      <div className="mc-fullscreen" role="dialog" aria-modal="true" aria-label={campaign.name}>
        <CampaignBody flow={flow} campaign={campaign} />
        <button type="button" className="mc-skip" disabled={left > 0} onClick={flow.advance}>
          {left > 0 ? flow.text.t('skipIn', { s: left }) : flow.text.t('continue')}
        </button>
      </div>
    </Overlay>
  );
}

export function CampaignCarousel({ flow, campaigns, autoplay }: { flow: GuestFlow; campaigns: Campaign[]; autoplay: boolean }) {
  const [index, setIndex] = useState(0);
  const current = campaigns[index % campaigns.length];
  useEffect(() => {
    if (!autoplay || campaigns.length < 2) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % campaigns.length), 5000);
    return () => window.clearTimeout(timer);
  }, [autoplay, campaigns.length, index]);
  return (
    <div className="mc-carousel">
      <CampaignBody flow={flow} campaign={current} />
      {campaigns.length > 1 && (
        <div className="mc-dots">
          {campaigns.map((c, i) => <button key={c.id} type="button" aria-label={`${i + 1} / ${campaigns.length}`} aria-current={c === current} onClick={() => setIndex(i)} />)}
        </div>
      )}
    </div>
  );
}
