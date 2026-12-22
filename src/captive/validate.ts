import { checkBirth } from './birth';
import { findCountry } from './countries';
import type { FieldConfig, FormValues, MembershipConfig, MethodConfig } from './types';

export interface FieldError {
  key: string;
  params?: Record<string, string | number>;
}

export function isValidTckn(value: string): boolean {
  if (!/^[1-9]\d{10}$/.test(value)) return false;
  const d = value.split('').map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  return (((odd * 7 - even) % 10) + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

const FAKE_NAMES = ['test', 'deneme', 'asd', 'asdf', 'qwe', 'qwerty', 'abc', 'misafir', 'guest', 'admin', 'user', 'yok', 'xxx', 'aaa'];

export function isFakeName(value: string): boolean {
  const name = value.trim().toLocaleLowerCase('tr');
  return FAKE_NAMES.includes(name) || /^(.)\1{2,}$/.test(name) || /\d/.test(name);
}

export function emailError(value: string, domains: string[] = []): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'invalid_email';
  const domain = value.split('@')[1].toLowerCase();
  const allowed = domains.map((d) => d.trim().replace(/^@/, '').toLowerCase()).filter(Boolean);
  return allowed.length && !allowed.some((d) => domain === d || domain.endsWith(`.${d}`)) ? 'invalid_domain' : null;
}

export interface PasswordRule {
  key: string;
  params?: Record<string, number>;
  ok: boolean;
}

export function passwordRules(password: string, policy: MembershipConfig): PasswordRule[] {
  return [
    { key: 'pwLength', params: { n: policy.passwordMinLength }, ok: password.length >= policy.passwordMinLength },
    ...(policy.passwordLetter ? [{ key: 'pwLetter', ok: /\p{L}/u.test(password) }] : []),
    ...(policy.passwordDigit ? [{ key: 'pwDigit', ok: /\d/.test(password) }] : []),
    ...(policy.passwordSpecial ? [{ key: 'pwSpecial', ok: /[@$!%*?&]/.test(password) }] : []),
  ];
}

export function validateField(field: FieldConfig, values: FormValues, method?: MethodConfig): FieldError | null {
  const value = (values[field.id] ?? '').trim();
  if (!value) {
    if (!field.required) return null;
    if (field.type === 'gender') return { key: 'missing_gender' };
    return { key: field.type === 'password' ? 'missing_password' : 'required' };
  }

  const { options } = field;
  if (options.minLength && value.length < options.minLength) return { key: 'invalid_field' };

  switch (field.type) {
    case 'firstName':
    case 'lastName':
    case 'fullName':
      if (value.length < 2 || (options.rejectFakeNames && value.split(/\s+/).some(isFakeName))) return { key: 'invalid_name' };
      return field.type === 'fullName' && value.split(/\s+/).length < 2 ? { key: 'invalid_name' } : null;
    case 'phone': {
      const country = findCountry(values[`${field.id}.country`]);
      const valid = country.code === 'TR' ? /^5\d{9}$/.test(value) : value.length >= country.min && value.length <= country.max;
      return valid ? null : { key: 'invalid_phone' };
    }
    case 'email': {
      const key = emailError(value, options.allowedDomains);
      return key ? { key } : null;
    }
    case 'sponsorEmail': {
      const key = emailError(value, (method?.settings.domains as string[]) ?? options.allowedDomains);
      return key ? { key } : null;
    }
    case 'tckn':
      return isValidTckn(value) ? null : { key: 'invalid_tckn' };
    case 'passport':
      return /^[A-Z0-9]{6,12}$/i.test(value) ? null : { key: 'invalid_passport' };
    case 'identity':
      if (method?.settings.proof === 'identityLast4') return /^[A-Z0-9]{4}$/i.test(value) ? null : { key: 'invalid_field' };
      if (values[`${field.id}.kind`] === 'passport') return /^[A-Z0-9]{6,12}$/i.test(value) ? null : { key: 'invalid_passport' };
      return isValidTckn(value) ? null : { key: 'invalid_tckn' };
    case 'birth': {
      const key = checkBirth(options.birthFormat ?? 'year', value, options.minAge ?? 0, new Date(), options.ageRanges);
      return key ? { key, params: { n: options.minAge ?? 0 } } : null;
    }
    case 'code': {
      const length = Number(method?.settings.length ?? 0);
      return length && value.length !== length ? { key: 'invalid_field' } : null;
    }
    case 'pnr':
      return /^[A-Z0-9]{5,8}$/i.test(value) ? null : { key: 'invalid_field' };
    default:
      return null;
  }
}

export function validateFields(fields: FieldConfig[], values: FormValues, method?: MethodConfig): Record<string, FieldError> {
  return Object.fromEntries(
    fields.flatMap((field) => {
      const error = validateField(field, values, method);
      return error ? [[field.id, error]] : [];
    })
  );
}
