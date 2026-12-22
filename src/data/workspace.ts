import type { Captive, PortalConfig, SiteProfile } from '../types/portal';
import { INITIAL_CAPTIVES, upgradeSavedConfig } from './presets';

/**
 * Tasarımlar ve hangi lokasyonun hangisini kullandığı. KcLogger ile aynı kural:
 * listenin ilk captive'i varsayılandır (musteri_temasi_default), ataması olmayan lokasyon onu kullanır (group_id = NULL).
 */
export interface Workspace {
  captives: Captive[];
  /** lokasyon → captive; varsayılanı kullananlar burada yazmaz */
  assignments: Record<string, string>;
}

const STORAGE_KEY = 'netpulse_captive_workspace';
/** Her lokasyonun kendi tasarımı olduğu eski kayıt. Yedek olarak yerinde bırakılır. */
const OLD_KEY = 'netpulse_captive_studio_v2';

const INITIAL: Workspace = { captives: INITIAL_CAPTIVES, assignments: { 'bdr-htl': 'bdr-htl', 'ank-br': 'ank-br' } };

/** Aynı ayarları taşıyan lokasyonlar tek captive altında birleşir. */
function fromOldSites(sites: Array<{ id: string; name: string; config: PortalConfig }>): Workspace {
  const captives: Captive[] = [];
  const assignments: Record<string, string> = {};
  const seen = new Map<string, string>();
  for (const { id, name, config } of sites) {
    const content = JSON.stringify(config);
    if (!seen.has(content)) {
      seen.set(content, id);
      captives.push({ id, name: INITIAL_CAPTIVES.find((c) => c.id === id)?.name ?? name, config: upgradeSavedConfig(config) });
    }
    const captiveId = seen.get(content)!;
    if (captiveId !== captives[0].id) assignments[id] = captiveId;
  }
  return { captives, assignments };
}

const read = (key: string): unknown => JSON.parse(window.localStorage.getItem(key) ?? 'null');

export function loadWorkspace(): Workspace {
  try {
    const saved = read(STORAGE_KEY) as Workspace | null;
    if (saved?.captives?.length) return { captives: saved.captives.map((c) => ({ ...c, config: upgradeSavedConfig(c.config) })), assignments: saved.assignments ?? {} };
    const old = read(OLD_KEY);
    return Array.isArray(old) && old.length ? fromOldSites(old) : INITIAL;
  } catch {
    return INITIAL;
  }
}

/** Depo doluysa false */
export function saveWorkspace(workspace: Workspace): boolean {
  const content = JSON.stringify(workspace);
  try {
    window.localStorage.setItem(STORAGE_KEY, content);
    return true;
  } catch {
    // Yer yoksa eski kayıt feda edilir; içeriği zaten yeni kayda taşınmıştır
    const old = window.localStorage.getItem(OLD_KEY);
    if (old === null) return false;
    window.localStorage.removeItem(OLD_KEY);
    try {
      window.localStorage.setItem(STORAGE_KEY, content);
      return true;
    } catch {
      window.localStorage.setItem(OLD_KEY, old);
      return false;
    }
  }
}

export const captiveIdOf = ({ captives, assignments }: Workspace, siteId: string): string => {
  const id = assignments[siteId];
  return captives.some((c) => c.id === id) ? id : captives[0].id;
};

/** Varsayılana atamak, atamayı silmek demektir. */
export function assignSites(workspace: Workspace, siteIds: string[], captiveId: string): Workspace {
  const assignments = { ...workspace.assignments };
  for (const id of siteIds) {
    if (captiveId === workspace.captives[0].id) delete assignments[id];
    else assignments[id] = captiveId;
  }
  return { ...workspace, assignments };
}

export const appliesTo = (item: { siteIds: string[] | null }, siteId: string): boolean => item.siteIds === null || item.siteIds.includes(siteId);

/** Yazılarda kullanılabilen, her lokasyonda kendi bilgisine dönüşen parçalar */
const placeholders = (site: SiteProfile): Record<string, string> => ({ '{lokasyon}': site.name, '{konum}': site.location, '{wifi}': site.ssid });

function fillText<T>(value: T, words: Record<string, string>): T {
  if (typeof value === 'string') return (value.includes('{') && !value.startsWith('data:') ? value.replace(/\{(lokasyon|konum|wifi)\}/g, (word) => words[word]) : value) as T;
  if (Array.isArray(value)) return value.map((item) => fillText(item as unknown, words)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fillText(item, words)])) as T;
  return value;
}

/** Ortak captive'in o lokasyonda görünen hâli */
export function configForSite(config: PortalConfig, site: SiteProfile): PortalConfig {
  const scoped = { ...config, campaigns: config.campaigns.filter((c) => appliesTo(c, site.id)), surveys: config.surveys.filter((s) => appliesTo(s, site.id)) };
  return fillText(scoped, placeholders(site));
}
