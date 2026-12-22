import { createField, fieldDefinition } from './fields';
import { isCoreField, methodDefinition } from './methods';
import { activeCampaigns, activeSurvey, isOpen } from './schedule';
import type { Moment } from './schedule';
import type { CaptiveSettings, FieldConfig, GuestScreen, MethodConfig, SpecialPageId, VerificationConfig } from './types';

export interface FlowContext {
  settings: CaptiveSettings;
  moment: Moment;
  memorialDay: boolean;
}

/** Misafirin o an ne yaptığı; hangi adımlardan geçeceğini belirler. */
export type FlowIntent = 'login' | 'register' | 'reset' | 'returning';

export const enabledMethods = (settings: CaptiveSettings): MethodConfig[] => settings.methods.filter((m) => m.enabled);

/** Üyelikli yöntemde giriş ekranının alanları; diğerlerinde formun tamamı. */
export function entryFields(method: MethodConfig): FieldConfig[] {
  const { member, loginFields } = methodDefinition(method.id);
  return member ? loginFields.map((type) => method.fields.find((field) => field.type === type) ?? createField(type)) : method.fields;
}

/** Eski üyenin sonradan zorunlu olmuş, boş kalmış alanları. Hangilerinin boş olduğunu arka uç söyler; önizleme hepsini sorar. */
export const completableFields = (method: MethodConfig): FieldConfig[] =>
  method.fields.filter((field) => field.required && !isCoreField(method, field) && fieldDefinition(field.type).personal);

/** Kod hangi yoldan gider: e-posta yönteminde e-posta, diğerlerinde ülkeye göre SMS veya WhatsApp. */
export function codeChannel(method: MethodConfig, verification: VerificationConfig, country: string): 'sms' | 'whatsapp' | 'email' {
  if (methodDefinition(method.id).verify.via === 'email') return 'email';
  const { whatsappScope } = verification;
  return whatsappScope === 'everyone' || (whatsappScope === 'foreign' && country !== 'TR') ? 'whatsapp' : 'sms';
}

/** Formdan önce gösterilen kapalı sayfa; yoksa null. */
export function blockingPage({ settings, moment }: FlowContext): GuestScreen | null {
  if (settings.access.maintenance) return 'page-maintenance';
  return isOpen(settings.access, moment) ? null : 'page-closed';
}

export function firstScreen(context: FlowContext): GuestScreen {
  return blockingPage(context) ?? (activeSurvey(context.settings.surveys, 'entry', context.moment.date) ? 'survey-entry' : 'entry');
}

/**
 * Form gönderildikten sonra geçilecek ekranlar, sırayla. Akışın tek karar noktası burasıdır:
 * yeni bir ara adım yalnızca bu listeye eklenir.
 */
export function stepsAfterForm(context: FlowContext, method: MethodConfig, intent: FlowIntent): GuestScreen[] {
  const { settings, moment, memorialDay } = context;
  const { member } = methodDefinition(method.id);
  // Üye şifresiyle girerken kod tekrar istenmez (KcLogger davranışı)
  const needsCode = method.verify && (intent === 'register' || intent === 'reset' || (intent === 'login' && !member));
  if (intent === 'reset') return ['verify', 'reset'];

  const needsApproval = method.approval !== 'none' && (intent === 'register' || (intent === 'login' && !member));
  return [
    ...(needsCode ? (['verify'] as const) : []),
    ...(needsApproval ? (['approval'] as const) : []),
    // Hesap sayfaları giriş penceresinde açılmaz: önce geçici internet, sonra gerçek tarayıcı
    ...(method.id === 'social' && intent === 'login' ? (['social-open', 'social-account'] as const) : []),
    ...(member && intent === 'login' && settings.membership.completeMissing && completableFields(method).length ? (['complete'] as const) : []),
    ...(activeSurvey(settings.surveys, 'connect', moment.date) ? (['survey-connect'] as const) : []),
    ...(activeCampaigns(settings.campaigns, 'fullscreen', moment, memorialDay).length ? (['ad'] as const) : []),
    'connecting',
    'success',
  ];
}

/** Bir ekran bitince geçilecek ekran. Stüdyo araya atladığında niyet, o ekranı içeren akıştan bulunur. */
export function nextScreen(context: FlowContext, method: MethodConfig, intent: FlowIntent, current: GuestScreen): GuestScreen {
  if (current === 'survey-entry') return 'entry';
  for (const candidate of [intent, 'register', 'login', 'reset'] as const) {
    const steps = stepsAfterForm(context, method, candidate);
    const index = steps.indexOf(current);
    if (index >= 0) return steps[index + 1] ?? 'entry';
  }
  return stepsAfterForm(context, method, intent)[0];
}

/** Sosyal girişte hesap sayfasından sonrası giriş penceresinde değil, telefonun tarayıcısında görünür. */
export const inBrowser = (method: MethodConfig | undefined, screen: GuestScreen): boolean =>
  method?.id === 'social' && ['social-account', 'survey-connect', 'ad', 'connecting', 'success'].includes(screen);

export interface ScreenInfo {
  id: GuestScreen;
  label: string;
  group: 'Akış' | 'Özel sayfalar';
}

const PAGE_LABELS: Record<SpecialPageId, string> = {
  closed: 'Saat dışı', full: 'Kapasite dolu', blocked: 'Engelli cihaz', unknown: 'Tanımsız lokasyon', maintenance: 'Bakım',
};

/** Önizlemede gezilebilecek ekranlar; sadece bu ayarlarla gerçekten ulaşılabilenler. */
export function listScreens(context: FlowContext, method: MethodConfig | undefined): ScreenInfo[] {
  const { settings, moment } = context;
  const { membership } = settings;
  const flow: Array<[GuestScreen, string]> = [];
  if (activeSurvey(settings.surveys, 'entry', moment.date)) flow.push(['survey-entry', 'Ön anket']);
  if (membership.returning !== 'ask') flow.push(['welcome-back', 'Tanınan cihaz']);
  flow.push(['entry', 'Giriş']);
  if (method) {
    const { member } = methodDefinition(method.id);
    if (member && membership.allowRegister) flow.push(['register', 'Kayıt']);
    if (member && membership.allowForgot) flow.push(['forgot', 'Şifremi unuttum'], ['reset', 'Yeni şifre']);
    if (method.verify || (member && membership.allowForgot)) flow.push(['verify', 'Doğrulama']);
    if (method.approval !== 'none') flow.push(['approval', 'Onay']);
    if (method.id === 'social') flow.push(['social-open', 'Tarayıcı'], ['social-account', 'Hesap']);
    if (member && membership.completeMissing && completableFields(method).length) flow.push(['complete', 'Eksik bilgi']);
  }
  if (activeSurvey(settings.surveys, 'connect', moment.date)) flow.push(['survey-connect', 'Anket']);
  if (activeCampaigns(settings.campaigns, 'fullscreen', moment, context.memorialDay).length) flow.push(['ad', 'Tam ekran kampanya']);
  flow.push(['success', 'Başarı']);
  return [
    ...flow.map(([id, label]) => ({ id, label, group: 'Akış' as const })),
    ...(method?.id === 'social' ? [{ id: 'social-expired' as const, label: 'Geçici süre doldu', group: 'Özel sayfalar' as const }] : []),
    ...(Object.keys(PAGE_LABELS) as SpecialPageId[]).map((id) => ({ id: `page-${id}` as const, label: PAGE_LABELS[id], group: 'Özel sayfalar' as const })),
  ];
}
