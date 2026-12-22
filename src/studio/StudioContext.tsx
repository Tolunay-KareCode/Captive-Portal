import { createContext, useContext } from 'react';
import type { GuestScreen, LangCode, MethodId } from '../captive/types';
import type { Captive, PortalConfig, SiteProfile, StudioTab } from '../types/portal';

/** Nesne olan ayar grupları (dizi ve tekil değerler hariç) */
export type SectionKey = 'form' | 'verification' | 'membership' | 'consent' | 'languages' | 'access' | 'success' | 'colors';

export interface Studio {
  /** Düzenlenen captive; config onun ayarlarıdır */
  captive: Captive;
  captives: Captive[]; // İlki varsayılandır
  config: PortalConfig;
  sites: SiteProfile[];
  /** Önizlemenin gösterdiği lokasyon */
  site: SiteProfile;
  captiveOf: (siteId: string) => string;
  usedBy: (captiveId: string) => SiteProfile[];
  selectCaptive: (id: string) => void;
  /** Lokasyonu, kullandığı captive ile birlikte açar */
  selectSite: (id: string) => void;
  assign: (siteIds: string[], captiveId: string) => void;
  renameCaptive: (name: string) => void;
  removeCaptive: (id: string) => void;
  /** Yeni captive penceresini açar; verilirse o captive temel alınır */
  newCaptive: (fromId?: string) => void;
  defaults: PortalConfig;
  update: (patch: Partial<PortalConfig>) => void;
  updateSection: <K extends SectionKey>(key: K, patch: Partial<PortalConfig[K]>) => void;
  /** Silme, sıfırlama ve hazır kurulum gibi geri alınabilmesi gereken değişiklikler */
  updateWithUndo: (patch: Partial<PortalConfig>, message: string) => void;
  /** Özel metinlerin yazıldığı dil */
  contentLang: LangCode;
  setContentLang: (lang: LangCode) => void;
  openTab: (tab: StudioTab) => void;
  /** Önizlemede gösterilen ekranı ve yöntemi değiştirir */
  show: (screen: GuestScreen, method?: MethodId) => void;
  previewMethod: MethodId | null;
  simulatedDate: string;
  setSimulatedDate: (date: string) => void;
}

export const StudioContext = createContext<Studio | null>(null);

export function useStudio(): Studio {
  const studio = useContext(StudioContext);
  if (!studio) throw new Error('useStudio yalnızca stüdyo içinde kullanılır');
  return studio;
}
