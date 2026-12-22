import type { CSSProperties } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { FONT_FAMILY_MAP } from '../../data/presets';
import type { PortalFontFamily } from '../../types/portal';

interface StudioSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
}

export function StudioSwitch({ checked, onChange, ariaLabel }: StudioSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className="np-switch"
    >
      <span className="np-switch-thumb">
        <Check strokeWidth={3.5} />
      </span>
    </button>
  );
}

interface SwitchRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Satırın tamamı tıklanabilir */
export function SwitchRow({ label, checked, onChange }: SwitchRowProps) {
  return (
    <label className="-mx-2 px-2 py-1.5 rounded-lg flex items-center justify-between gap-3 text-[13px] text-[var(--np-text)] hover:bg-[var(--np-surface-hover)] transition-colors cursor-pointer">
      <span>{label}</span>
      <StudioSwitch checked={checked} onChange={onChange} ariaLabel={label} />
    </label>
  );
}

interface CustomCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  accentColor?: string;
  checkColor?: string;
  darkSurface?: boolean;
}

/** Görünümü index.css içindeki .np-check sınıfından gelir */
export function CustomCheckbox({ checked, onChange, ariaLabel, accentColor, checkColor, darkSurface }: CustomCheckboxProps) {
  const style = {
    '--check-bg': accentColor,
    '--check-fg': checkColor,
    ...(darkSurface !== undefined && {
      '--check-base': darkSurface ? 'rgba(255, 255, 255, .06)' : '#fff',
      '--check-border': darkSurface ? 'rgba(255, 255, 255, .32)' : '#c4c7cf',
    }),
  } as CSSProperties;
  return (
    <input
      type="checkbox"
      className="np-check"
      aria-label={ariaLabel}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={style}
    />
  );
}

interface ResetButtonProps {
  label: string;
  onClick: () => void;
}

export function ResetButton({ label, onClick }: ResetButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="h-8 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--np-text-muted)] hover:text-[var(--np-text)] hover:bg-[var(--np-surface-hover)] transition cursor-pointer"
    >
      <RotateCcw className="w-3 h-3" />
      Varsayılan
    </button>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  /** Renk seçilmemişken seçicinin açılacağı renk */
  fallback: string;
  onChange: (value: string) => void;
  /** Sıfırlayınca dönülecek değer; boş değer "Otomatik" demektir */
  resetValue?: string;
}

export function ColorField({ label, value, fallback, onChange, resetValue = '' }: ColorFieldProps) {
  const isDefault = value.toLowerCase() === resetValue.toLowerCase();
  return (
    <div className="flex items-center justify-between gap-2 text-[13px] text-[var(--np-text)]">
      <span>{label}</span>
      <span className="flex items-center gap-2">
        {!isDefault && (
          <button type="button" aria-label={`${label}: sıfırla`} onClick={() => onChange(resetValue)} className="text-[12px] text-[var(--np-text-muted)] underline underline-offset-2 cursor-pointer">
            Sıfırla
          </button>
        )}
        <span className="font-mono text-[11.5px] uppercase text-[var(--np-text-muted)]">{value || 'Otomatik'}</span>
        <input type="color" aria-label={label} value={value || fallback} onChange={(e) => onChange(e.target.value)} className="w-9 h-9 rounded-lg border border-[var(--np-border)] bg-transparent cursor-pointer" />
      </span>
    </div>
  );
}

interface FontSelectProps<T extends PortalFontFamily | ''> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  /** "Temanın yazı tipi" seçeneğini ekler */
  allowTheme?: boolean;
}

export function FontSelect<T extends PortalFontFamily | ''>({ label, value, onChange, allowTheme }: FontSelectProps<T>) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="ks-input flex-1"
      style={{ fontFamily: value ? FONT_FAMILY_MAP[value as PortalFontFamily].css : undefined }}
    >
      {allowTheme && <option value="">Temanın yazı tipi</option>}
      {(Object.keys(FONT_FAMILY_MAP) as PortalFontFamily[]).map((key) => (
        <option key={key} value={key} style={{ fontFamily: FONT_FAMILY_MAP[key].css }}>
          {FONT_FAMILY_MAP[key].label} · {FONT_FAMILY_MAP[key].sample}
        </option>
      ))}
    </select>
  );
}

interface PercentSliderProps {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
}

export function PercentSlider({ label, min, max, value, onChange, unit = '%' }: PercentSliderProps) {
  return (
    <label className="block space-y-1.5">
      <span className="flex justify-between text-[12px]">
        <span className="font-semibold text-[var(--np-text-muted)]">{label}</span>
        <span className="font-mono text-[var(--np-text)] tabular-nums">{unit === '%' ? `%${value}` : `${value} ${unit}`}</span>
      </span>
      <input type="range" aria-label={label} min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="np-slider w-full block" />
    </label>
  );
}
