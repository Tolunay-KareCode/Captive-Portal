import { useState } from 'react';
import { Check, Copy, ExternalLink, TimerOff } from 'lucide-react';
import { SOCIAL_LOGOS } from './SocialLogos';
import type { GuestFlow } from './useGuestFlow';

interface ScreenProps {
  flow: GuestFlow;
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function OtherMethod({ flow }: ScreenProps) {
  return flow.methods.length > 1 ? <button type="button" className="mc-btn-text" onClick={flow.useOtherMethod}>{flow.text.t('otherMethod')}</button> : null;
}

/** iPhone giriş penceresi tarayıcı açamaz; misafir tek kullanımlık adresi Safari'ye kendisi taşır. */
function AppleSteps({ flow, provider }: ScreenProps & { provider: string }) {
  const { text, social } = flow;
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(`https://${social.address}`).catch(() => undefined);
    setCopied(true);
  };
  return (
    <ol className="mc-steps">
      <li>
        <span>{text.t('stepCopy')}</span>
        <button type="button" className="mc-address" onClick={copy}>
          <strong dir="ltr">{social.address}</strong>
          <span>{copied ? <Check size={15} /> : <Copy size={15} />}{text.t(copied ? 'copied' : 'copy')}</span>
        </button>
      </li>
      <li><span>{text.t('stepDone')}</span></li>
      <li><span>{text.t('stepSafari', { p: provider })}</span></li>
    </ol>
  );
}

/** Geçici internet açıldı; hesap girişi telefonun gerçek tarayıcısında yapılacak. */
export function SocialOpenScreen({ flow }: ScreenProps) {
  const { text, social, platform, advance } = flow;
  const { label, logo } = SOCIAL_LOGOS[social.provider];
  if (!social.address) return <div className="mc-connecting" role="status"><div className="mc-spinner" /></div>;
  return (
    <div>
      <div className="mc-status"><span className="mc-status-icon mc-status-icon--plain">{logo}</span></div>
      <h2 className="mc-title">{text.t('socialOpenTitle')}</h2>
      <p className="mc-subtitle">{text.t('socialOpenText', { p: label, n: social.minutes })}</p>
      {platform === 'ios' ? <AppleSteps flow={flow} provider={label} /> : (
        <button type="button" className="mc-btn" onClick={advance}>{text.t('openBrowser')} <ExternalLink size={17} /></button>
      )}
      <p className="mc-waiting"><span className="mc-dot" />{text.t('socialWaiting')}<strong className="mc-clock">{clock(social.secondsLeft)}</strong></p>
      {platform === 'ios' && <p className="mc-demo">Önizleme: <button type="button" className="mc-link" onClick={advance}>Safari’de aç</button></p>}
      <OtherMethod flow={flow} />
    </div>
  );
}

/** Yalnızca önizleme: gerçekte burada hesap sağlayıcının kendi sayfası açılır, bizim sayfamız değildir. */
export function SocialAccountScreen({ flow }: ScreenProps) {
  const { label, logo } = SOCIAL_LOGOS[flow.social.provider];
  return (
    <div>
      <div className="mc-status"><span className="mc-status-icon mc-status-icon--plain">{logo}</span></div>
      <h2 className="mc-title">{label} giriş sayfası</h2>
      <p className="mc-subtitle">Burada {label} kendi sayfasını açar. Misafirin şifresini siz görmezsiniz.</p>
      <button type="button" className="mc-account" disabled={flow.busy} onClick={() => void flow.confirmSocial()}>
        <i>M</i><span><strong>Örnek Misafir</strong><small>misafir@ornek.com</small></span>
      </button>
      <p className="mc-demo mc-demo--below">Önizlemede örnek hesaba basmak giriş yerine geçer.</p>
    </div>
  );
}

export function SocialExpiredScreen({ flow }: ScreenProps) {
  const { text, goTo } = flow;
  return (
    <div className="mc-status">
      <span className="mc-status-icon"><TimerOff size={28} /></span>
      <h2 className="mc-title">{text.t('socialExpiredTitle')}</h2>
      <p className="mc-subtitle">{text.t('socialExpiredText')}</p>
      <button type="button" className="mc-btn" onClick={() => goTo('entry')}>{text.t('retry')}</button>
      <OtherMethod flow={flow} />
    </div>
  );
}
