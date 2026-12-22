/**
 * Captive portalın tüm ayar modeli.
 * Bu klasörde React ve görünüm kodu yoktur: stüdyo bu modeli düzenler, misafir ekranı aynı modeli çalıştırır.
 */

export type LangCode =
  | 'tr' | 'en' | 'de' | 'es' | 'ru' | 'ar' | 'fr' | 'zh' | 'pt' | 'it' | 'ja' | 'ko' | 'hi' | 'id' | 'fa' | 'sw';

/** Dil başına metin. Boş dil, sırasıyla varsayılan dile, İngilizceye ve hazır metne düşer. */
export type Localized = Partial<Record<LangCode, string>>;

export interface TimeWindow {
  id: string;
  days: number[]; // 1 = Pazartesi … 7 = Pazar
  from: string; // SS:DD
  to: string;
}

/* ───────────── Form alanları ───────────── */

export type FieldType =
  | 'firstName' | 'lastName' | 'fullName' | 'phone' | 'email' | 'tckn' | 'passport' | 'identity' | 'nationality'
  | 'gender' | 'birth' | 'username' | 'password' | 'code' | 'room' | 'pnr' | 'memberNo'
  | 'company' | 'department' | 'occupation' | 'visitReason' | 'host' | 'sponsorEmail' | 'reference'
  | 'voucher' | 'secretKey' | 'plate' | 'city' | 'loyaltyNo' | 'custom';

/** year: 1990 · full: 15.04.1990 · monthYear: 04.1990 · dayMonth: 15.04 · age: 35 · ageRange: 25-34 */
export type BirthFormat = 'year' | 'full' | 'monthYear' | 'dayMonth' | 'age' | 'ageRange';
export type BirthInput = 'selects' | 'typed' | 'picker';
export type CustomKind = 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'multi' | 'checkbox' | 'date';

export interface FieldOptions {
  birthFormat?: BirthFormat;
  birthInput?: BirthInput;
  minAge?: number; // 0 = sınır yok
  ageRanges?: string[];
  genderChoices?: Array<'female' | 'male' | 'other' | 'unspecified'>;
  genderStyle?: 'select' | 'buttons';
  phoneCountries?: 'tr' | 'all';
  allowedDomains?: string[]; // Boşsa her adres
  rejectFakeNames?: boolean;
  customKind?: CustomKind;
  choices?: Localized[];
  minLength?: number;
  maxLength?: number;
}

export interface FieldConfig {
  id: string;
  type: FieldType;
  required: boolean;
  width: 'full' | 'half';
  label: Localized;
  placeholder: Localized;
  help: Localized;
  options: FieldOptions;
}

/* ───────────── Giriş yöntemleri ───────────── */

export type MethodId =
  | 'member-sms' | 'guest-sms' | 'member-tckn' | 'guest-tckn' | 'passport'
  | 'username' | 'ldap' | 'member-no' | 'access-code'
  | 'hotel-room' | 'pnr' | 'sponsor' | 'reference'
  | 'email' | 'social' | 'one-click';

export type ApprovalMode = 'none' | 'admin' | 'sponsor';
export type SettingValue = string | number | boolean | string[];

export interface MethodConfig {
  id: MethodId;
  enabled: boolean;
  label: Localized; // Sekmede görünen ad; boşsa hazır ad
  description: Localized;
  /** Üyelikli yöntemlerde kayıt formu, diğerlerinde giriş formu */
  fields: FieldConfig[];
  verify: boolean; // Kod ile doğrulama
  approval: ApprovalMode;
  profileId: string; // Boşsa varsayılan hız profili
  settings: Record<string, SettingValue>; // Yöntemin kendi ayarları (bkz. MethodDefinition.settings)
}

/* ───────────── Doğrulama ve üyelik ───────────── */

export type WhatsappScope = 'none' | 'foreign' | 'everyone';
export type WhatsappMode = 'reply' | 'button' | 'code';

