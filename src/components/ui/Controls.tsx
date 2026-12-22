import { Check } from 'lucide-react';

interface StudioSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
}

export function StudioSwitch({
  checked,
  onChange,
  ariaLabel,
  size = 'md',
}: StudioSwitchProps) {
  const trackClass = size === 'sm' ? 'w-8 h-[18px]' : 'w-9 h-[20px]';
  const thumbClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const translateClass = checked
    ? size === 'sm'
      ? 'translate-x-[14px]'
      : 'translate-x-[16px]'
    : 'translate-x-0';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center shrink-0 rounded-full p-0.5 transition-colors duration-150 cursor-pointer border ${trackClass} ${
        checked
          ? 'bg-[var(--np-primary-bg)] border-[var(--np-primary-bg)]'
          : 'bg-[var(--np-surface-elevated)] border-[var(--np-border-strong)] hover:border-[var(--np-text-subtle)]'
      }`}
    >
      <span
        className={`rounded-full transition-transform duration-150 shadow-sm ${thumbClass} ${translateClass} ${
          checked ? 'bg-[var(--np-primary-fg)]' : 'bg-[var(--np-text-muted)]'
        }`}
      />
    </button>
  );
}

interface CustomCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  accentColor?: string;
  checkColor?: string;
  darkSurface?: boolean;
  size?: 'sm' | 'md';
}

export function CustomCheckbox({
  checked,
  onChange,
  ariaLabel,
  accentColor,
  checkColor = '#FAFAFA',
  darkSurface,
  size = 'md',
}: CustomCheckboxProps) {
  const dim = size === 'sm' ? 'w-[15px] h-[15px]' : 'w-[17px] h-[17px]';
  const iconDim = size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3';

  const useCustomColor = Boolean(accentColor);
  const bgStyle = checked
    ? useCustomColor
      ? { backgroundColor: accentColor, borderColor: accentColor, color: checkColor }
      : undefined
    : undefined;

  const uncheckedClass =
    darkSurface === undefined
      ? 'bg-transparent border-[var(--np-border-strong)] hover:border-[var(--np-text-muted)]'
      : darkSurface
        ? 'bg-white/[0.04] border-white/25 hover:border-white/50'
        : 'bg-black/[0.02] border-zinc-300 hover:border-zinc-500';

  const checkedFallbackClass =
    'bg-[var(--np-primary-bg)] border-[var(--np-primary-bg)] text-[var(--np-primary-fg)]';

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`mt-[1px] inline-flex items-center justify-center shrink-0 rounded-[5px] border transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${dim} ${
        checked ? (useCustomColor ? '' : checkedFallbackClass) : uncheckedClass
      }`}
      style={bgStyle}
    >
      {checked && <Check className={iconDim} strokeWidth={3} />}
    </button>
  );
}
