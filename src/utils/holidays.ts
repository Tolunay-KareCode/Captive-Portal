import { BACKGROUND_ASSETS } from '../data/presets';
import type {
  EffectivePortalState,
  HolidayResolution,
  HolidayRule,
  PortalConfig,
} from '../types/portal';

/**
 * Resolves all active holiday rules matching a given YYYY-MM-DD date.
 * Sorted by priority ascending (lower number wins).
 */
export function resolveHolidayForDate(
  dateStr: string,
  rules: HolidayRule[]
): HolidayResolution {
  const matches = rules
    .filter((rule) => rule.enabled && dateStr >= rule.startDate && dateStr <= rule.endDate)
    .sort((a, b) => a.priority - b.priority);

  return {
    active: matches[0] ?? null,
    matches,
    conflicts: matches.length > 1 ? matches : [],
  };
}

/**
 * Finds all dates within a list of rules where two or more enabled rules overlap.
 */
export function findRuleOverlaps(
  rules: HolidayRule[],
  year: number
): Array<{ ruleA: HolidayRule; ruleB: HolidayRule; overlapStart: string; overlapEnd: string }> {
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  const enabled = rules.filter(
    (r) => r.enabled && r.endDate >= yearStart && r.startDate <= yearEnd
  );

  const overlaps: Array<{
    ruleA: HolidayRule;
    ruleB: HolidayRule;
    overlapStart: string;
    overlapEnd: string;
  }> = [];

  for (let i = 0; i < enabled.length; i++) {
    for (let j = i + 1; j < enabled.length; j++) {
      const a = enabled[i];
      const b = enabled[j];
      const start = a.startDate > b.startDate ? a.startDate : b.startDate;
      const end = a.endDate < b.endDate ? a.endDate : b.endDate;
      if (start <= end) {
        overlaps.push({ ruleA: a, ruleB: b, overlapStart: start, overlapEnd: end });
      }
    }
  }

  return overlaps;
}

/**
 * Merges base PortalConfig with the active holiday rule (if calendar automation is enabled).
 */
export function resolveEffectivePortal(
  config: PortalConfig,
  activeHoliday: HolidayRule | null
): EffectivePortalState {
  const baseAsset = BACKGROUND_ASSETS.find((b) => b.id === config.backgroundId);
  const baseBgUrl = config.customBackgroundUrl.trim()
    ? config.customBackgroundUrl.trim()
    : (baseAsset?.url ?? null);

  if (!config.calendarAutomationEnabled || !activeHoliday) {
    return {
      backgroundUrl: baseBgUrl,
      accentColor: config.accentColor,
      overlayOpacity: config.overlayOpacity,
      monochromeMode: false,
      ambiance: 'none',
      holidayBadge: null,
      holidayTitle: null,
      holidaySubtitle: null,
    };
  }

  return {
    backgroundUrl: activeHoliday.backgroundUrl ?? baseBgUrl,
    accentColor: activeHoliday.accentColor || config.accentColor,
    overlayOpacity: activeHoliday.overlayOpacity ?? config.overlayOpacity,
    monochromeMode: activeHoliday.monochromeMode,
    ambiance: activeHoliday.ambiance,
    holidayBadge: activeHoliday.badgeText,
    holidayTitle: activeHoliday.greetingTitle,
    holidaySubtitle: activeHoliday.greetingSubtitle,
  };
}

export function formatTurkishDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatShortTurkishDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDateRange(start: string, end: string): string {
  if (start === end) return formatShortTurkishDate(start);
  return `${formatShortTurkishDate(start)} – ${formatShortTurkishDate(end)}`;
}
