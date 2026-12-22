import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { COUNTRIES, countryName, findCountry } from '../../../captive/countries';
import { fieldDefinition, fieldTextKey } from '../../../captive/fields';
import type { Translator } from '../../../captive/i18n';
import type { FieldConfig } from '../../../captive/types';
import type { FieldError } from '../../../captive/validate';
import type { GuestFlow } from './useGuestFlow';
import { BirthField } from './BirthField';

const UPPERCASE = new Set(['passport', 'pnr', 'plate', 'code', 'voucher']);
const AUTOCOMPLETE: Partial<Record<FieldConfig['type'], string>> = {
  firstName: 'given-name', lastName: 'family-name', fullName: 'name', email: 'email', username: 'username', password: 'current-password', company: 'organization', city: 'address-level2',
};
const GENDERS = { female: ['Kadın', 'genderFemale'], male: ['Erkek', 'genderMale'], other: ['Diğer', 'genderOther'], unspecified: ['Belirtilmedi', 'genderUnspecified'] } as const;

export function PasswordInput({ id, value, onChange, invalid, autoComplete, placeholder = '••••••••', text }: {
  id: string; value: string; onChange: (value: string) => void; invalid: boolean; autoComplete: string; placeholder?: string; text: Translator;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="mc-input-wrap">
      <input id={id} className="mc-input" type={visible ? 'text' : 'password'} value={value} aria-invalid={invalid} autoComplete={autoComplete} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="mc-toggle" aria-pressed={visible} aria-label={text.t('showPassword')} onClick={() => setVisible((v) => !v)}>
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </span>
  );
}

/** Etiket, yardım ve hata metniyle tek alan çerçevesi */
export function FieldFrame({ id, label, optional, help, error, half, group, children, text }: {
  id: string; label: string; optional?: boolean; help?: string; error?: FieldError; half?: boolean; group?: boolean; children: ReactNode; text: Translator;
}) {
  const Label = group ? 'span' : 'label';
  return (
    <div className={`mc-field ${half ? 'mc-field--half' : ''}`} role={group ? 'group' : undefined} aria-labelledby={group ? `${id}-label` : undefined}>
      {label && (
        <Label className="mc-label" id={`${id}-label`} {...(group ? {} : { htmlFor: id })}>
          {label}
          {optional && <small> ({text.t('optional')})</small>}
        </Label>
      )}
      {children}
      {error ? <p className="mc-error" role="alert">{text.t(error.key, error.params)}</p> : help ? <p className="mc-help">{help}</p> : null}
    </div>
  );
}

interface FormFieldProps {
  field: FieldConfig;
  flow: GuestFlow;
  half: boolean;
}

