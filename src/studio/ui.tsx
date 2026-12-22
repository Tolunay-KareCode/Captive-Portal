import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { Reorder, useDragControls } from 'motion/react';
import { AlertTriangle, ChevronDown, Crop, GripVertical, ImagePlus, Trash2, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { setText } from '../captive/localized';
import { LANGUAGES } from '../captive/i18n';
import type { Localized } from '../captive/types';
import { StudioSwitch } from '../components/ui/Controls';
import { DateInput, TimeInput } from '../components/ui/DateTime';
import { useImageCropper } from '../components/studio/ImageCropper';
import { useStudio } from './StudioContext';

export function IconBox({ icon: Icon, children }: { icon?: LucideIcon; children?: ReactNode }) {
  return <span className="ks-icon">{Icon ? <Icon size={18} strokeWidth={1.75} /> : children}</span>;
}

interface CardProps {
  title: string;
  hint?: string;
  aside?: ReactNode;
  /** Gövde kenar boşluksuz satırlardan oluşuyor */
  list?: boolean;
  children: ReactNode;
}

export function Card({ title, hint, aside, list, children }: CardProps) {
  return (
    <section className="ks-card">
      <header className="ks-card-head">
        <div><h3>{title}</h3>{hint && <p>{hint}</p>}</div>
        {aside}
      </header>
      <div className={`ks-card-body ${list ? 'ks-card-body--list' : ''}`}>{children}</div>
    </section>
  );
}

/**
 * Ayar sekmelerinin iki kenarı. Geniş ekranda önizleme ortada, bunlar solunda ve sağındadır;
 * daralınca tek sütunda alt alta dizilirler.
 */
export function Sides({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="ks-sides">
      <div className="ks-side">{left}</div>
      <div className="ks-side">{right}</div>
    </div>
  );
}

export function SwitchItem({ label, hint, checked, onChange, children }: { label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void; children?: ReactNode }) {
  return (
    <>
      <label className="ks-item">
        <span className="ks-item-text"><strong>{label}</strong>{hint && <small>{hint}</small>}</span>
        <StudioSwitch checked={checked} onChange={onChange} ariaLabel={label} />
      </label>
      {checked && children && <div className="ks-item-sub">{children}</div>}
    </>
  );
}

export function Field({ label, hint, badge, className = '', children }: { label: string; hint?: string; badge?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`ks-field ${className}`}>
      <span className="ks-label">{label}{badge && <b>{badge}</b>}</span>
      {children}
      {hint && <span className="ks-hint">{hint}</span>}
    </label>
  );
}

/** Tıklama kutularını saran başlık; label olsaydı boşluğa tıklamak ilk düğmeyi seçerdi */
export function Group({ label, hint, className = '', children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className={`ks-field ${className}`} role="group" aria-labelledby={id}>
      <span className="ks-label" id={id}>{label}</span>
      {children}
      {hint && <span className="ks-hint">{hint}</span>}
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  mono?: boolean;
  type?: string;
  className?: string;
}

export function TextField({ label, value, onChange, placeholder, hint, mono, type = 'text', className }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input className="ks-input" type={type} data-mono={mono || undefined} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function DateField({ label, value, onChange, placeholder, min, hint }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; min?: string; hint?: string }) {
  return <Group label={label} hint={hint}><DateInput label={label} value={value} optional placeholder={placeholder} min={min} onChange={onChange} /></Group>;
}

export function TimeField({ label, value, onChange, className }: { label: string; value: string; onChange: (value: string) => void; className?: string }) {
  return <Group label={label} className={className}><TimeInput label={label} value={value} onChange={onChange} /></Group>;
}

export function NumberField({ label, value, onChange, min, max, unit, hint, zeroLabel }: {
  label: string; value: number; onChange: (value: number) => void; min: number; max: number; unit?: string; hint?: string; zeroLabel?: string;
}) {
  // Yazarken boş bırakılabilsin; sınırlar kutudan çıkınca uygulanır
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 10) / 10));
  return (
    <Field label={label} hint={hint ?? (zeroLabel ? `0 = ${zeroLabel}` : undefined)}>
      <span className="ks-suffix">
        <input
          className="ks-input" type="number" inputMode="numeric" min={min} max={max} value={draft ?? value}
          onChange={(e) => {
            setDraft(e.target.value);
            const next = Number(e.target.value);
            if (e.target.value !== '' && next >= min && next <= max) onChange(next);
          }}
          onBlur={() => {
            if (draft !== null && draft !== '') onChange(clamp(Number(draft)));
            setDraft(null);
          }}
        />
        {unit && <span>{unit}</span>}
      </span>
    </Field>
  );
}

export interface Choice<T extends string> {
  value: T;
  label: string;
  hint?: string;
  icon?: LucideIcon;
  badge?: string;
}

