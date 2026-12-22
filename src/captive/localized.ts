import type { LangCode, Localized } from './types';

export function pickText(value: Localized, lang: LangCode, fallback: LangCode, ready = ''): string {
  return value[lang]?.trim() ? (value[lang] as string) : ready || value[fallback]?.trim() || value.en?.trim() || value.tr?.trim() || '';
}

export function setText(value: Localized, lang: LangCode, text: string): Localized {
  const next = { ...value };
  if (text) next[lang] = text;
  else delete next[lang];
  return next;
}

export const newId = () => Math.random().toString(36).slice(2, 10);
