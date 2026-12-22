import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { LegalDocument } from '../../../captive/types';
import { Overlay } from './Overlay';
import type { GuestFlow } from './useGuestFlow';

const DOCUMENTS_OF: Record<string, LegalDocument[]> = {
  acceptBoth: ['agreement', 'consent'], clarification: ['privacy'], acceptAgreement: ['agreement'], acceptConsent: ['consent'],
};

function LegalDialog({ flow, document, onAccept, onClose }: { flow: GuestFlow; document: LegalDocument; onAccept?: () => void; onClose: () => void }) {
  const { text, config } = flow;
  const bodyRef = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(!onAccept);
  const check = (el: HTMLDivElement | null) => {
    if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setAtEnd(true);
  };
  return (
    <div className="mc-modal" role="dialog" aria-modal="true" aria-label={text.t(`${document}Link`)}>
      <div className="mc-modal-box">
        <h2 className="mc-title">{text.t(`${document}Link`)}</h2>
        <div
          className="mc-modal-text"
          tabIndex={0}
          ref={(el) => {
            bodyRef.current = el;
            check(el);
          }}
          onScroll={() => check(bodyRef.current)}
        >
          {text.l(config.consent.documents[document])}
        </div>
        {onAccept ? (
          <>
            <button type="button" className="mc-btn" disabled={!atEnd} onClick={onAccept}>{text.t(atEnd ? 'accept' : 'readToEnd')}</button>
            <button type="button" className="mc-btn-text" onClick={onClose}>{text.t('close')}</button>
          </>
        ) : (
          <button type="button" className="mc-btn" onClick={onClose}>{text.t('close')}</button>
        )}
      </div>
    </div>
  );
}

export function ConsentBlock({ flow }: { flow: GuestFlow }) {
  const { text, config, consentKeys, consents, setConsent } = flow;
  const { consent } = config;
  /** queue: onaydan önce okunması gereken metinler; key boşsa yalnızca okunuyordur */
  const [reading, setReading] = useState<{ key: string; queue: LegalDocument[] } | null>(null);

  const withLinks = (key: string): ReactNode[] =>
    text.t(key).split(/(\{(?:privacy|agreement|consent)\})/).map((part, index) => {
      const document = part.match(/^\{(\w+)\}$/)?.[1] as LegalDocument | undefined;
      if (!document) return part;
      return (
        <button
          key={index} type="button" className="mc-link"
          onClick={(e) => {
            e.preventDefault(); // Etiketin içindeki bağlantı kutuyu işaretlemesin
            setReading({ key: '', queue: [document] });
          }}
        >
          {text.t(`${document}Link`)}
        </button>
      );
    });

  const plain = (key: string) => text.t(key).replace(/\{(\w+)\}/g, (_, name: string) => text.t(`${name}Link`));

  const toggle = (key: string, checked: boolean) => {
    if (checked && consent.requireReading) setReading({ key, queue: DOCUMENTS_OF[key] });
    else setConsent(key, checked);
  };

  const accept = () => {
    if (!reading) return;
    const rest = reading.queue.slice(1);
    if (rest.length) return setReading({ ...reading, queue: rest });
    setConsent(reading.key, true);
    setReading(null);
  };

  const channels = new Intl.ListFormat(text.lang, { type: 'conjunction' }).format(consent.marketing.channels.map((c) => text.t(`channel.${c}`)));

  return (
    <div className="mc-consents">
      {consent.mode !== 'separate' && <p>{withLinks('clarification')}</p>}
      {consentKeys.map((key) => (
        <label className="mc-consent" key={key}>
          <input type="checkbox" className="np-check" aria-label={plain(key)} checked={Boolean(consents[key])} onChange={(e) => toggle(key, e.target.checked)} />
          <span>{withLinks(key)}</span>
        </label>
      ))}
      {consent.marketing.enabled && consent.marketing.channels.length > 0 && (
        <label className="mc-consent">
          <input type="checkbox" className="np-check" checked={Boolean(consents.marketing)} onChange={(e) => setConsent('marketing', e.target.checked)} />
          <span>{text.l(consent.marketing.text, 'marketing', { channels })} <small>({text.t('optional')})</small></span>
        </label>
      )}
      {reading && (
        <Overlay>
          <LegalDialog key={reading.queue[0]} flow={flow} document={reading.queue[0]} onAccept={reading.key ? accept : undefined} onClose={() => setReading(null)} />
        </Overlay>
      )}
    </div>
  );
}
