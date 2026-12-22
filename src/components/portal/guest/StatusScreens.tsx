import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Clock3, Hammer, Hourglass, MapPinOff, MessageCircle, ShieldX, UserRound, UsersRound } from 'lucide-react';
import { formatWindowDays } from './format';
import type { SpecialPageId } from '../../../captive/types';
import type { GuestFlow } from './useGuestFlow';

interface ScreenProps {
  flow: GuestFlow;
}

function maskTarget(target: string, channel: string): string {
  if (channel === 'email') return target.replace(/^(.{2}).*(@.*)$/, '$1•••$2');
  return `${target.slice(0, 3)} *** ** ${target.slice(-2)}`;
}

function CodeInput({ value, onChange, length, boxes, label }: { value: string; onChange: (value: string) => void; length: number; boxes: boolean; label: string }) {
  const input = (
    <input
      className={boxes ? 'mc-otp-input' : 'mc-input mc-input--otp'}
      type="tel" inputMode="numeric" autoComplete="one-time-code" aria-label={label} placeholder={boxes ? '' : '•'.repeat(length)}
      value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
    />
  );
  if (!boxes) return <div className="mc-input-wrap">{input}</div>;
  // Tek gerçek kutu: telefonun "mesajdan kodu doldur" özelliği böyle çalışır, kareler yalnızca görüntüdür
  return (
    <div className="mc-otp" dir="ltr">
      {Array.from({ length }, (_, i) => <span key={i} data-active={i === Math.min(value.length, length - 1) || undefined}>{value[i] ?? ''}</span>)}
      {input}
    </div>
  );
}

export function VerifyScreen({ flow }: ScreenProps) {
  const { text, challenge, config, formError, busy, locked, resendLeft } = flow;
  const { codeLength, whatsappMode, whatsappFallbackSms } = config.verification;
  const [code, setCode] = useState('');
  useEffect(() => setCode(''), [challenge]);

  if (!challenge) return <div className="mc-connecting" role="status"><div className="mc-spinner" /></div>;
  const { channel, demoCode = '' } = challenge;
  const whatsapp = channel === 'whatsapp';
  const target = maskTarget(challenge.target, channel);
  const byLink = whatsapp && whatsappMode !== 'code';
  const sentKey = channel === 'email' ? 'emailCodeSent' : whatsapp ? 'waCodeSent' : 'otpCodeSent';

  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void flow.verifyCode(byLink ? demoCode : code);
      }}
    >
      <h2 className="mc-title">{text.t(channel === 'email' ? 'emailTitle' : whatsapp ? 'waTitle' : 'otpTitle')}</h2>
      {byLink ? (
        <p className="mc-subtitle">{text.t(whatsappMode === 'reply' ? 'waReplyText' : 'waButtonText')}</p>
      ) : (
        <p className="mc-sent">{text.t(sentKey, { n: codeLength })} <strong>{target}</strong></p>
      )}
      {formError && <div className="mc-alert" role="alert">{text.t(formError.key, formError.params)}</div>}

      {byLink ? (
        <>
          <button type="submit" className="mc-btn mc-btn--whatsapp" disabled={busy}><MessageCircle size={19} /> {text.t('waReplyButton')}</button>
          <p className="mc-waiting"><span className="mc-dot" />{text.t('waWaiting')}</p>
          <p className="mc-demo">Önizlemede düğmeye basmak onay yerine geçer.</p>
        </>
      ) : (
        <>
          <p className="mc-demo">Önizleme kodu: <button type="button" className="mc-link" onClick={() => setCode(demoCode)}>{demoCode}</button></p>
          <div className="mc-field">
            <CodeInput value={code} onChange={setCode} length={codeLength} boxes={config.form.otpStyle === 'boxes'} label={text.t('otpTitle')} />
          </div>
          <button type="submit" className="mc-btn" disabled={busy || locked || code.length < codeLength}>{text.t('verify')}</button>
          <button type="button" className="mc-btn-text" disabled={resendLeft > 0 || locked} onClick={() => void flow.sendCode()}>
            {resendLeft > 0 ? text.t('resendIn', { s: resendLeft }) : text.t('resend')}
          </button>
        </>
      )}
      {whatsapp && whatsappFallbackSms && <button type="button" className="mc-btn-text" onClick={() => void flow.sendCode(true)}>{text.t('useSms')}</button>}
      <button type="button" className="mc-btn-text" onClick={() => flow.goTo('entry')}>{text.t('changeInfo')}</button>
    </form>
  );
}

export function ApprovalScreen({ flow }: ScreenProps) {
  const { text, method, values, formError } = flow;
  return (
    <div className="mc-status" role="status">
      <span className="mc-status-icon"><Hourglass size={28} /></span>
      <h2 className="mc-title">{text.t('approvalTitle')}</h2>
      {formError ? <div className="mc-alert">{text.t(formError.key)}</div> : (
        <p className="mc-subtitle">{text.t(method?.approval === 'admin' ? 'approvalAdmin' : 'approvalSponsor', { who: values.sponsorEmail || 'personel@firma.com' })}</p>
      )}
      <p className="mc-demo">Önizlemede birkaç saniye sonra onaylanır.</p>
      <button type="button" className="mc-btn-text" onClick={() => flow.goTo('entry')}>{text.t('changeInfo')}</button>
    </div>
  );
}

export function WelcomeBackScreen({ flow }: ScreenProps) {
  const { text, values, config, quickConnect } = flow;
  const silent = config.membership.returning === 'silent';
  const name = values.firstName || values.fullName || '';
  return (
    <div className="mc-status">
      <span className="mc-status-icon"><UserRound size={28} /></span>
      <h2 className="mc-title">{text.t('welcomeBack')}{name && `, ${name}`}</h2>
      <p className="mc-subtitle">{text.t(silent ? 'connecting' : 'welcomeBackText')}</p>
      {!silent && (
        <>
          <button type="button" className="mc-btn" onClick={quickConnect}>{text.t('connect')}</button>
          <button type="button" className="mc-btn-text" onClick={() => flow.goTo('entry')}>{text.t('notYou')}</button>
        </>
      )}
    </div>
  );
}

export function ConnectingScreen({ flow }: ScreenProps) {
  return (
    <div className="mc-connecting" role="status">
      <div className="mc-spinner" />
      <p className="mc-subtitle">{flow.text.t('connecting')}</p>
    </div>
  );
}

const PAGE_ICONS: Record<SpecialPageId, typeof Clock3> = { closed: Clock3, full: UsersRound, blocked: ShieldX, unknown: MapPinOff, maintenance: Hammer };

export function SpecialPage({ flow, page }: ScreenProps & { page: SpecialPageId }) {
  const { text, config } = flow;
  const { title, text: body } = config.access.pages[page];
  const Icon = PAGE_ICONS[page];
  return (
    <div className="mc-status">
      <span className="mc-status-icon"><Icon size={28} /></span>
      <h2 className="mc-title">{text.l(title, `page.${page}.title`)}</h2>
      <p className="mc-subtitle">{text.l(body, `page.${page}.text`)}</p>
      {page === 'closed' && (
        <ul className="mc-hours">
          {config.access.windows.filter((w) => w.days.length).map((w) => (
            <li key={w.id}><span>{formatWindowDays(w.days, text.lang)}</span><strong>{w.from} – {w.to}</strong></li>
          ))}
        </ul>
      )}
    </div>
  );
}
