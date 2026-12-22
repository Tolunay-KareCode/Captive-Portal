import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { codeChannel, completableFields, enabledMethods, entryFields, nextScreen, stepsAfterForm } from '../../../captive/flow';
import type { FlowContext, FlowIntent } from '../../../captive/flow';
import { createField } from '../../../captive/fields';
import { createDemoGateway } from '../../../captive/gateway';
import { createTranslator, detectLanguage } from '../../../captive/i18n';
import type { Translator } from '../../../captive/i18n';
import { methodDefinition } from '../../../captive/methods';
import { activeCampaigns, activeSurvey } from '../../../captive/schedule';
import type { Moment } from '../../../captive/schedule';
import type { FormValues, GuestScreen, LangCode, MethodConfig, MethodId } from '../../../captive/types';
import { passwordRules, validateFields } from '../../../captive/validate';
import type { FieldError } from '../../../captive/validate';
import type { PortalConfig, SiteProfile } from '../../../types/portal';

/** Giriş penceresinden tarayıcıya nasıl geçileceğini belirler */
export type GuestPlatform = 'ios' | 'android' | 'desktop';

const detectPlatform = (): GuestPlatform => (/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop');

export interface GuestFlowInput {
  site: SiteProfile;
  config: PortalConfig;
  screen: GuestScreen;
  onScreenChange: (screen: GuestScreen) => void;
  methodId: MethodId | null;
  onMethodChange: (id: MethodId) => void;
  moment: Moment;
  memorialDay: boolean;
  /** Önizlemede seçili cihaz; verilmezse tarayıcıdan anlaşılır */
  platform?: GuestPlatform;
}

export interface CodeChallenge {
  channel: 'sms' | 'whatsapp' | 'email';
  target: string;
  /** Yalnızca önizlemede dolu gelir */
  demoCode?: string;
}

const DEMO_PHONE = '5321234542';

/** Misafir oturumunun durumu ve hareketleri. Ekranlar yalnızca bunu okur, ağ geçidini hiç görmez. */
export function useGuestFlow({ site, config, screen, onScreenChange, methodId, onMethodChange, moment, memorialDay, platform = detectPlatform() }: GuestFlowInput) {
  const gateway = useMemo(() => createDemoGateway(site.code), [site.code]);
  const [chosenLang, setLang] = useState<LangCode | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [formError, setFormError] = useState<FieldError | null>(null);
  const [consents, setConsents] = useState<Record<string, boolean>>({});
  const [intent, setIntent] = useState<FlowIntent>('login');
  const [busy, setBusy] = useState(false);
  const [passwordReset, setPasswordReset] = useState(false);
  const [challenge, setChallenge] = useState<CodeChallenge | null>(null);
  const [resendLeft, setResendLeft] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [reference, setReference] = useState('');

  const { languages, verification, membership } = config;
  const lang = chosenLang && languages.enabled.includes(chosenLang) ? chosenLang : detectLanguage(languages, navigator.languages);
  const text: Translator = useMemo(() => createTranslator(lang, languages, config.texts), [lang, languages, config.texts]);

  const context: FlowContext = { settings: config, moment, memorialDay };
  const methods = enabledMethods(config);
  const method: MethodConfig | undefined = methods.find((m) => m.id === methodId) ?? methods[0];
  const isMember = method ? methodDefinition(method.id).member : false;

  const clearErrors = () => {
    setErrors({});
    setFormError(null);
  };

  const goTo = useCallback((next: GuestScreen) => {
    clearErrors();
    onScreenChange(next);
  }, [onScreenChange]);

  const advance = () => {
    if (!method) return;
    const next = nextScreen(context, method, intent, screen);
    if (screen === 'reset') setPasswordReset(true);
    if (screen === 'connecting') setValues(({ password: _password, newPassword: _first, newPassword2: _second, ...rest }) => rest);
    goTo(next);
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  // Önizleme girişe dönünce veya yöntem değişince yarım kalan hatalar silinir
  useEffect(clearErrors, [method?.id, screen]);
  useEffect(() => {
    if (screen !== 'entry') setPasswordReset(false);
  }, [screen]);

  const setValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors(({ [key]: _removed, ...rest }) => rest);
  };

  const consentKeys = { combined: ['acceptBoth'], separate: ['clarification', 'acceptAgreement', 'acceptConsent'], notice: ['acceptAgreement'] }[config.consent.mode];

  /** Üyelikte kayıt formu, diğerlerinde giriş formu onay ister */
  const needsConsent = screen === 'register' || (screen === 'entry' && !isMember);

  const newPasswordErrors = (): Record<string, FieldError> => {
    const password = values.newPassword ?? '';
    if (!passwordRules(password, membership).every((rule) => rule.ok)) return { newPassword: { key: 'weak_password' } };
    return password === values.newPassword2 ? {} : { newPassword2: { key: 'password_mismatch' } };
  };

  const fieldsOnScreen = () => {
    if (!method) return [];
    if (screen === 'register') return method.fields;
    if (screen === 'complete') return completableFields(method);
    if (screen === 'forgot') return [method.fields.find((f) => f.type === recoveryType) ?? createField(recoveryType)];
    return entryFields(method);
  };

  const recoveryType = membership.forgotChannel === 'email' ? 'email' : 'phone';

  const submit = async () => {
    if (!method || busy) return;
    const found = {
      ...(screen === 'reset' ? {} : validateFields(fieldsOnScreen(), values, method)),
      ...(screen === 'register' || screen === 'reset' ? newPasswordErrors() : {}),
    };
    setErrors(found);
    if (Object.keys(found).length) return setFormError(null);
    if (needsConsent && !consentKeys.every((key) => consents[key])) return setFormError({ key: 'consent_required' });
    if (screen === 'reset' || screen === 'complete') return advance();

    const nextIntent: FlowIntent = screen === 'register' ? 'register' : screen === 'forgot' ? 'reset' : 'login';
    setBusy(true);
    const result = await gateway.submit({ method: method.id, intent: nextIntent, values });
    setBusy(false);
    if (!result.ok) return setFormError({ key: result.error ?? 'invalid_field' });
    setIntent(nextIntent);
    goTo(stepsAfterForm(context, method, nextIntent)[0]);
  };

  const quickConnect = () => {
    if (!method) return;
    setIntent('returning');
    goTo(stepsAfterForm(context, method, 'returning')[0]);
  };

  // ── Doğrulama kodu ──
  const phoneCountry = values['phone.country'] ?? 'TR';
  // Kod her zaman o an yazılı olan numaraya gider; yazarken yeniden kod gönderilmesin diye değerler ref'ten okunur
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const sendCode = useCallback(async (forceSms = false) => {
    if (!method) return;
    const byEmail = intent === 'reset' && membership.forgotChannel === 'email';
    const channel = forceSms ? 'sms' : byEmail ? 'email' : codeChannel(method, verification, phoneCountry);
    const target = channel === 'email' ? valuesRef.current.email || 'misafir@ornek.com' : valuesRef.current.phone || DEMO_PHONE;
    const result = await gateway.sendCode({ channel, whatsappMode: verification.whatsappMode, target, length: verification.codeLength });
    setChallenge({ channel, target, demoCode: result.demoCode });
    setResendLeft(verification.resendSeconds);
    setFormError(null);
  }, [gateway, method, verification, phoneCountry, intent, membership.forgotChannel]);

  useEffect(() => {
    if (screen !== 'verify') return;
    setAttempts(0);
    void sendCode();
  }, [screen, sendCode]);

  useEffect(() => {
    if (screen !== 'verify' || resendLeft <= 0) return;
    const timer = window.setTimeout(() => setResendLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [screen, resendLeft]);

  const locked = attempts >= verification.maxAttempts;
  const verifyCode = async (code: string) => {
    if (busy || locked) return;
    setBusy(true);
    const result = await gateway.verifyCode(code);
    setBusy(false);
    if (result.ok) return advance();
    const failed = attempts + 1;
    setAttempts(failed);
    setFormError(failed >= verification.maxAttempts ? { key: 'too_many', params: { m: verification.lockMinutes } } : { key: result.error ?? 'invalid_otp' });
  };

  // ── Sosyal hesap: geçici internet, sonra tarayıcı ──
  const [chosenProvider, chooseProvider] = useState('');
  const [socialCode, setSocialCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const providers = method?.id === 'social' ? (method.settings.providers as string[]) : [];
  const provider = providers.includes(chosenProvider) ? chosenProvider : providers[0] ?? 'google';
  const shortLink = String(method?.settings.shortLink ?? '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const graceMinutes = Number(method?.settings.graceMinutes ?? 5);
  useEffect(() => {
    if (screen !== 'social-open') return;
    let active = true;
    setSocialCode('');
    void gateway.startSocial(provider).then((result) => {
      if (!active) return;
      setSocialCode(result.code ?? '');
      setSecondsLeft(graceMinutes * 60);
    });
    return () => {
      active = false;
    };
  }, [screen, gateway, provider, graceMinutes]);

  const counting = (screen === 'social-open' || screen === 'social-account') && secondsLeft > 0;
  useEffect(() => {
    if (!counting) return;
    // Pencere arka plandayken sayaç yavaşlar; kalan süre bu yüzden saatten hesaplanır
    const endsAt = Date.now() + secondsLeft * 1000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (!left) goTo('social-expired');
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bitiş anı yalnızca sayaç başlarken veya kod yenilenince hesaplanır
  }, [counting, socialCode, goTo]);

  const confirmSocial = async () => {
    if (busy) return;
    setBusy(true);
    const result = await gateway.confirmSocial(socialCode);
    setBusy(false);
    if (result.ok) advance();
  };

  const useOtherMethod = () => {
    const other = methods.find((m) => m.id !== method?.id);
    if (other) onMethodChange(other.id);
    goTo('entry');
  };

  // ── Kendiliğinden ilerleyen ekranlar ──
  const quickConnectRef = useRef(quickConnect);
  quickConnectRef.current = quickConnect;
  const silent = membership.returning === 'silent';
  useEffect(() => {
    if (screen !== 'welcome-back' || !silent) return;
    const timer = window.setTimeout(() => quickConnectRef.current(), 1200);
    return () => window.clearTimeout(timer);
  }, [screen, silent]);

  useEffect(() => {
    if (screen !== 'connecting') return;
    let active = true;
    void gateway.connect().then((result) => {
      if (!active) return;
      setReference(result.reference ?? '');
      advanceRef.current();
    });
    return () => {
      active = false;
    };
  }, [screen, gateway]);

  const approval = method?.approval ?? 'none';
  useEffect(() => {
    if (screen !== 'approval') return;
    const controller = new AbortController();
    gateway.waitApproval(approval, controller.signal).then(
      (result) => (result.ok ? advanceRef.current() : setFormError({ key: 'approvalRejected' })),
      () => undefined // Ekrandan çıkıldı
    );
    return () => controller.abort();
  }, [screen, gateway, approval]);

  return {
    site, config, screen, text, lang, setLang, moment, memorialDay,
    /** Seçili yöntemin hız profili */
    profile: config.access.profiles.find((p) => p.id === method?.profileId) ?? config.access.profiles[0],
    methods, method, isMember, chooseMethod: onMethodChange,
    values, setValue, setValues, errors, formError, busy,
    fields: fieldsOnScreen(), consentKeys, consents, setConsent: (key: string, value: boolean) => setConsents((prev) => ({ ...prev, [key]: value })), needsConsent,
    submit, goTo, advance, quickConnect, passwordReset,
    platform, chooseProvider, confirmSocial, useOtherMethod,
    social: { provider, minutes: graceMinutes, secondsLeft, address: socialCode && `${shortLink || 'giris.wifi'}/${socialCode}` },
    challenge, resendLeft, locked, sendCode, verifyCode,
    reference,
    survey: (at: 'entry' | 'connect' | 'success') => activeSurvey(config.surveys, at, moment.date),
    saveSurvey: gateway.saveSurvey,
    campaigns: (placement: 'popup' | 'banner' | 'fullscreen' | 'success') => activeCampaigns(config.campaigns, placement, moment, memorialDay),
  };
}

export type GuestFlow = ReturnType<typeof useGuestFlow>;
