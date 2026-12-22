import { createCaptiveSettings, DEFAULT_PROFILE, SCHEMA_VERSION } from './defaults';
import { celebrationFromOld } from './celebrations';
import { createField, FIELD_CATALOG } from './fields';
import { createMethod, defaultSettings, isKnownMethod, methodDefinition, syncCoreFields } from './methods';
import { createBlock, SUCCESS_BLOCKS } from './success';
import type { CaptiveSettings, FieldConfig, Localized, MethodConfig } from './types';

/** Sürüm 2'de tek akışlık ayarlar `auth` ve `modern` içindeydi. */
export interface LegacySettings {
  layoutMode?: string;
  modern?: { flow?: string; askGender?: boolean; birthMode?: string; separateConsents?: boolean };
  auth?: Partial<Record<string, string | number | boolean>>;
}

/** Kullanıcının dokunmadığı eski hazır metinler taşınmaz, yeni hazır metinler kullanılır. */
const OLD_STOCK_TEXTS = new Set([
  'Kullanıcı Adı', 'ad.soyad veya misafir kodu', 'Şifre', '••••••••', 'Devam Et ve SMS Kodu Gönder', 'SMS Doğrulama', 'Doğrula ve Bağlan',
  'Kampanya ve duyurular için İYS kapsamında ticari ileti almayı kabul ediyorum.', 'Bağlantı Kuruldu', 'İnternete Geç',
  'Kimliğiniz doğrulandı. İzole misafir ağı üzerinden güvenli erişim aktif.',
]);

export function settingsFromLegacy({ layoutMode, modern = {}, auth = {} }: LegacySettings): CaptiveSettings {
  const settings = createCaptiveSettings();
  const tr = (key: string): Localized => {
    const value = auth[key];
    return typeof value === 'string' && value.trim() && !OLD_STOCK_TEXTS.has(value.trim()) ? { tr: value } : {};
  };

  if (layoutMode === 'modern-card') {
    const method = createMethod(modern.flow === 'uyeliksiz-sms' ? 'guest-sms' : 'member-sms');
    const extra: FieldConfig[] = [
      ...(modern.askGender ? [createField('gender')] : []),
      ...(modern.birthMode && modern.birthMode !== 'none' ? [createField('birth', { options: { birthFormat: modern.birthMode === 'date' ? 'full' : 'year', birthInput: 'selects', minAge: 0 } })] : []),
    ];
    settings.methods = [{ ...method, fields: [...method.fields, ...extra] }];
  } else {
    settings.methods = [syncCoreFields(createMethod('username', {
      verify: true,
      fields: [
        createField('username', { label: tr('usernameLabel'), placeholder: tr('usernamePlaceholder') }),
        createField('password', { label: tr('passwordLabel') }),
      ],
    }))];
  }

  settings.consent.mode = modern.separateConsents ? 'separate' : 'combined';
  settings.consent.marketing.enabled = Boolean(auth.enableMarketingConsent);
  settings.consent.marketing.text = tr('marketingConsentText');
  if (typeof auth.kvkkFullText === 'string' && auth.kvkkFullText.trim()) settings.consent.documents.privacy.tr = auth.kvkkFullText;
  if (typeof auth.otpExpirySeconds === 'number') settings.verification.expirySeconds = auth.otpExpirySeconds;
  settings.access.profiles = [{
    ...DEFAULT_PROFILE,
    downMbps: Number(auth.bandwidthLimitMbps ?? DEFAULT_PROFILE.downMbps),
    sessionMinutes: Number(auth.sessionDurationMinutes ?? DEFAULT_PROFILE.sessionMinutes),
  }];
  if (typeof auth.redirectUrl === 'string' && auth.redirectUrl) settings.success.redirectUrl = auth.redirectUrl;
  settings.success.blocks = settings.success.blocks.map((block) => {
    if (block.type === 'hero') return { ...block, title: tr('successHeading'), text: tr('successMessage') };
    return block.type === 'button' ? { ...block, title: tr('successCtaLabel') } : block;
  });

  const texts: Array<[string, Localized]> = [['continue', tr('submitLabel')], ['sendOtp', tr('submitLabel')], ['otpTitle', tr('otpHeading')], ['verify', tr('otpVerifyLabel')]];
  settings.texts = Object.fromEntries(texts.filter(([, value]) => value.tr));
  return settings;
}

/** Sonradan eklenen ayarları tamamlar, kaldırılmış yöntem ve alanları ayıklar. */
export function completeSettings(saved: Partial<CaptiveSettings>): CaptiveSettings {
  const base = createCaptiveSettings();
  const methods = (saved.methods ?? base.methods).filter((m) => isKnownMethod(m.id)).map((method): MethodConfig => {
    const fresh = createMethod(method.id);
    return syncCoreFields({
      ...fresh,
      ...method,
      settings: { ...defaultSettings(methodDefinition(method.id)), ...method.settings },
      fields: method.fields.filter((f) => FIELD_CATALOG.some((d) => d.type === f.type)).map((f) => ({ ...createField(f.type), ...f })),
    });
  });
  const { confetti, ...success } = (saved.success ?? {}) as Partial<CaptiveSettings['success']> & { confetti?: boolean };
  return {
    schemaVersion: SCHEMA_VERSION,
    methods,
    form: { ...base.form, ...saved.form },
    verification: { ...base.verification, ...saved.verification },
    membership: { ...base.membership, ...saved.membership },
    consent: {
      ...base.consent, ...saved.consent,
      documents: { ...base.consent.documents, ...saved.consent?.documents },
      marketing: { ...base.consent.marketing, ...saved.consent?.marketing },
    },
    languages: { ...base.languages, ...saved.languages },
    access: {
      ...base.access, ...saved.access,
      profiles: (saved.access?.profiles ?? base.access.profiles).map((p) => ({ ...DEFAULT_PROFILE, ...p })),
      pages: { ...base.access.pages, ...saved.access?.pages },
    },
    surveys: (saved.surveys ?? []).map((s) => ({ ...s, siteIds: s.siteIds ?? null })),
    campaigns: (saved.campaigns ?? []).map((c) => ({ ...c, siteIds: c.siteIds ?? null })),
    success: {
      ...base.success, ...success,
      celebration: { ...celebrationFromOld(confetti), ...success.celebration },
      blocks: (saved.success?.blocks ?? base.success.blocks).filter((b) => SUCCESS_BLOCKS.some((d) => d.type === b.type)).map((b) => {
        const fresh = createBlock(b.type);
        return { ...fresh, ...b, options: { ...fresh.options, ...b.options } };
      }),
    },
    texts: saved.texts ?? {},
  };
}