export interface VerificationConfig {
  whatsappScope: WhatsappScope;
  whatsappMode: WhatsappMode;
  whatsappFallbackSms: boolean;
  codeLength: number;
  expirySeconds: number;
  resendSeconds: number;
  maxAttempts: number;
  lockMinutes: number;
  smsSender: string;
  smsTemplate: Localized; // {code} ve {brand} yerine konur
}

export type ReturningMode = 'ask' | 'one-tap' | 'silent';

export interface MembershipConfig {
  allowRegister: boolean;
  passwordMinLength: number;
  passwordLetter: boolean;
  passwordDigit: boolean;
  passwordSpecial: boolean;
  allowForgot: boolean;
  forgotChannel: 'phone' | 'email';
  completeMissing: boolean; // Eski üyede eksik zorunlu alan varsa girişte tamamlatır
  returning: ReturningMode;
  rememberDays: number;
}

/* ───────────── Sözleşme, izin ve dil ───────────── */

export type ConsentMode = 'combined' | 'separate' | 'notice';
export type LegalDocument = 'privacy' | 'agreement' | 'consent';

export interface ConsentConfig {
  mode: ConsentMode;
  documents: Record<LegalDocument, Localized>;
  documentVersion: string;
  requireReading: boolean; // Metin sonuna kadar kaydırılmadan onaylanamaz
  marketing: {
    enabled: boolean;
    channels: Array<'sms' | 'email' | 'call'>;
    text: Localized;
  };
}

export interface LanguageConfig {
  enabled: LangCode[];
  fallback: LangCode;
  detectBrowser: boolean;
}

/* ───────────── Ağ ve erişim ───────────── */

export interface NetworkProfile {
  id: string;
  name: string;
  downMbps: number; // 0 = sınırsız
  upMbps: number;
  sessionMinutes: number; // 0 = sınırsız
  idleMinutes: number;
  quotaMb: number; // 0 = kotasız
  quotaPeriod: 'session' | 'day' | 'week' | 'month';
  quotaAction: 'stop' | 'slow';
  slowMbps: number;
  burst: boolean;
  burstMbps: number;
  burstSeconds: number;
  devices: number;
  deviceLimitAction: 'reject' | 'replace';
}

export type SpecialPageId = 'closed' | 'full' | 'blocked' | 'unknown' | 'maintenance';

export interface AccessConfig {
  profiles: NetworkProfile[]; // İlki varsayılandır
  scheduleEnabled: boolean;
  windows: TimeWindow[];
  closedOnDates: string[];
  maintenance: boolean;
  licenceLimit: number; // 0 = sınırsız
  overagePercent: number;
  vipPhones: string[];
  trustedMacs: string[];
  blocked: string[];
  pages: Record<SpecialPageId, { title: Localized; text: Localized }>;
}

/* ───────────── Anketler ───────────── */

export type SurveyKind = 'survey' | 'satisfaction' | 'quiz';
/** entry: giriş formundan önce · connect: internet açılmadan önce · success: başarı ekranında */
export type SurveyMoment = 'entry' | 'connect' | 'success';
export type QuestionType = 'single' | 'multi' | 'stars' | 'emoji' | 'nps' | 'yesno' | 'text' | 'long';

export interface SurveyChoice {
  id: string;
  text: Localized;
  correct?: boolean; // Yalnızca yarışmada
}

export interface SurveyQuestion {
  id: string;
  type: QuestionType;
  text: Localized;
  required: boolean;
  choices: SurveyChoice[];
  /** Önceki sorunun puanı bu değerin altındaysa sorulur; 0 = her zaman */
  onlyIfBelow: number;
}

export interface Survey {
  id: string;
  name: string;
  /** null: captive'i kullanan bütün lokasyonlar */
  siteIds: string[] | null;
  kind: SurveyKind;
  enabled: boolean;
  moment: SurveyMoment;
  required: boolean;
  layout: 'list' | 'steps';
  title: Localized;
  intro: Localized;
  thanks: Localized;
  startDate: string; // Boş = hemen
  endDate: string; // Boş = süresiz
  repeatDays: number; // 0 = her girişte, -1 = bir kez
  randomCount: number; // 0 = tüm sorular
  reportEmail: string;
  alertBelow: number; // Düşük puanda e-posta; 0 = kapalı
  questions: SurveyQuestion[];
}

