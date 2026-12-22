import { useState } from 'react';
import { Popup } from '../components/ui/Popup';
import type { SiteProfile } from '../types/portal';
import { matchesSite } from './SiteList';

function SiteMenu({ sites, site, onPick }: { sites: SiteProfile[]; site: SiteProfile; onPick: (id: string) => void }) {
  const [query, setQuery] = useState('');
  return (
    <>
      {sites.length > 8 && <input type="search" className="ks-input" style={{ marginBottom: 6 }} autoFocus aria-label="Lokasyon ara" placeholder="Lokasyon ara" value={query} onChange={(e) => setQuery(e.target.value)} />}
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        {sites.filter((s) => matchesSite(s, query)).map((s) => <button key={s.id} type="button" className="ks-menu" aria-current={s.id === site.id || undefined} onClick={() => onPick(s.id)}><span><strong>{s.name}</strong><small>{s.location}</small></span></button>)}
      </div>
    </>
  );
}

/** Ortak captive'in hangi lokasyondaki hâli gösterilsin */
export function PreviewSite({ sites, site, onPick }: { sites: SiteProfile[]; site: SiteProfile; onPick: (id: string) => void }) {
  return (
    <Popup label="Önizlenen lokasyon" width={270} className="ks-moment-button" trigger={<span><small>Lokasyon</small><strong>{site.name}</strong></span>}>
      {(close) => <SiteMenu sites={sites} site={site} onPick={(id) => { onPick(id); close(); }} />}
    </Popup>
  );
}
