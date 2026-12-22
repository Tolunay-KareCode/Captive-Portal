import { useId, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ScanLine } from 'lucide-react';
import { methodDefinition } from '../../../captive/methods';
import { passwordRules } from '../../../captive/validate';
import { MethodIcon } from '../../ui/icons';
import { ConsentBlock } from './ConsentBlock';
import { FieldFrame, FormFields, PasswordInput } from './FormField';
import { SOCIAL_LOGOS } from './SocialLogos';
import type { GuestFlow } from './useGuestFlow';

interface ScreenProps {
  flow: GuestFlow;
}

function FormShell({ flow, title, subtitle, action, children, footer }: ScreenProps & { title?: string; subtitle?: string; action: string; children?: ReactNode; footer?: ReactNode }) {
  const { text, formError, busy } = flow;
  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void flow.submit();
      }}
    >
      {title && <h2 className="mc-title">{title}</h2>}
      {subtitle && <p className="mc-subtitle">{subtitle}</p>}
      {formError && <div className="mc-alert" role="alert">{text.t(formError.key, formError.params)}</div>}
      {children}
      <button type="submit" className="mc-btn" disabled={busy}>{action}</button>
      {footer}
    </form>
  );
}

function MethodPicker({ flow }: ScreenProps) {
  const id = useId();
  const { methods, method, text, config, chooseMethod } = flow;
  if (methods.length < 2 || !method) return null;
  const nameOf = (m: typeof method) => text.l(m.label, `method.${m.id}`);

  if (config.form.methodPicker === 'dropdown') {
    return (
      <div className="mc-field">
        <label className="mc-label" htmlFor={id}>{text.t('chooseMethod')}</label>
        <span className="mc-input-wrap">
          <select id={id} className="mc-input" value={method.id} onChange={(e) => chooseMethod(e.target.value as typeof method.id)}>
            {methods.map((m) => <option key={m.id} value={m.id}>{nameOf(m)}</option>)}
          </select>
        </span>
      </div>
    );
  }
  const list = config.form.methodPicker === 'list';
  return (
    <div className={list ? 'mc-method-list' : 'mc-tabs'} role="tablist" aria-label={text.t('chooseMethod')}>
      {methods.map((m) => (
        <button key={m.id} type="button" role="tab" aria-selected={m.id === method.id} onClick={() => chooseMethod(m.id)}>
          {list && <MethodIcon name={methodDefinition(m.id).icon} size={18} />}
          <span>{nameOf(m)}{list && text.l(m.description) && <small>{text.l(m.description)}</small>}</span>
        </button>
      ))}
    </div>
  );
}

function PassportScanner({ flow }: ScreenProps) {
  const [read, setRead] = useState(false);
  const { text, setValues } = flow;
  return (
    <div className="mc-scan">
      <button
        type="button" className="mc-btn mc-btn--outline"
        onClick={() => {
          setValues((prev) => ({ ...prev, firstName: 'ANNA MARIA', lastName: 'ERIKSSON', passport: 'L898902C3', nationality: 'SE', birth: '1974-08-12' }));
          setRead(true);
        }}
      >
        <ScanLine size={18} /> {text.t('scanPassport')}
      </button>
      <p className="mc-help">{text.t(read ? 'scanRead' : 'scanHint')}</p>
    </div>
  );
}

