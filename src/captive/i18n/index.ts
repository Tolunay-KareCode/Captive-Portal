import { UYELIKLI_SMS_TEXTS, UYELIKSIZ_SMS_TEXTS } from '../../data/modernTexts';
import { pickText } from '../localized';
import type { LangCode, LanguageConfig, Localized } from '../types';
import { TABLE_LANGS, TEXT_TABLE } from './table';

export const LANGUAGES: Array<{ code: LangCode; name: string; label: string; full: boolean }> = [
  { code: 'tr', name: 'Türkçe', label: 'Türkçe', full: true }, { code: 'en', name: 'English', label: 'İngilizce', full: true },
  { code: 'de', name: 'Deutsch', label: 'Almanca', full: true }, { code: 'es', name: 'Español', label: 'İspanyolca', full: true },
  { code: 'ru', name: 'Русский', label: 'Rusça', full: true }, { code: 'ar', name: 'العربية', label: 'Arapça', full: true },
  { code: 'fr', name: 'Français', label: 'Fransızca', full: false }, { code: 'it', name: 'Italiano', label: 'İtalyanca', full: false },
  { code: 'pt', name: 'Português', label: 'Portekizce', full: false }, { code: 'zh', name: '中文', label: 'Çince', full: false },
  { code: 'ja', name: '日本語', label: 'Japonca', full: false }, { code: 'ko', name: '한국어', label: 'Korece', full: false },
  { code: 'fa', name: 'فارسی', label: 'Farsça', full: false }, { code: 'hi', name: 'हिन्दी', label: 'Hintçe', full: false },
  { code: 'id', name: 'Bahasa Indonesia', label: 'Endonezce', full: false }, { code: 'sw', name: 'Kiswahili', label: 'Svahili', full: false },
];

export const isRtl = (lang: LangCode) => lang === 'ar' || lang === 'fa';

const TABLE: Record<string, readonly string[]> = TEXT_TABLE;

function readyText(lang: LangCode, key: string): string | undefined {
  const column = (TABLE_LANGS as readonly string[]).indexOf(lang);
  return (column >= 0 ? TABLE[key]?.[column] : undefined) ?? UYELIKLI_SMS_TEXTS[lang]?.[key] ?? UYELIKSIZ_SMS_TEXTS[lang]?.[key];
}

/** Hazır metin: istenen dil, yoksa İngilizce, yoksa Türkçe. */
export const stockText = (lang: LangCode, key: string): string => readyText(lang, key) ?? readyText('en', key) ?? readyText('tr', key) ?? key;

/** Stüdyodaki "Hazır metinler" listesi */
export const ALL_TEXT_KEYS: string[] = [
  ...new Set([...Object.keys(UYELIKLI_SMS_TEXTS.tr), ...Object.keys(UYELIKSIZ_SMS_TEXTS.tr), ...Object.keys(TEXT_TABLE)]),
].filter((key) => key !== 'otpSentTo');

export type Params = Record<string, string | number>;

export interface Translator {
  lang: LangCode;
  t: (key: string, params?: Params) => string;
  /** Müşterinin yazdığı metin; boşsa verilen hazır metin anahtarı */
  l: (value: Localized, key?: string, params?: Params) => string;
}

const fill = (text: string, params?: Params) =>
  params ? text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole)) : text;

export function createTranslator(lang: LangCode, languages: LanguageConfig, overrides: Record<string, Localized>): Translator {
  const t = (key: string, params?: Params) => fill(overrides[key]?.[lang]?.trim() || stockText(lang, key), params);
  return {
    lang,
    t,
    l: (value, key, params) => fill(pickText(value, lang, languages.fallback, key ? t(key) : ''), params),
  };
}

export function detectLanguage(languages: LanguageConfig, browser: readonly string[]): LangCode {
  const match = browser.map((code) => code.slice(0, 2).toLowerCase()).find((code) => languages.enabled.includes(code as LangCode));
  return languages.detectBrowser && match ? (match as LangCode) : languages.fallback;
}
