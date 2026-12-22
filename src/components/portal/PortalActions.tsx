import { useEffect, useRef, useState } from 'react';
import { Accessibility, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES } from '../../captive/i18n';
import type { GuestFlow } from './guest/useGuestFlow';

export type A11yMode = 'contrast' | 'large' | 'cvd';

const A11Y_MODES: Array<{ id: A11yMode; label: string }> = [
  { id: 'contrast', label: 'a11yContrast' }, { id: 'large', label: 'a11yLarge' }, { id: 'cvd', label: 'a11yColorblind' },
];

/** Köşedeki dil ve erişilebilirlik menüleri */
export function PortalActions({ flow, a11y, onA11yChange }: { flow: GuestFlow; a11y: A11yMode[]; onA11yChange: (modes: A11yMode[]) => void }) {
  const { text, lang, setLang, config } = flow;
  const [open, setOpen] = useState<'lang' | 'a11y' | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  const languages = LANGUAGES.filter((l) => config.languages.enabled.includes(l.code));
  const showLanguages = config.showLanguageToggle && languages.length > 1;
  if (!showLanguages && !config.showAccessibility) return null;

  return (
    <div className="mc-actions" ref={rootRef}>
      {config.showAccessibility && (
        <div className="mc-menu">
          <button type="button" className="mc-pill" aria-expanded={open === 'a11y'} aria-label={text.t('a11yTitle')} onClick={() => setOpen((m) => (m === 'a11y' ? null : 'a11y'))}>
            <Accessibility size={16} />
          </button>
          {open === 'a11y' && (
            <div className="mc-popover mc-popover--wide" role="group" aria-label={text.t('a11yTitle')}>
              <p className="mc-popover-title">{text.t('a11yTitle')}</p>
              {A11Y_MODES.map(({ id, label }) => (
                <button key={id} type="button" role="switch" aria-checked={a11y.includes(id)} className="mc-option" onClick={() => onA11yChange(a11y.includes(id) ? a11y.filter((m) => m !== id) : [...a11y, id])}>
                  {text.t(label)}<span className="mc-track" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {showLanguages && (
        <div className="mc-menu">
          <button type="button" className="mc-pill" aria-expanded={open === 'lang'} aria-label={LANGUAGES.find((l) => l.code === lang)?.name} onClick={() => setOpen((m) => (m === 'lang' ? null : 'lang'))}>
            <Globe size={14} />{lang.toUpperCase()}<ChevronDown size={11} />
          </button>
          {open === 'lang' && (
            <div className="mc-popover">
              {languages.map(({ code, name }) => (
                <button key={code} type="button" lang={code} className={`mc-option ${code === lang ? 'is-active' : ''}`} onClick={() => { setLang(code); setOpen(null); }}>
                  {name}{code === lang && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