export function SelectField<T extends string>({ label, value, choices, onChange, hint, className }: { label: string; value: T; choices: Array<Choice<T>>; onChange: (value: T) => void; hint?: string; className?: string }) {
  return (
    <Field label={label} hint={hint} className={className}>
      <select className="ks-input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {choices.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </select>
    </Field>
  );
}

export function Tiles<T extends string>({ label, value, choices, onChange, min = 150, hint }: { label: string; value: T; choices: Array<Choice<T>>; onChange: (value: T) => void; min?: number; hint?: string }) {
  return (
    <Group label={label} hint={hint}>
      <div className="ks-tiles" role="radiogroup" aria-label={label} style={{ '--ks-tile': `${min}px` } as CSSProperties}>
        {choices.map((c) => (
          <button key={c.value} type="button" role="radio" aria-checked={c.value === value} className="ks-tile" onClick={() => onChange(c.value)}>
            {c.icon && <IconBox icon={c.icon} />}
            <strong>{c.label} {c.badge && <span className="ks-badge">{c.badge}</span>}</strong>
            {c.hint && <small>{c.hint}</small>}
          </button>
        ))}
      </div>
    </Group>
  );
}

export function Segmented<T extends string>({ label, value, choices, onChange, fill }: { label: string; value: T; choices: Array<Choice<T>>; onChange: (value: T) => void; fill?: boolean }) {
  return (
    <div className={`ks-seg ${fill ? 'ks-seg--fill' : ''}`} role="group" aria-label={label}>
      {choices.map((c) => (
        <button key={c.value} type="button" aria-pressed={c.value === value} title={c.hint} onClick={() => onChange(c.value)}>{c.label}</button>
      ))}
    </div>
  );
}

export function CheckGroup<T extends string | number>({ label, values, choices, onChange, hint }: { label: string; values: T[]; choices: Array<{ value: T; label: string }>; onChange: (values: T[]) => void; hint?: string }) {
  return (
    <Group label={label} hint={hint}>
      <div className="ks-checks">
        {choices.map((c) => (
          <label key={c.value} className="ks-check">
            <input
              type="checkbox" className="np-check" checked={values.includes(c.value)}
              // Sıra her zaman listedeki sıradır
              onChange={(e) => onChange(choices.map((x) => x.value).filter((v) => (v === c.value ? e.target.checked : values.includes(v))))}
            />
            {c.label}
          </label>
        ))}
      </div>
    </Group>
  );
}

export function TagField({ label, values, onChange, placeholder, hint }: { label: string; values: string[]; onChange: (values: string[]) => void; placeholder: string; hint?: string }) {
  const [draft, setDraft] = useState('');
  const add = (text: string) => {
    const next = text.split(/[,;\n\s]+/).map((v) => v.trim()).filter((v) => v && !values.includes(v));
    if (next.length) onChange([...values, ...new Set(next)]);
    setDraft('');
  };
  return (
    <Group label={label} hint={hint ?? 'Yazıp Enter\'a basın. Virgülle birden fazla eklenir.'}>
      <div className="ks-tags">
        {values.map((v) => (
          <span key={v}>{v}<button type="button" aria-label={`${v} sil`} onClick={() => onChange(values.filter((x) => x !== v))}><X size={12} /></button></span>
        ))}
        <input
          aria-label={label} value={draft} placeholder={placeholder}
          onChange={(e) => (/[,;\n]/.test(e.target.value) ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(draft);
            } else if (e.key === 'Backspace' && !draft) onChange(values.slice(0, -1));
          }}
          onBlur={() => add(draft)}
        />
      </div>
    </Group>
  );
}

/** Başlıktaki "Metin dili" seçimine göre o dilin metnini düzenler. */
export function LocalizedField({ label, value, onChange, ready = '', rows, hint, className }: {
  label: string; value: Localized; onChange: (value: Localized) => void; ready?: string; rows?: number; hint?: string; className?: string;
}) {
  const { contentLang } = useStudio();
  const props = {
    className: 'ks-input', value: value[contentLang] ?? '', placeholder: ready || (contentLang !== 'tr' ? value.tr : '') || '',
    dir: contentLang === 'ar' || contentLang === 'fa' ? ('rtl' as const) : undefined,
  };
  return (
    <Field label={label} badge={contentLang.toUpperCase()} hint={hint} className={className}>
      {rows ? <textarea {...props} rows={rows} onChange={(e) => onChange(setText(value, contentLang, e.target.value))} />
        : <input {...props} type="text" onChange={(e) => onChange(setText(value, contentLang, e.target.value))} />}
    </Field>
  );
}

export function ContentLangSelect() {
  const { contentLang, setContentLang, config } = useStudio();
  return (
    <select className="ks-input" style={{ width: 'auto', height: 32, fontSize: 12.5 }} aria-label="Metin dili" title="Yazdığınız metinlerin dili" value={contentLang} onChange={(e) => setContentLang(e.target.value as typeof contentLang)}>
      {LANGUAGES.filter((l) => config.languages.enabled.includes(l.code)).map((l) => <option key={l.code} value={l.code}>Metin dili: {l.label}</option>)}
    </select>
  );
}

