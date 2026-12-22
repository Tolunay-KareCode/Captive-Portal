import { useState } from 'react';
import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { SiteProfile } from '../types/portal';
import { useStudio } from './StudioContext';
import { Group, Note, Tiles } from './ui';

const lower = (text: string) => text.toLocaleLowerCase('tr');
export const matchesSite = (site: SiteProfile, query: string) => lower(`${site.name} ${site.location} ${site.ssid} ${site.code}`).includes(lower(query.trim()));

interface SiteListProps {
  sites: SiteProfile[];
  selected: string[];
  onSelect: (ids: string[]) => void;
  /** Arama kutusunun altındaki ek süzgeç */
  filter?: ReactNode;
  /** Seçim varken üst satırda "tümünü seç" yazısının yanında görünür */
  actions?: ReactNode;
  /** Satırın sağı */
  aside?: (site: SiteProfile) => ReactNode;
  /** Kendi içinde kayar; dar yerlerde */
  compact?: boolean;
}

/** Aranabilen, topluca seçilebilen lokasyon listesi */
export function SiteList({ sites, selected, onSelect, filter, actions, aside, compact }: SiteListProps) {
  const [query, setQuery] = useState('');
  const shown = sites.filter((s) => matchesSite(s, query));
  const shownIds = shown.map((s) => s.id);
  const picked = shownIds.filter((id) => selected.includes(id));
  const all = shown.length > 0 && picked.length === shown.length;
  const toggle = (ids: string[], on: boolean) => onSelect(on ? [...new Set([...selected, ...ids])] : selected.filter((id) => !ids.includes(id)));

  return (
    <div className="ks-sites" data-compact={compact || undefined}>
      <div className="ks-sites-tools">
        <label className="ks-sites-search"><Search size={15} /><input type="search" className="ks-input" aria-label="Lokasyon ara" placeholder="Lokasyon, il veya Wi-Fi adı ara" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        {filter}
        <div className="ks-sites-all">
          <label>
            <input type="checkbox" className="np-check" checked={all} ref={(el) => { if (el) el.indeterminate = picked.length > 0 && !all; }} disabled={!shown.length} onChange={(e) => toggle(shownIds, e.target.checked)} />
            {selected.length ? `${selected.length} seçildi` : `Tümünü seç (${shown.length})`}
          </label>
          {selected.length > 0 && actions}
        </div>
      </div>
      <ul>
        {shown.map((site) => (
          <li key={site.id} data-on={selected.includes(site.id) || undefined}>
            <label>
              <input type="checkbox" className="np-check" checked={selected.includes(site.id)} onChange={(e) => toggle([site.id], e.target.checked)} />
              <span><strong>{site.name}</strong><small>{site.location} · {site.ssid}</small></span>
            </label>
            {aside?.(site)}
          </li>
        ))}
        {!shown.length && <li className="ks-sites-none">Eşleşen lokasyon yok.</li>}
      </ul>
    </div>
  );
}

/** Kampanya ve anketin, captive'in hangi lokasyonlarında görüneceği */
export function SiteScope({ siteIds, onChange }: { siteIds: string[] | null; onChange: (siteIds: string[] | null) => void }) {
  const { captive, usedBy, site, selectSite } = useStudio();
  const own = usedBy(captive.id);
  if (own.length < 2 && siteIds === null) return null;
  const active = (siteIds ?? []).filter((id) => own.some((s) => s.id === id));
  // Önizleme, seçilenler dışında bir lokasyonda kalırsa düzenlenen şey ekrandan kaybolurdu
  const change = (next: string[] | null) => {
    onChange(next);
    const first = next?.find((id) => own.some((s) => s.id === id));
    if (first && !next!.includes(site.id)) selectSite(first);
  };
  return (
    <>
      <Tiles
        label="Hangi lokasyonlarda?" min={130} value={siteIds === null ? 'all' : 'some'}
        choices={[{ value: 'all', label: 'Hepsinde', hint: `${captive.name}: ${own.length} lokasyon` }, { value: 'some', label: 'Seçtiklerimde', hint: siteIds === null ? 'Listeden işaretleyin' : `${active.length} lokasyon` }]}
        onChange={(value) => change(value === 'all' ? null : siteIds ?? [site.id])}
      />
      {siteIds !== null && <Group label="Lokasyonlar"><SiteList compact sites={own} selected={active} onSelect={change} /></Group>}
      {siteIds !== null && !active.length && <Note level="warning">Hiç lokasyon seçilmedi, misafirler bunu görmez.</Note>}
    </>
  );
}
