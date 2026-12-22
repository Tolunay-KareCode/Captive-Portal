import { useState } from 'react';
import { Copy, Eye, Plus, Trash2 } from 'lucide-react';
import { enabledMethods } from '../../captive/flow';
import { methodDefinition } from '../../captive/methods';
import type { Captive, SiteProfile } from '../../types/portal';
import { CaptiveMark } from '../CaptiveMark';
import { SiteList } from '../SiteList';
import { useStudio } from '../StudioContext';
import { Card, Note, Segmented, Sides, TextField } from '../ui';

const methodNames = ({ config }: Captive) => enabledMethods(config).map((m) => m.label.tr || methodDefinition(m.id).label).join(', ') || 'Yöntem seçilmedi';

function CaptivesCard() {
  const { captives, captive, usedBy, selectCaptive, removeCaptive, newCaptive } = useStudio();
  return (
    <Card title="Captive’ler" hint="Bir kez tasarlayın, istediğiniz kadar lokasyonda kullanın" list aside={<button type="button" className="ks-btn ks-btn--small" onClick={() => newCaptive()}><Plus size={15} /> Ekle</button>}>
      {captives.map((c, i) => (
        <div key={c.id} className="ks-item" data-active={c.id === captive.id || undefined}>
          <button type="button" className="ks-captive" aria-pressed={c.id === captive.id} onClick={() => selectCaptive(c.id)}>
            <CaptiveMark config={c.config} />
            <span className="ks-item-text"><strong>{c.name} {i === 0 && <span className="ks-badge ks-badge--slate">Varsayılan</span>}</strong><small>{usedBy(c.id).length} lokasyon · {methodNames(c)}</small></span>
          </button>
          <button type="button" className="ks-ib" aria-label={`${c.name}: çoğalt`} title="Çoğalt" onClick={() => newCaptive(c.id)}><Copy size={15} /></button>
          <button type="button" className="ks-ib ks-ib--danger" aria-label={`${c.name}: sil`} title={i === 0 ? 'Varsayılan captive silinemez' : 'Sil'} disabled={i === 0} onClick={() => removeCaptive(c.id)}><Trash2 size={15} /></button>
        </div>
      ))}
    </Card>
  );
}

function DetailsCard() {
  const { captive, captives, renameCaptive } = useStudio();
  return (
    <Card title="Seçili captive">
      <TextField key={captive.id} label="Adı" value={captive.name} hint="Yalnızca siz görürsünüz" onChange={renameCaptive} />
      <Note>
        {captive.id === captives[0].id
          ? 'Varsayılan captive: başka bir captive atamadığınız her lokasyon ve sonradan eklenenler bunu kullanır.'
          : 'Bu captive’i silerseniz lokasyonları varsayılana döner.'}
      </Note>
      <Note>Yazılarda {'{lokasyon}'}, {'{konum}'} veya {'{wifi}'} kullanın; her lokasyonda kendi adı, yeri ve ağ adı görünür. Örnek: “{'{lokasyon}'} misafir ağı”.</Note>
    </Card>
  );
}

type Filter = 'all' | 'own' | 'other';

function AssignCard() {
  const { captives, captive, captiveOf, sites, site, assign, selectSite } = useStudio();
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const own = sites.filter((s) => captiveOf(s.id) === captive.id);
  const lists: Record<Filter, SiteProfile[]> = { all: sites, own, other: sites.filter((s) => !own.includes(s)) };
  const pickFilter = (next: Filter) => {
    setFilter(next);
    setSelected([]);
  };
  const assignSelected = (captiveId: string) => {
    assign(selected.filter((id) => captiveOf(id) !== captiveId), captiveId);
    setSelected([]);
  };

  return (
    <Card title="Hangi lokasyon hangisini kullanıyor?" hint="Lokasyonları işaretleyip topluca atayın veya satırından tek tek değiştirin">
      <SiteList
        sites={lists[filter]} selected={selected} onSelect={setSelected}
        filter={<Segmented label="Gösterilen lokasyonlar" fill value={filter} onChange={pickFilter} choices={[{ value: 'all', label: `Hepsi (${sites.length})` }, { value: 'own', label: `${captive.name} (${own.length})` }, { value: 'other', label: `Diğerleri (${lists.other.length})` }]} />}
        actions={(
          <select className="ks-input ks-sites-assign" aria-label="Seçilenlere captive ata" value="" onChange={(e) => assignSelected(e.target.value)}>
            <option value="" disabled>Captive ata…</option>
            {captives.map((c) => <option key={c.id} value={c.id} disabled={selected.every((id) => captiveOf(id) === c.id)}>{c.name}</option>)}
          </select>
        )}
        aside={(s) => (
          <>
            <select className="ks-input ks-sites-one" aria-label={`${s.name} hangi captive'i kullansın`} data-other={captiveOf(s.id) !== captives[0].id || undefined} value={captiveOf(s.id)} onChange={(e) => assign([s.id], e.target.value)}>
              {captives.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="button" className="ks-ib" aria-label={`${s.name}: önizle`} title="Bu lokasyonu önizle" aria-pressed={s.id === site.id} onClick={() => selectSite(s.id)}><Eye size={15} /></button>
          </>
        )}
      />
    </Card>
  );
}

/** Captive listesi ve lokasyon ataması */
export function SitesPanel() {
  return <Sides left={<><CaptivesCard /><DetailsCard /></>} right={<AssignCard />} />;
}
