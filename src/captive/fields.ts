import { birthInfo } from './birth';
import { newId } from './localized';
import type { FieldConfig, FieldOptions, FieldType } from './types';

export type FieldGroup = 'Kişi' | 'İletişim' | 'Kimlik' | 'Kurum ve ziyaret' | 'Kod' | 'Diğer';

export interface FieldDefinition {
  type: FieldType;
  label: string; // Stüdyoda görünen ad
  hint: string;
  group: FieldGroup;
  textKey: string; // Misafirin gördüğü hazır etiket
  placeholderKey?: string;
  width: 'full' | 'half';
  required: boolean;
  options?: FieldOptions;
  /** Kişisel veri değilse false: kurulum denetimi aydınlatma uyarısını buna göre verir */
  personal: boolean;
  repeatable?: boolean;
  /** Yöntemin kendisi ekler, "Alan ekle" listesinde görünmez */
  system?: boolean;
}

const define = (
  type: FieldType, label: string, group: FieldGroup, textKey: string, hint: string, extra: Partial<FieldDefinition> = {}
): FieldDefinition => ({ type, label, group, textKey, hint, width: 'full', required: true, personal: true, ...extra });

export const FIELD_CATALOG: FieldDefinition[] = [
  define('firstName', 'Ad', 'Kişi', 'firstNameLabel', 'Ayrı ad alanı', { width: 'half', placeholderKey: 'firstNamePlaceholder', options: { rejectFakeNames: true } }),
  define('lastName', 'Soyad', 'Kişi', 'lastNameLabel', 'Ayrı soyad alanı', { width: 'half', placeholderKey: 'lastNamePlaceholder', options: { rejectFakeNames: true } }),
  define('fullName', 'Ad Soyad', 'Kişi', 'fullNameLabel', 'Tek kutuda', { options: { rejectFakeNames: true } }),
  define('gender', 'Cinsiyet', 'Kişi', 'genderLabel', 'Seçenekleri siz belirlersiniz', { width: 'half', options: { genderChoices: ['female', 'male'], genderStyle: 'select' } }),
  define('birth', 'Doğum bilgisi', 'Kişi', 'birthDateLabel', 'Yıl, tam tarih, gün-ay, yaş…', { options: { birthFormat: 'year', birthInput: 'selects', minAge: 0 } }),
  define('occupation', 'Meslek', 'Kişi', 'occupationLabel', '', { required: false }),
  define('city', 'Şehir', 'Kişi', 'cityLabel', '', { width: 'half', required: false }),
  define('nationality', 'Uyruk', 'Kişi', 'nationalityLabel', 'Ülke listesi', { width: 'half' }),
  define('phone', 'Cep telefonu', 'İletişim', 'phoneLabel', 'Türkiye veya tüm ülkeler', { options: { phoneCountries: 'all' } }),
  define('email', 'E-posta', 'İletişim', 'emailLabel', 'İzinli alan adı sınırı konabilir', { options: { allowedDomains: [] } }),
  define('tckn', 'T.C. kimlik no', 'Kimlik', 'tcknLabel', 'Numara kuralı denetlenir'),
  define('passport', 'Pasaport no', 'Kimlik', 'passportLabel', ''),
  define('identity', 'T.C. kimlik veya pasaport', 'Kimlik', 'tcknLabel', 'Misafir hangisini gireceğini seçer'),
  define('company', 'Firma', 'Kurum ve ziyaret', 'companyLabel', '', { width: 'half' }),
  define('department', 'Departman', 'Kurum ve ziyaret', 'departmentLabel', '', { width: 'half', required: false }),
  define('host', 'Ziyaret edilen kişi', 'Kurum ve ziyaret', 'hostLabel', ''),
  define('visitReason', 'Ziyaret nedeni', 'Kurum ve ziyaret', 'visitReasonLabel', '', { required: false }),
  define('plate', 'Araç plakası', 'Kurum ve ziyaret', 'plateLabel', '', { width: 'half', required: false }),
  define('sponsorEmail', 'Onaylayacak personel e-postası', 'Kurum ve ziyaret', 'sponsorEmailLabel', 'Sponsorlu girişte', { options: { allowedDomains: [] } }),
  define('reference', 'Referans', 'Kurum ve ziyaret', 'referenceLabel', 'Sizi kim yönlendirdi?', { required: false }),
  define('voucher', 'Kupon kodu', 'Kod', 'voucherLabel', 'Etkinlik veya kampanya kuponu', { required: false, personal: false }),
  define('secretKey', 'Gizli anahtar', 'Kod', 'secretKeyLabel', 'Kurumun ortak kayıt anahtarı', { personal: false }),
  define('loyaltyNo', 'Sadakat kart no', 'Kod', 'loyaltyLabel', '', { required: false }),
  define('custom', 'Özel alan', 'Diğer', 'customLabel', 'Metin, liste, çoklu seçim, onay kutusu…', { required: false, repeatable: true, options: { customKind: 'text' } }),
  define('username', 'Kullanıcı adı', 'Kod', 'usernameLabel', '', { system: true }),
  define('password', 'Şifre', 'Kod', 'passwordLabel', '', { system: true, personal: false }),
  define('code', 'Erişim kodu', 'Kod', 'codeLabel', '', { system: true, personal: false }),
  define('room', 'Oda no', 'Kod', 'roomLabel', '', { system: true }),
  define('pnr', 'PNR kodu', 'Kod', 'pnrLabel', '', { system: true }),
  define('memberNo', 'Sicil, öğrenci veya üye no', 'Kod', 'memberNoLabel', '', { system: true }),
];

const BY_TYPE = new Map(FIELD_CATALOG.map((field) => [field.type, field]));

export const fieldDefinition = (type: FieldType): FieldDefinition => BY_TYPE.get(type)!;

export function createField(type: FieldType, patch: Partial<FieldConfig> = {}): FieldConfig {
  const definition = fieldDefinition(type);
  return {
    // Aynı alan her yöntemde aynı kimliği taşır: misafir sekme değiştirince yazdıkları kaybolmaz
    id: definition.repeatable ? `${type}-${newId()}` : type,
    type,
    required: definition.required,
    width: definition.width,
    label: {},
    placeholder: {},
    help: {},
    options: structuredClone(definition.options ?? {}),
    ...patch,
  };
}

export const fieldTextKey = (field: FieldConfig): string =>
  field.type === 'birth' ? birthInfo(field.options.birthFormat).textKey : fieldDefinition(field.type).textKey;
