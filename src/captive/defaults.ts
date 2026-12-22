import { DEFAULT_CELEBRATION } from './celebrations';
import { createMethod } from './methods';
import { createBlock } from './success';
import type { AccessConfig, CaptiveSettings, ConsentConfig, FormStyle, LanguageConfig, MembershipConfig, NetworkProfile, VerificationConfig } from './types';

export const SCHEMA_VERSION = 3;

export const DEFAULT_PROFILE: NetworkProfile = {
  id: 'default', name: 'Standart', downMbps: 100, upMbps: 20, sessionMinutes: 240, idleMinutes: 30, quotaMb: 0, quotaPeriod: 'day', quotaAction: 'slow',
  slowMbps: 1, burst: false, burstMbps: 200, burstSeconds: 10, devices: 5, deviceLimitAction: 'reject',
};

export const DEFAULT_VERIFICATION: VerificationConfig = {
  whatsappScope: 'none', whatsappMode: 'reply', whatsappFallbackSms: true, codeLength: 6, expirySeconds: 120, resendSeconds: 60, maxAttempts: 5, lockMinutes: 15,
  smsSender: '', smsTemplate: { tr: '{brand} Wi-Fi kodunuz: {code}', en: 'Your {brand} Wi-Fi code: {code}' },
};

export const DEFAULT_MEMBERSHIP: MembershipConfig = {
  allowRegister: true, passwordMinLength: 6, passwordLetter: true, passwordDigit: true, passwordSpecial: true, allowForgot: true, forgotChannel: 'phone',
  completeMissing: false, returning: 'ask', rememberDays: 30,
};

const PRIVACY_TR =
  '5651 sayılı Kanun gereğince, misafir ağımıza bağlanan kullanıcıların IP ve MAC adresi, bağlantı başlangıç ve bitiş zamanı ile kimlik doğrulama bilgileri zaman damgasıyla saklanır.\n\nKişisel verileriniz 6698 sayılı KVKK kapsamında yalnızca yasal yükümlülüklerin yerine getirilmesi ve ağ güvenliğinin sağlanması amacıyla işlenir. Ticari ileti izni isteğe bağlıdır ve internet erişimi için ön koşul değildir.';

export const DEFAULT_CONSENT: ConsentConfig = {
  mode: 'combined',
  documents: {
    privacy: { tr: PRIVACY_TR, en: 'As required by Turkish Law No. 5651, we store the IP and MAC address, the start and end time of the connection and the identity details of guests, with a time stamp.\n\nYour personal data is processed only to meet legal obligations and to keep the network secure. Permission for marketing messages is optional and is not required for internet access.' },
    agreement: {
      tr: 'Bu ağ misafirlerimizin kullanımı için ücretsiz sunulur. Yasalara aykırı içerik paylaşmak, başkalarının cihazlarına izinsiz erişmek ve ağı kötüye kullanmak yasaktır. Kurallara uymayan cihazların erişimi kapatılabilir.',
      en: 'This network is provided free of charge for our guests. Sharing illegal content, accessing other devices without permission and misusing the network are prohibited. Devices that break these rules may be blocked.',
    },
    consent: {
      tr: 'Formda paylaştığım kişisel verilerimin, aydınlatma metninde belirtilen amaçlarla işlenmesine açık rıza veriyorum. Rızamı dilediğim zaman geri alabileceğimi biliyorum.',
      en: 'I give my explicit consent to the processing of the personal data I shared in this form for the purposes described in the privacy notice. I know that I can withdraw my consent at any time.',
    },
  },
  documentVersion: '1.0',
  requireReading: false,
  marketing: { enabled: false, channels: ['sms', 'email'], text: {} },
};

export const DEFAULT_LANGUAGES: LanguageConfig = { enabled: ['tr', 'en', 'de', 'es', 'ru', 'ar'], fallback: 'tr', detectBrowser: false };

export const DEFAULT_FORM_STYLE: FormStyle = {
  methodPicker: 'tabs', otpStyle: 'boxes', labels: 'top', density: 'comfortable', buttonShape: 'theme', cardPosition: 'center',
};

const emptyPage = () => ({ title: {}, text: {} });

export const DEFAULT_ACCESS: AccessConfig = {
  profiles: [DEFAULT_PROFILE], scheduleEnabled: false,
  windows: [{ id: 'gunduz', days: [1, 2, 3, 4, 5], from: '08:00', to: '22:00' }],
  closedOnDates: [], maintenance: false, licenceLimit: 0, overagePercent: 10, vipPhones: [], trustedMacs: [], blocked: [],
  pages: { closed: emptyPage(), full: emptyPage(), blocked: emptyPage(), unknown: emptyPage(), maintenance: emptyPage() },
};

/** Her çağrıda yeni nesneler üretir: lokasyonlar aynı ayarı paylaşmaz. */
export function createCaptiveSettings(patch: Partial<CaptiveSettings> = {}): CaptiveSettings {
  return {
    schemaVersion: SCHEMA_VERSION,
    methods: [createMethod('guest-sms')],
    form: { ...DEFAULT_FORM_STYLE },
    verification: structuredClone(DEFAULT_VERIFICATION),
    membership: { ...DEFAULT_MEMBERSHIP },
    consent: structuredClone(DEFAULT_CONSENT),
    languages: structuredClone(DEFAULT_LANGUAGES),
    access: structuredClone(DEFAULT_ACCESS),
    surveys: [],
    campaigns: [],
    success: {
      icon: 'check', redirectMode: 'button', redirectUrl: 'https://www.google.com', redirectSeconds: 5, keepOriginalUrl: false, iconMotion: 'pop', celebration: { ...DEFAULT_CELEBRATION },
      blocks: [createBlock('hero', { id: 'hero' }), createBlock('session', { id: 'session' }), createBlock('button', { id: 'button' })],
    },
    texts: {},
    ...patch,
  };
}
