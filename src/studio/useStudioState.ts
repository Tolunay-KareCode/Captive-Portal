import { useEffect, useMemo, useState } from 'react';
import { newId } from '../captive/localized';
import { DEMO_SITES } from '../data/demoSites';
import { getDefaultConfig } from '../data/presets';
import { assignSites, captiveIdOf, loadWorkspace, saveWorkspace } from '../data/workspace';
import type { Workspace } from '../data/workspace';
import type { Captive, PortalConfig } from '../types/portal';
import type { SectionKey } from './StudioContext';

const DRAFTS_KEY = 'netpulse_captive_drafts';

/** Yayınlanmamış değişikliği olan captive'ler */
function loadDrafts(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(DRAFTS_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

interface UndoStep {
  message: string;
  before: Workspace;
  after: Workspace;
}

const withConfig = (workspace: Workspace, ids: string[], change: (config: PortalConfig) => PortalConfig): Workspace => ({
  ...workspace, captives: workspace.captives.map((c) => (ids.includes(c.id) ? { ...c, config: change(c.config) } : c)),
});

/** Captive tasarımları, lokasyon atamaları, tarayıcıya kayıt ve geri alma. */
export function useStudioState() {
  const [workspace, setWorkspace] = useState<Workspace>(loadWorkspace);
  const [activeId, setActiveId] = useState(workspace.captives[0].id);
  const [previewSiteId, setPreviewSiteId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<string[]>(loadDrafts);
  const [storageFull, setStorageFull] = useState(false);
  const [undoStep, setUndoStep] = useState<UndoStep | null>(null);

  useEffect(() => setStorageFull(!saveWorkspace(workspace)), [workspace]);
  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
      // Depo dolu uyarısını yukarıdaki kayıt zaten gösterir
    }
  }, [drafts]);

  const { captives } = workspace;
  const captive = captives.find((c) => c.id === activeId) ?? captives[0];
  const captiveOf = (siteId: string) => captiveIdOf(workspace, siteId);
  const usedBy = (captiveId: string) => DEMO_SITES.filter((s) => captiveOf(s.id) === captiveId);
  const own = usedBy(captive.id);
  /** Önizlemenin gösterdiği lokasyon; captive henüz atanmadıysa örnek olarak ilk lokasyon */
  const site = own.find((s) => s.id === previewSiteId) ?? own[0] ?? DEMO_SITES[0];

  const markDraft = (ids: string[]) => setDrafts((prev) => [...new Set([...prev, ...ids])]);
  const change = (edit: (config: PortalConfig) => PortalConfig) => {
    setWorkspace((prev) => withConfig(prev, [captive.id], edit));
    markDraft([captive.id]);
  };
  const commit = (after: Workspace, changed: string[], message: string) => {
    setUndoStep({ message, before: workspace, after });
    setWorkspace(after);
    markDraft(changed);
  };
  // Captive'ler aynı nesneyi paylaşmasın diye her biri kendi kopyasını alır
  const applyTo = (ids: string[], patch: Partial<PortalConfig>, message: string) =>
    commit(withConfig(workspace, ids, (config) => ({ ...config, ...structuredClone(patch) })), ids, message);

  const defaults = useMemo(() => getDefaultConfig(captive.id, captive.config.presetId), [captive.id, captive.config.presetId]);

  return {
    captives, captive, captiveOf, usedBy, sites: DEMO_SITES, site, defaults, storageFull,
    isDraft: drafts.includes(captive.id),
    selectCaptive: setActiveId,
    selectSite: (id: string) => {
      setActiveId(captiveOf(id));
      setPreviewSiteId(id);
    },
    markPublished: () => setDrafts((prev) => prev.filter((id) => id !== captive.id)),
    update: (patch: Partial<PortalConfig>) => change((config) => ({ ...config, ...patch })),
    updateSection: <K extends SectionKey>(key: K, patch: Partial<PortalConfig[K]>) => change((config) => ({ ...config, [key]: { ...config[key], ...patch } })),
    updateWithUndo: (patch: Partial<PortalConfig>, message: string) => applyTo([captive.id], patch, message),
    applyTo,
    resetCaptive: () => applyTo([captive.id], getDefaultConfig(captive.id), 'Tüm ayarlar varsayılana döndü'),
    renameCaptive: (name: string) => setWorkspace((prev) => ({ ...prev, captives: prev.captives.map((c) => (c.id === captive.id ? { ...c, name } : c)) })),
    addCaptive: (name: string, fromId: string | null) => {
      const source = captives.find((c) => c.id === fromId);
      const added: Captive = { id: newId(), name, config: structuredClone(source?.config ?? getDefaultConfig('')) };
      setWorkspace((prev) => ({ ...prev, captives: [...prev.captives, added] }));
      markDraft([added.id]);
      setActiveId(added.id);
    },
    /** Silinen captive'in lokasyonları varsayılana döner */
    removeCaptive: (id: string) => {
      const freed = usedBy(id);
      const name = captives.find((c) => c.id === id)!.name;
      const { assignments } = assignSites(workspace, freed.map((s) => s.id), captives[0].id);
      commit({ captives: captives.filter((c) => c.id !== id), assignments }, freed.length ? [captives[0].id] : [], freed.length ? `${name} silindi, ${freed.length} lokasyon varsayılana döndü` : `${name} silindi`);
    },
    assign: (siteIds: string[], captiveId: string) => {
      const name = captives.find((c) => c.id === captiveId)!.name;
      const what = siteIds.length === 1 ? DEMO_SITES.find((s) => s.id === siteIds[0])!.name : `${siteIds.length} lokasyon`;
      commit(assignSites(workspace, siteIds, captiveId), [captiveId], `${what} artık ${name} kullanıyor`);
    },
    // Yalnızca sonrasında başka değişiklik yapılmadıysa geri alınabilir
    undo: undoStep && undoStep.after === workspace
      ? { message: undoStep.message, run: () => { setWorkspace(undoStep.before); setUndoStep(null); }, dismiss: () => setUndoStep(null) }
      : null,
  };
}

export type StudioState = ReturnType<typeof useStudioState>;