export function EntryScreen({ flow }: ScreenProps) {
  const { method, text, config, isMember, goTo } = flow;
  if (!method) return <p className="mc-subtitle">Henüz açık bir giriş yöntemi yok.</p>;
  const { allowRegister, allowForgot } = config.membership;
  const { settings } = method;
  const description = config.form.methodPicker === 'list' ? '' : text.l(method.description);

  const action = isMember ? 'connect' : method.verify ? 'sendOtp' : method.approval !== 'none' ? 'send' : 'connect';
  const providers = method.id === 'social' ? (settings.providers as string[]) : [];
  const hideManual = method.id === 'passport' && settings.scan && !settings.manual && !flow.values.passport;

  return (
    <>
      <MethodPicker flow={flow} />
      {description && <p className="mc-subtitle">{description}</p>}
      {flow.passwordReset && <div className="mc-alert mc-alert--ok" role="status">{text.t('resetDoneText')}</div>}
      {method.id === 'passport' && settings.scan && <PassportScanner flow={flow} />}
      {method.id === 'social' ? (
        <>
          {flow.formError && <div className="mc-alert" role="alert">{text.t(flow.formError.key, flow.formError.params)}</div>}
          <FormFields flow={flow} fields={flow.fields} />
          <ConsentBlock flow={flow} />
          <div className="mc-providers">
            {providers.map((provider) => {
              const { label, logo } = SOCIAL_LOGOS[provider];
              return (
                <button key={provider} type="button" className="mc-provider" disabled={flow.busy} onClick={() => { flow.chooseProvider(provider); void flow.submit(); }}>
                  {logo}{text.t('loginWith', { p: label })}
                </button>
              );
            })}
          </div>
        </>
      ) : hideManual ? null : (
        <FormShell
          flow={flow}
          action={text.t(action)}
          footer={isMember && allowRegister && (
            <>
              <p className="mc-alt">{text.t('noAccount')}</p>
              <button type="button" className="mc-btn mc-btn--outline" onClick={() => goTo('register')}>{text.t('createAccount')}</button>
            </>
          )}
        >
          <FormFields flow={flow} fields={flow.fields} />
          {isMember && allowForgot && <button type="button" className="mc-forgot" onClick={() => goTo('forgot')}>{text.t('forgotLink')}</button>}
          {!isMember && <ConsentBlock flow={flow} />}
        </FormShell>
      )}
    </>
  );
}

function NewPasswordFields({ flow }: ScreenProps) {
  const { text, values, setValue, errors, config } = flow;
  const password = values.newPassword ?? '';
  return (
    <>
      <FieldFrame id="mc-new-password" label={text.t('newPasswordLabel')} error={errors.newPassword} text={text}>
        <PasswordInput id="mc-new-password" value={password} onChange={(v) => setValue('newPassword', v)} invalid={Boolean(errors.newPassword)} autoComplete="new-password" text={text} />
      </FieldFrame>
      <ul className="mc-rules">
        {passwordRules(password, config.membership).map((rule) => (
          <li key={rule.key} data-ok={rule.ok || undefined}>{text.t(rule.key, rule.params)}</li>
        ))}
      </ul>
      <FieldFrame id="mc-new-password-2" label={text.t('confirmPasswordLabel')} error={errors.newPassword2} text={text}>
        <PasswordInput id="mc-new-password-2" value={values.newPassword2 ?? ''} onChange={(v) => setValue('newPassword2', v)} invalid={Boolean(errors.newPassword2)} autoComplete="new-password" text={text} />
      </FieldFrame>
    </>
  );
}

export function RegisterScreen({ flow }: ScreenProps) {
  const { text, method } = flow;
  return (
    <FormShell
      flow={flow}
      title={text.t('registerTitle')}
      action={text.t(method?.verify ? 'sendOtp' : 'createAccount')}
      footer={<button type="button" className="mc-btn-text" onClick={() => flow.goTo('entry')}>{text.t('haveAccount')}</button>}
    >
      <FormFields flow={flow} fields={flow.fields} />
      <NewPasswordFields flow={flow} />
      <ConsentBlock flow={flow} />
    </FormShell>
  );
}

export function ForgotScreen({ flow }: ScreenProps) {
  const { text, config } = flow;
  return (
    <FormShell
      flow={flow}
      title={text.t('forgotTitle')}
      subtitle={config.membership.forgotChannel === 'phone' ? text.t('forgotSubtitle') : undefined}
      action={text.t('sendOtp')}
      footer={<button type="button" className="mc-btn-text" onClick={() => flow.goTo('entry')}>{text.t('backToLogin')}</button>}
    >
      <FormFields flow={flow} fields={flow.fields} />
    </FormShell>
  );
}

export function ResetScreen({ flow }: ScreenProps) {
  return (
    <FormShell flow={flow} title={flow.text.t('resetTitle')} subtitle={flow.text.t('resetSubtitle')} action={flow.text.t('save')}>
      <NewPasswordFields flow={flow} />
    </FormShell>
  );
}

export function CompleteScreen({ flow }: ScreenProps) {
  return (
    <FormShell flow={flow} title={flow.text.t('completeTitle')} subtitle={flow.text.t('completeText')} action={flow.text.t('continue')}>
      <FormFields flow={flow} fields={flow.fields} />
    </FormShell>
  );
}
