import type { ApprovalMode, FieldType, MethodConfig, MethodId, SettingValue } from '../types';

interface SettingBase {
  key: string;
  label: string;
  hint?: string;
  /** Ayarın görünmesi için gereken koşul */
  showIf?: (settings: Record<string, SettingValue>) => boolean;
}

export type SettingDefinition = SettingBase & (
  | { kind: 'text'; value: string; placeholder?: string; mono?: boolean }
  | { kind: 'number'; value: number; min: number; max: number; unit?: string }
  | { kind: 'switch'; value: boolean }
  | { kind: 'choice'; value: string; choices: Array<{ value: string; label: string; hint?: string }> }
  | { kind: 'many'; value: string[]; choices: Array<{ value: string; label: string }> }
  | { kind: 'list'; value: string[]; placeholder: string }
  /** Parola ve anahtarlar tarayıcıda tutulmaz; stüdyo yalnızca nereye girileceğini anlatır */
  | { kind: 'secret' }
);

export type MethodGroup = 'Telefon' | 'Kimlik' | 'Kurumsal' | 'Konaklama ve seyahat' | 'Onaylı ziyaretçi' | 'Hızlı';

/**
 * Yeni bir giriş yöntemi eklemek için tek yapılması gereken bu tanımı yazmaktır:
 * stüdyo ayarları, form, akış ve kurulum denetimi buradan türer.
 */
export interface MethodDefinition {
  id: MethodId;
  label: string;
  hint: string;
  group: MethodGroup;
  icon: string; // Görünüm katmanındaki ikon adı
  /** true: kayıt + şifreli giriş · false: tek formla giriş */
  member: boolean;
  /** Üyelikli yöntemde giriş formunun alanları */
  loginFields: FieldType[];
  /** Kaldırılamayan alanlar (yöntem onlarsız çalışmaz) */
  coreFields: FieldType[];
  defaultFields: FieldType[];
  verify: { default: boolean; canChange: boolean; via: 'phone' | 'email' };
  approval: ApprovalMode;
  /** 5651 için kişiyi tek başına belirleyen bilgi toplanıyor mu */
  identifies: boolean;
  settings: SettingDefinition[];
  /** KcLogger otantikasyon değerleri (taşıma ve arka uç eşlemesi için) */
  legacy: string[];
  isNew?: boolean;
  /** Ayarlara göre değişen zorunlu alanlar (ör. otelde "oda no + doğum tarihi") */
  extraCore?: (method: MethodConfig) => FieldType[];
}
