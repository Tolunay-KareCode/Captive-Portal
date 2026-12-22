import type { Translator } from '../../../captive/i18n';

/** 1,2,3,4,5 → "Pzt – Cum" (misafirin dilinde) */
export function formatWindowDays(days: number[], lang: string): string {
  const name = new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' });
  const label = (day: number) => name.format(new Date(Date.UTC(2024, 0, day))); // 1 Ocak 2024 Pazartesi
  const sorted = [...days].sort((a, b) => a - b);
  const runs: number[][] = [];
  for (const day of sorted) {
    const last = runs.at(-1);
    if (last && last.at(-1) === day - 1) last.push(day);
    else runs.push([day]);
  }
  return runs.map((run) => (run.length > 2 ? `${label(run[0])} – ${label(run.at(-1)!)}` : run.map(label).join(', '))).join(', ');
}

export function formatMinutes(minutes: number, text: Translator): string {
  if (!minutes) return text.t('unlimited');
  return minutes >= 120 && minutes % 60 === 0 ? text.t('hours', { n: minutes / 60 }) : text.t('minutes', { n: minutes });
}

export const formatSpeed = (mbps: number, text: Translator): string => (mbps ? `${mbps} Mbps` : text.t('unlimited'));

export const formatQuota = (mb: number, text: Translator): string =>
  !mb ? text.t('unlimited') : mb >= 1024 ? `${Number((mb / 1024).toFixed(1))} GB` : `${mb} MB`;