/* ───────────── Kampanyalar ───────────── */

export type CampaignMedia = 'image' | 'video' | 'text';
/** popup: giriş öncesi pencere · banner: formun altında · fullscreen: bağlanmadan önce tam ekran · success: başarı ekranında */
export type CampaignPlacement = 'popup' | 'banner' | 'fullscreen' | 'success';

export interface Campaign {
  id: string;
  name: string;
  /** null: captive'i kullanan bütün lokasyonlar */
  siteIds: string[] | null;
  enabled: boolean;
  placement: CampaignPlacement;
  media: CampaignMedia;
  mediaUrl: string;
  title: Localized;
  text: Localized;
  buttonLabel: Localized;
  link: string;
  couponCode: string;
  skipAfterSeconds: number;
  startDate: string;
  endDate: string;
  days: number[];
  from: string;
  to: string;
  repeat: 'always' | 'daily' | 'once';
  priority: number;
  hideOnMemorial: boolean;
}

/* ───────────── Başarı ekranı ───────────── */

export type SuccessBlockType =
  | 'hero' | 'button' | 'session' | 'text' | 'image' | 'letter' | 'links' | 'social'
  | 'coupon' | 'location' | 'campaign' | 'survey' | 'apps';

export interface LinkItem {
  id: string;
  label: Localized;
  url: string;
}

export interface SuccessBlock {
  id: string;
  type: SuccessBlockType;
  enabled: boolean;
  title: Localized;
  text: Localized;
  imageUrl: string;
  url: string;
  /** Bloğa özel küçük ayarlar; anahtarlar SUCCESS_BLOCKS içinde tanımlıdır */
  options: Record<string, SettingValue>;
  links: LinkItem[];
}

export type CelebrationEffect = 'none' | 'burst' | 'rain' | 'streamers' | 'fireworks' | 'balloons' | 'lanterns' | 'stars' | 'hearts' | 'petals' | 'snow';

export interface CelebrationConfig {
  effect: CelebrationEffect;
  palette: 'mixed' | 'brand'; // brand: ana rengin tonları
  amount: 'light' | 'normal' | 'heavy';
  loop: boolean; // Misafir sayfada kaldıkça sürer
}

export interface SuccessConfig {
  icon: 'check' | 'wifi' | 'heart' | 'party' | 'logo' | 'none';
  redirectMode: 'button' | 'auto' | 'none';
  redirectUrl: string;
  redirectSeconds: number;
  keepOriginalUrl: boolean;
  iconMotion: 'pop' | 'draw' | 'pulse' | 'none';
  celebration: CelebrationConfig;
  blocks: SuccessBlock[];
}

/* ───────────── Form görünümü ───────────── */

export interface FormStyle {
  methodPicker: 'tabs' | 'list' | 'dropdown';
  otpStyle: 'boxes' | 'single';
  labels: 'top' | 'inside';
  density: 'comfortable' | 'compact';
  buttonShape: 'theme' | 'pill' | 'square';
  cardPosition: 'left' | 'center' | 'right';
}

export interface CaptiveSettings {
  schemaVersion: number;
  methods: MethodConfig[]; // Sıra, sekme sırasıdır
  form: FormStyle;
  verification: VerificationConfig;
  membership: MembershipConfig;
  consent: ConsentConfig;
  languages: LanguageConfig;
  access: AccessConfig;
  surveys: Survey[];
  campaigns: Campaign[];
  success: SuccessConfig;
  texts: Record<string, Localized>; // Hazır misafir metinlerinin yerine geçenler
}

/* ───────────── Misafir akışı ───────────── */

export type GuestScreen =
  | 'survey-entry' | 'welcome-back' | 'entry' | 'register' | 'forgot' | 'reset'
  | 'verify' | 'approval' | 'social-open' | 'social-account' | 'social-expired' | 'complete' | 'survey-connect' | 'ad' | 'connecting' | 'success'
  | `page-${SpecialPageId}`;

export type FormValues = Record<string, string>;
