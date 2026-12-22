import { useState } from 'react';
import { birthInfo, DEFAULT_AGE_RANGES, joinBirth, splitBirth } from '../../../captive/birth';
import type { BirthPart, BirthParts } from '../../../captive/birth';
import type { Translator } from '../../../captive/i18n';
import type { FieldConfig } from '../../../captive/types';

interface BirthFieldProps {
  field: FieldConfig;
  value: string;
  onChange: (value: string) => void;
  text: Translator;
  id: string;
  invalid: boolean;
}

const LENGTH: Record<BirthPart, number> = { day: 2, month: 2, year: 4 };
const MASK: Record<BirthPart, { tr: string; other: string }> = {
  day: { tr: 'GG', other: 'DD' }, month: { tr: 'AA', other: 'MM' }, year: { tr: 'YYYY', other: 'YYYY' },
};

function choicesFor(part: BirthPart, lang: string): Array<{ value: string; label: string }> {
  if (part === 'day') return Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), label: String(i + 1) }));
  if (part === 'month') {
    const format = new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' });
    return Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), label: format.format(new Date(Date.UTC(2000, i, 1))) }));
  }
  const thisYear = new Date().getFullYear();
  return Array.from({ length: thisYear - 1919 }, (_, i) => ({ value: String(thisYear - i), label: String(thisYear - i) }));
}

export function BirthField({ field, value, onChange, text, id, invalid }: BirthFieldProps) {
  const { birthFormat = 'year', birthInput = 'selects', ageRanges = DEFAULT_AGE_RANGES } = field.options;
  const { parts } = birthInfo(birthFormat);
  const [typed, setTyped] = useState('');
  const common = { 'aria-invalid': invalid, className: 'mc-input' };

  if (birthFormat === 'ageRange') {
    return (
      <span className="mc-input-wrap">
        <select {...common} id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{text.t('select')}</option>
          {ageRanges.map((range) => <option key={range} value={range}>{range}</option>)}
        </select>
      </span>
    );
  }

  if (birthFormat === 'age') {
    return (
      <span className="mc-input-wrap">
        <input {...common} id={id} type="tel" inputMode="numeric" maxLength={3} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} />
      </span>
    );
  }

  if (birthInput === 'picker' && birthFormat === 'full') {
    return (
      <span className="mc-input-wrap">
        <input {...common} id={id} type="date" autoComplete="bday" max={new Date().toISOString().slice(0, 10)} value={/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''} onChange={(e) => onChange(e.target.value)} />
      </span>
    );
  }

  if (birthInput === 'selects') {
    const current = splitBirth(birthFormat, value);
    return (
      <span className={`mc-parts mc-parts--${parts.length}`}>
        {parts.map((part, index) => (
          <span className="mc-input-wrap" key={part}>
            <select
              {...common}
              id={index === 0 ? id : undefined}
              aria-label={text.t(part)}
              value={current[part] ?? ''}
              onChange={(e) => onChange(joinBirth(birthFormat, { ...current, [part]: e.target.value }))}
            >
              <option value="">{text.t(part)}</option>
              {choicesFor(part, text.lang).map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
            </select>
          </span>
        ))}
      </span>
    );
  }

  // Yazarak giriş: rakamlar parçalara bölünür, noktalar kendiliğinden konur
  const split = (digits: string) => {
    let rest = digits;
    return parts.map((part) => {
      const piece = rest.slice(0, LENGTH[part]);
      rest = rest.slice(LENGTH[part]);
      return piece;
    });
  };
  const total = parts.reduce((sum, part) => sum + LENGTH[part], 0);
  const fromValue = parts.map((part) => splitBirth(birthFormat, value)[part] ?? '').join('');
  const digits = value && fromValue.length === total ? fromValue : typed;
  return (
    <span className="mc-input-wrap">
      <input
        {...common}
        id={id}
        type="tel"
        inputMode="numeric"
        placeholder={parts.map((part) => MASK[part][text.lang === 'tr' ? 'tr' : 'other']).join('.')}
        value={split(digits).filter(Boolean).join('.')}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, '').slice(0, total);
          setTyped(next);
          const pieces = split(next);
          onChange(joinBirth(birthFormat, Object.fromEntries(parts.map((part, i) => [part, pieces[i]])) as BirthParts));
        }}
      />
    </span>
  );
}
