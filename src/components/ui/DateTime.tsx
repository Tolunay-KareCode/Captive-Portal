import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, X } from 'lucide-react';
import { Popup } from './Popup';

/* Tarihler her yerde YYYY-AA-GG, saatler SS:DD metnidir; saat dilimi karışmasın diye UTC ile hesaplanır. */
const pad = (n: number) => String(n).padStart(2, '0');
export const toIso = (year: number, month: number, day: number): string => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
export const today = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
const parse = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const format = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('tr-TR', { ...options, timeZone: 'UTC' }).format(parse(iso));
export const formatLongDate = (iso: string): string => format(iso, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short' });

export const formatShortDate = (iso: string): string => format(iso, { day: 'numeric', month: 'short', year: 'numeric' });

const MONTHS = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat('tr-TR', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, m, 1))));
const WEEKDAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

export interface DayMark {
  color: string;
  title: string;
}

/** Ay takvimi. Başlığa basınca ay ve yıl seçilir; ok tuşlarıyla gezilir. */
export function Calendar({ value, onChange, min, mark }: { value: string; onChange: (iso: string) => void; min?: string; mark?: (iso: string) => DayMark | undefined }) {
  const [cursor, setCursor] = useState(value || (min && min > today() ? min : today()));
  const [picking, setPicking] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (value) setCursor(value);
  }, [value]);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor]);

  const date = parse(cursor);
  const [year, month] = [date.getUTCFullYear(), date.getUTCMonth()];
  const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  // 31 Ocak → 28 Şubat: ay atlamasın
  const goMonth = (y: number, m: number) => {
    const first = new Date(Date.UTC(y, m, 1));
    setCursor(toIso(first.getUTCFullYear(), first.getUTCMonth(), Math.min(date.getUTCDate(), lastDay(first.getUTCFullYear(), first.getUTCMonth()))));
  };
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, i) => toIso(year, month, i - offset + 1));
  const onKeyDown = (e: KeyboardEvent) => {
    if (!(e.key in STEPS)) return;
    e.preventDefault();
    moved.current = true;
    setCursor(toIso(year, month, date.getUTCDate() + STEPS[e.key]));
  };

  return (
    <div className="ks-cal">
      <div className="ks-cal-head">
        <button type="button" className="ks-ib" aria-label={picking ? 'Önceki yıl' : 'Önceki ay'} onClick={() => goMonth(picking ? year - 1 : year, picking ? month : month - 1)}><ChevronLeft size={16} /></button>
        <button type="button" className="ks-cal-title" aria-expanded={picking} onClick={() => setPicking((v) => !v)}>{picking ? year : `${MONTHS[month]} ${year}`}</button>
        <button type="button" className="ks-ib" aria-label={picking ? 'Sonraki yıl' : 'Sonraki ay'} onClick={() => goMonth(picking ? year + 1 : year, picking ? month : month + 1)}><ChevronRight size={16} /></button>
      </div>
      {picking ? (
        <div className="ks-cal-months">
          {MONTHS.map((name, m) => <button key={name} type="button" aria-pressed={m === month} onClick={() => { goMonth(year, m); setPicking(false); }}>{name}</button>)}
        </div>
      ) : (
        <div className="ks-cal-grid" ref={gridRef} onKeyDown={onKeyDown}>
          {WEEKDAYS.map((d) => <span key={d} aria-hidden="true">{d}</span>)}
          {days.map((iso) => {
            const note = mark?.(iso);
            return (
              <button
                key={iso} type="button" data-day={iso} data-outside={iso.slice(0, 7) !== cursor.slice(0, 7) || undefined} data-today={iso === today() || undefined}
                aria-pressed={iso === value} aria-label={[formatLongDate(iso), note?.title].filter(Boolean).join(', ')} title={note?.title}
                tabIndex={iso === cursor ? 0 : -1} disabled={Boolean(min && iso < min)} onClick={() => onChange(iso)}
              >
                {Number(iso.slice(8))}{note && <i style={{ background: note.color }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface DateInputProps {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  /** Boş bırakılabilir */
  optional?: boolean;
  placeholder?: string;
  min?: string;
}

export function DateInput({ label, value, onChange, optional, placeholder = 'Tarih seçin', min }: DateInputProps) {
  return (
    <span className="ks-pick">
      <Popup
        label={`${label}: ${value ? formatLongDate(value) : placeholder}`} width={292} className="ks-input ks-pick-button"
        trigger={<><CalendarDays size={15} /><span data-empty={!value || undefined}>{value ? formatShortDate(value) : placeholder}</span></>}
      >
        {(close) => (
          <>
            <Calendar value={value} min={min} onChange={(iso) => { onChange(iso); close(); }} />
            <div className="ks-popup-foot">
              <button type="button" className="ks-link" disabled={Boolean(min && today() < min)} onClick={() => { onChange(today()); close(); }}>Bugün</button>
              {optional && value && <button type="button" className="ks-link" onClick={() => { onChange(''); close(); }}>Tarihi kaldır</button>}
            </div>
          </>
        )}
      </Popup>
      {optional && value && <button type="button" className="ks-ib ks-pick-clear" aria-label={`${label}: tarihi kaldır`} onClick={() => onChange('')}><X size={14} /></button>}
    </span>
  );
}

/** "9" → 09:00, "930" → 09:30, "18:5" → 18:05; anlaşılmazsa null */
export function parseTime(text: string): string | null {
  const parts = text.trim().match(/^(\d{1,2})[:.\s]?(\d{0,2})$/);
  if (!parts) return null;
  const [hour, minute] = [Number(parts[1]), Number(parts[2] || 0)];
  return hour < 24 && minute < 60 ? `${pad(hour)}:${pad(minute)}` : null;
}

const HOURS = Array.from({ length: 24 }, (_, h) => pad(h));
const MINUTES = Array.from({ length: 12 }, (_, m) => pad(m * 5));

/** Saat ve dakika, kaydırmadan tek dokunuşla seçilir */
export function ClockGrid({ value, onChange }: { value: string; onChange: (time: string) => void }) {
  const [hour, minute] = value.split(':');
  return (
    <div className="ks-clock">
      <span>Saat</span>
      <div className="ks-clock-hours">{HOURS.map((h) => <button key={h} type="button" aria-label={`Saat ${h}`} aria-pressed={h === hour} onClick={() => onChange(`${h}:${minute}`)}>{h}</button>)}</div>
      <span>Dakika</span>
      <div>{MINUTES.map((m) => <button key={m} type="button" aria-label={`Dakika ${m}`} aria-pressed={m === minute} onClick={() => onChange(`${hour}:${m}`)}>{m}</button>)}</div>
    </div>
  );
}

/** Hem yazılabilir hem listeden seçilebilir saat kutusu */
export function TimeInput({ label, value, onChange }: { label: string; value: string; onChange: (time: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const next = draft === null ? null : parseTime(draft);
    if (next) onChange(next);
    setDraft(null);
  };
  return (
    <span className="ks-pick">
      <input
        className="ks-input ks-pick-time" type="text" inputMode="numeric" maxLength={5} aria-label={label} placeholder="09:30" value={draft ?? value}
        onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()}
      />
      <Popup label={`${label}: listeden seç`} align="end" width={284} className="ks-ib ks-pick-clear" trigger={<Clock3 size={15} />}>
        {() => <ClockGrid value={value || '12:00'} onChange={onChange} />}
      </Popup>
    </span>
  );
}
