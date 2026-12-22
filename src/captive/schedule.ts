import type { AccessConfig, Campaign, CampaignPlacement, Survey, SurveyMoment, TimeWindow } from './types';

/** Yerel tarih ve saat; stüdyodaki tarih simülatörü de aynı biçimi verir. */
export interface Moment {
  date: string; // YYYY-AA-GG
  time: string; // SS:DD
}

export const DAY_NAMES = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function weekday(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() || 7;
}

const previousDay = (day: number) => (day === 1 ? 7 : day - 1);

/** 22:00-02:00 gibi geceyi aşan aralıklar başladığı güne aittir. */
export function isInWindow(window: Pick<TimeWindow, 'days' | 'from' | 'to'>, { date, time }: Moment): boolean {
  const day = weekday(date);
  if (window.from <= window.to) return window.days.includes(day) && time >= window.from && time <= window.to;
  return (window.days.includes(day) && time >= window.from) || (window.days.includes(previousDay(day)) && time <= window.to);
}

export function isOpen(access: AccessConfig, moment: Moment): boolean {
  if (access.closedOnDates.includes(moment.date)) return false;
  return !access.scheduleEnabled || access.windows.some((window) => isInWindow(window, moment));
}

const isInDates = (item: { startDate: string; endDate: string }, date: string) =>
  (!item.startDate || date >= item.startDate) && (!item.endDate || date <= item.endDate);

export const activeSurvey = (surveys: Survey[], moment: SurveyMoment, date: string): Survey | null =>
  surveys.find((s) => s.enabled && s.moment === moment && s.questions.length > 0 && isInDates(s, date)) ?? null;

export const isCampaignLive = (campaign: Campaign, moment: Moment, memorialDay: boolean): boolean =>
  campaign.enabled && isInDates(campaign, moment.date) && isInWindow(campaign, moment) && !(memorialDay && campaign.hideOnMemorial);

export const activeCampaigns = (campaigns: Campaign[], placement: CampaignPlacement, moment: Moment, memorialDay: boolean): Campaign[] =>
  campaigns.filter((c) => c.placement === placement && isCampaignLive(c, moment, memorialDay)).sort((a, b) => a.priority - b.priority);

export function daysLabel(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 7) return 'Her gün';
  if (sorted.join() === '1,2,3,4,5') return 'Hafta içi';
  if (sorted.join() === '6,7') return 'Hafta sonu';
  return sorted.map((d) => DAY_NAMES[d - 1]).join(', ');
}
