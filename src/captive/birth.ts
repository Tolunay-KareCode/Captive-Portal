import type { BirthFormat } from './types';

/** Her biçim kendi parçalarını sorar; eksik parça hiçbir zaman uydurulmaz. */
export type BirthPart = 'day' | 'month' | 'year';

export interface BirthFormatInfo {
  id: BirthFormat;
  label: string;
  sample: string;
  hint: string;
  parts: BirthPart[];
  textKey: string;
}

export const BIRTH_FORMATS: BirthFormatInfo[] = [
  { id: 'year', label: 'Sadece yıl', sample: '1990', hint: 'En hızlısı', parts: ['year'], textKey: 'birthYearLabel' },
  { id: 'full', label: 'Gün, ay, yıl', sample: '15.04.1990', hint: 'Tam tarih', parts: ['day', 'month', 'year'], textKey: 'birthDateLabel' },
  { id: 'monthYear', label: 'Ay ve yıl', sample: '04.1990', hint: 'Yaş hesaplanır', parts: ['month', 'year'], textKey: 'birthDateLabel' },
  { id: 'dayMonth', label: 'Gün ve ay', sample: '15.04', hint: 'Doğum günü kampanyası', parts: ['day', 'month'], textKey: 'birthDayMonthLabel' },
  { id: 'age', label: 'Yaş', sample: '35', hint: 'Tek sayı', parts: [], textKey: 'ageLabel' },
  { id: 'ageRange', label: 'Yaş aralığı', sample: '25-34', hint: 'En az veri', parts: [], textKey: 'ageRangeLabel' },
];

export const DEFAULT_AGE_RANGES = ['0-17', '18-24', '25-34', '35-44', '45-54', '55-64', '65+'];

export const birthInfo = (format: BirthFormat = 'year'): BirthFormatInfo =>
  BIRTH_FORMATS.find((f) => f.id === format) ?? BIRTH_FORMATS[0];

export type BirthParts = Partial<Record<BirthPart, string>>;

const pad = (value: string | undefined) => (value ? value.padStart(2, '0') : '');

/**
 * Saklanan biçim: full 1990-04-15 · monthYear 1990-04 · dayMonth --04-15 · year 1990.
 * Yarım kalan girişte boş parça boş kalır; doğrulama bunu yakalar.
 */
export function joinBirth(format: BirthFormat, parts: BirthParts): string {
  const { day, month, year } = parts;
  if (!day && !month && !year) return '';
  if (format === 'full') return `${year ?? ''}-${pad(month)}-${pad(day)}`;
  if (format === 'monthYear') return `${year ?? ''}-${pad(month)}`;
  if (format === 'dayMonth') return `--${pad(month)}-${pad(day)}`;
  return year ?? '';
}

export function splitBirth(format: BirthFormat, value: string): BirthParts {
  if (format === 'dayMonth') {
    const [month = '', day = ''] = value.replace(/^--/, '').split('-');
    return { day, month };
  }
  const [year = '', month = '', day = ''] = value.split('-');
  return { day, month, year };
}

function isRealDate(day: number, month: number, year: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export type BirthError = 'invalid_birth' | 'too_young' | null;

export function checkBirth(format: BirthFormat, value: string, minAge: number, today = new Date(), ranges = DEFAULT_AGE_RANGES): BirthError {
  if (format === 'ageRange') {
    if (!ranges.includes(value)) return 'invalid_birth';
    const upper = Number(value.match(/-(\d+)/)?.[1] ?? 200);
    return minAge && upper < minAge ? 'too_young' : null;
  }
  if (format === 'age') {
    const age = Number(value);
    if (!/^\d{1,3}$/.test(value) || age < 1 || age > 120) return 'invalid_birth';
    return minAge && age < minAge ? 'too_young' : null;
  }

  const { day = '', month = '', year = '' } = splitBirth(format, value);
  // 2000 artık yıldır: yıl sorulmayan biçimde 29 Şubat geçerli kalır
  if (format === 'dayMonth') return isRealDate(Number(day), Number(month), 2000) ? null : 'invalid_birth';

  const y = Number(year);
  if (!/^\d{4}$/.test(year) || y < 1900 || y > today.getFullYear()) return 'invalid_birth';
  if (format === 'full' && !isRealDate(Number(day), Number(month), y)) return 'invalid_birth';
  if (format === 'monthYear' && (Number(month) < 1 || Number(month) > 12)) return 'invalid_birth';

  // Bilinmeyen parça misafirin lehine yorumlanır: 31 Aralık yerine 1 Ocak doğumlu sayılır
  const born = new Date(y, format === 'year' ? 0 : Number(month) - 1, format === 'full' ? Number(day) : 1);
  if (born > today) return 'invalid_birth';
  const limit = new Date(today.getFullYear() - minAge, today.getMonth(), today.getDate());
  return minAge && born > limit ? 'too_young' : null;
}