export function FormField({ field, flow, half }: FormFieldProps) {
  const id = useId();
  const { text, values, setValue, method, config } = flow;
  const value = values[field.id] ?? '';
  const change = (next: string) => setValue(field.id, next);
  const error = flow.errors[field.id];
  const invalid = Boolean(error);
  const definition = fieldDefinition(field.type);
  const { options } = field;

  const lastFour = field.type === 'identity' && method?.settings.proof === 'identityLast4';
  const isPassport = values[`${field.id}.kind`] === 'passport';
  const textKey = lastFour ? 'identityLast4Label' : field.type === 'identity' && isPassport ? 'passportLabel' : fieldTextKey(field);
  const label = text.l(field.label, textKey);
  const inside = config.form.labels === 'inside';
  const placeholder = text.l(field.placeholder, definition.placeholderKey) || (inside ? label : '');
  const kind = field.type === 'custom' ? (options.customKind ?? 'text') : null;

  const textInput = (props: { type?: string; inputMode?: 'numeric' | 'email' | 'text'; maxLength?: number; clean?: (v: string) => string } = {}) => {
    const { clean = (v: string) => v, ...rest } = props;
    return (
      <span className="mc-input-wrap">
        <input
          id={id} className="mc-input" type="text" placeholder={placeholder} aria-invalid={invalid} autoComplete={AUTOCOMPLETE[field.type] ?? 'off'}
          maxLength={options.maxLength || 80} {...rest} value={value}
          onChange={(e) => change(clean(UPPERCASE.has(field.type) ? e.target.value.toUpperCase() : e.target.value))}
        />
      </span>
    );
  };

  const select = (choices: Array<{ value: string; label: string }>) => (
    <span className="mc-input-wrap">
      <select id={id} className="mc-input" aria-invalid={invalid} value={value} onChange={(e) => change(e.target.value)}>
        <option value="">{inside ? label : text.t('select')}</option>
        {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
      </select>
    </span>
  );

  const chips = (choices: Array<{ value: string; label: string }>, multiple = false) => {
    const chosen = value.split('|').filter(Boolean);
    return (
      <span className="mc-chips">
        {choices.map((choice) => {
          const active = chosen.includes(choice.value);
          return (
            <button
              key={choice.value} type="button" className="mc-chip" aria-pressed={active}
              onClick={() => change(!multiple ? choice.value : (active ? chosen.filter((c) => c !== choice.value) : [...chosen, choice.value]).join('|'))}
            >
              {choice.label}
            </button>
          );
        })}
      </span>
    );
  };

  const control = (): ReactNode => {
    switch (field.type) {
      case 'phone': {
        const country = findCountry(values[`${field.id}.country`]);
        return (
          <span className="mc-input-wrap" dir="ltr">
            <span className="mc-dial">
              +{country.dial}
              {options.phoneCountries !== 'tr' && (
                <select aria-label={text.t('nationalityLabel')} value={country.code} onChange={(e) => { setValue(`${field.id}.country`, e.target.value); change(''); }}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{countryName(c.code, text.lang)} (+{c.dial})</option>)}
                </select>
              )}
            </span>
            <input
              id={id} className="mc-input" type="tel" inputMode="numeric" autoComplete="tel-national" aria-invalid={invalid}
              placeholder={country.code === 'TR' ? '5XX XXX XX XX' : ''} value={value}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                change((country.code === 'TR' ? digits.replace(/^(90|0)(?=5)/, '') : digits).slice(0, country.max));
              }}
            />
          </span>
        );
      }
      case 'identity':
        if (lastFour) return textInput({ maxLength: 4, clean: (v) => v.replace(/[^\p{L}\d]/gu, '').toUpperCase() });
        return (
          <>
            <span className="mc-switch" role="radiogroup" aria-label={label}>
              {([['tckn', 'idTurkish'], ['passport', 'idForeign']] as const).map(([option, key]) => (
                <button key={option} type="button" role="radio" aria-checked={isPassport === (option === 'passport')} onClick={() => { setValue(`${field.id}.kind`, option); change(''); }}>
                  {text.t(key)}
                </button>
              ))}
            </span>
            {isPassport
              ? textInput({ maxLength: 12, clean: (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '') })
              : textInput({ type: 'tel', inputMode: 'numeric', maxLength: 11, clean: (v) => v.replace(/\D/g, '') })}
          </>
        );
      case 'tckn':
        return textInput({ type: 'tel', inputMode: 'numeric', maxLength: 11, clean: (v) => v.replace(/\D/g, '') });
      case 'passport':
        return textInput({ maxLength: 12, clean: (v) => v.replace(/[^A-Z0-9]/g, '') });
      case 'email':
      case 'sponsorEmail':
        return textInput({ type: 'email', inputMode: 'email', clean: (v) => v.trim() });
      case 'password':
        return <PasswordInput id={id} value={value} onChange={change} invalid={invalid} autoComplete="current-password" placeholder={placeholder || undefined} text={text} />;
      case 'code':
        return textInput({ maxLength: Number(method?.settings.length ?? 16), clean: (v) => v.replace(method?.settings.charset === 'digits' ? /\D/g : /[^A-Z0-9]/g, '') });
      case 'gender': {
        const choices = (options.genderChoices ?? ['female', 'male']).map((g) => ({ value: GENDERS[g][0], label: text.t(GENDERS[g][1]) }));
        return options.genderStyle === 'buttons' ? chips(choices) : select(choices);
      }
      case 'nationality':
        return select(COUNTRIES.map((c) => ({ value: c.code, label: countryName(c.code, text.lang) })).sort((a, b) => a.label.localeCompare(b.label, text.lang)));
      case 'birth':
        return <BirthField field={field} value={value} onChange={change} text={text} id={id} invalid={invalid} />;
      default:
        break;
    }
    const choices = (options.choices ?? []).map((choice, index) => ({ value: String(index + 1), label: text.l(choice) }));
    switch (kind) {
      case 'textarea':
        return <span className="mc-input-wrap"><textarea id={id} className="mc-input" rows={3} placeholder={placeholder} aria-invalid={invalid} value={value} onChange={(e) => change(e.target.value)} /></span>;
      case 'number':
        return textInput({ type: 'tel', inputMode: 'numeric', clean: (v) => v.replace(/\D/g, '') });
      case 'date':
        return textInput({ type: 'date' });
      case 'select':
        return select(choices);
      case 'radio':
        return chips(choices);
      case 'multi':
        return chips(choices, true);
      default:
        return textInput();
    }
  };

  if (kind === 'checkbox') {
    return (
      <div className="mc-field">
        <label className="mc-consent">
          <input type="checkbox" className="np-check" checked={value === '1'} onChange={(e) => change(e.target.checked ? '1' : '')} />
          <span>{label}</span>
        </label>
        {error && <p className="mc-error" role="alert">{text.t(error.key)}</p>}
      </div>
    );
  }

  const grouped = kind === 'radio' || kind === 'multi' || (field.type === 'gender' && options.genderStyle === 'buttons');
  const hideLabel = inside && !grouped && field.type !== 'phone' && field.type !== 'birth' && !(field.type === 'identity' && !lastFour);
  return (
    <FieldFrame id={id} label={hideLabel ? '' : label} optional={!field.required} help={text.l(field.help)} error={error} half={half} group={grouped} text={text}>
      {control()}
    </FieldFrame>
  );
}

/** Yarım alan yalnızca yanında ikinci bir yarım alan varsa yarım çizilir. */
export function FormFields({ flow, fields }: { flow: GuestFlow; fields: FieldConfig[] }) {
  const halves = new Set<string>();
  for (let i = 0; i < fields.length - 1; i++) {
    if (fields[i].width === 'half' && fields[i + 1].width === 'half') {
      halves.add(fields[i].id).add(fields[i + 1].id);
      i++;
    }
  }
  return (
    <div className="mc-fields">
      {fields.map((field) => <FormField key={field.id} field={field} flow={flow} half={halves.has(field.id)} />)}
    </div>
  );
}