export function Note({ level, children }: { level?: 'warning' | 'error'; children: ReactNode }) {
  return <div className="ks-note" data-level={level}>{level && <AlertTriangle size={15} />}<span>{children}</span></div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="ks-empty">{children}</div>;
}

export function ImageField({ label, value, onChange, hint }: { label: string; value: string; onChange: (value: string) => void; hint?: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const image = useImageCropper('content', onChange);
  return (
    <Group label={label} hint={hint}>
      <button type="button" className="ks-image" onClick={() => fileRef.current?.click()}>
        {value ? <img src={value} alt="Seçili görsel" /> : <><ImagePlus size={20} />Görsel seç</>}
      </button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { void image.openFile(e.target.files?.[0]); e.target.value = ''; }} />
      <div className="ks-row" style={{ marginTop: 8 }}>
        {value && <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => void image.openCurrent(value)}><Crop size={14} /> Kırp</button>}
        {value && <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => onChange('')}><Trash2 size={14} /> Kaldır</button>}
        {!value.startsWith('data:') && <input className="ks-input" style={{ flex: 1, height: 32, minWidth: 140 }} type="url" aria-label={`${label} adresi`} placeholder="veya görsel adresi" value={value} onChange={(e) => onChange(e.target.value)} />}
      </div>
      {image.error && <span className="ks-hint" role="alert" style={{ color: '#be123c' }}>{image.error}</span>}
      {image.cropper}
    </Group>
  );
}

export interface SortItem {
  id: string;
  icon?: ReactNode;
  title: string;
  hint?: string;
  badge?: ReactNode;
  off?: boolean;
  active?: boolean;
  open?: boolean;
  actions?: ReactNode;
  body?: ReactNode;
  onClick: () => void;
}

function SortRow({ item, onMove }: { item: SortItem; onMove: (step: -1 | 1) => void }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={item.id} dragListener={false} dragControls={controls} layout="position" transition={{ duration: 0.16 }} className="ks-sort-row" data-open={item.open || undefined} data-off={item.off || undefined} data-active={item.active || undefined}>
      <div className="ks-sort-head">
        <button
          type="button" className="ks-grip" aria-label={`${item.title}: sırasını değiştir (yukarı ve aşağı ok)`} title="Sürükleyerek veya ok tuşlarıyla sıralayın"
          onPointerDown={(e) => controls.start(e)}
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            onMove(e.key === 'ArrowUp' ? -1 : 1);
          }}
        >
          <GripVertical size={16} />
        </button>
        {item.icon}
        <button type="button" className="ks-item-text" aria-expanded={item.body !== undefined ? Boolean(item.open) : undefined} onClick={item.onClick}>
          <strong>{item.title} {item.badge}</strong>{item.hint && <small>{item.hint}</small>}
        </button>
        {item.actions}
        {item.body !== undefined && (
          <button type="button" className="ks-ib" aria-label={`${item.title}: ${item.open ? 'kapat' : 'düzenle'}`} onClick={item.onClick}>
            <ChevronDown size={16} style={{ transform: item.open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }} />
          </button>
        )}
      </div>
      {item.open && item.body && <div className="ks-sort-body">{item.body}</div>}
    </Reorder.Item>
  );
}

export function SortableList({ items, onOrder }: { items: SortItem[]; onOrder: (ids: string[]) => void }) {
  const ids = items.map((i) => i.id);
  const move = (index: number, step: -1 | 1) => {
    const target = index + step;
    if (target < 0 || target >= ids.length) return;
    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];
    onOrder(next);
  };
  return (
    <Reorder.Group axis="y" values={ids} onReorder={onOrder} className="ks-sort">
      {items.map((item, index) => <SortRow key={item.id} item={item} onMove={(step) => move(index, step)} />)}
    </Reorder.Group>
  );
}

export const orderBy = <T extends { id: string }>(items: T[], ids: string[]): T[] => ids.flatMap((id) => items.find((item) => item.id === id) ?? []);

export function Dialog({ title, hint, onClose, footer, width, children }: { title: string; hint?: string; onClose: () => void; footer?: ReactNode; width?: number; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // showModal ilk düğmeyi, yani Kapat'ı seçer; yazı kutusu varsa oradan başlansın
    dialog.querySelector<HTMLInputElement>('.ks-dialog-body input.ks-input')?.focus();
  }, []);
  return (
    <dialog
      ref={ref} className="ks-dialog" aria-label={title} style={{ '--ks-dialog': `${width ?? 620}px` } as CSSProperties}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <header>
        <div><h2>{title}</h2>{hint && <p>{hint}</p>}</div>
        <button type="button" className="ks-ib ks-ib--line" aria-label="Kapat" onClick={onClose}><X size={16} /></button>
      </header>
      <div className="ks-dialog-body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </dialog>
  );
}
