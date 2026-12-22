import { useState } from 'react';
import { Copy, Megaphone, Plus, Trash2 } from 'lucide-react';
import { createCampaign, MEDIA_TYPES, PLACEMENTS } from '../../captive/campaigns';
import { newId } from '../../captive/localized';
import { DAY_NAMES, daysLabel } from '../../captive/schedule';
import { withBlock } from '../../captive/success';
import type { Campaign, CampaignPlacement, GuestScreen } from '../../captive/types';
import { StudioSwitch } from '../../components/ui/Controls';
import { SiteScope } from '../SiteList';
import { useStudio } from '../StudioContext';
import { Card, CheckGroup, ContentLangSelect, DateField, Empty, Group, IconBox, ImageField, LocalizedField, Note, NumberField, orderBy, Segmented, SelectField, Sides, SortableList, SwitchItem, TextField, Tiles, TimeField } from '../ui';

const SCREENS: Record<CampaignPlacement, GuestScreen> = { popup: 'entry', banner: 'entry', fullscreen: 'ad', success: 'success' };

interface EditorProps {
  campaign: Campaign;
  onChange: (patch: Partial<Campaign>) => void;
}

function ContentCard({ campaign: c, onChange }: EditorProps) {
  const { show } = useStudio();
  return (
      <Card title="İçerik" aside={<ContentLangSelect />}>
        <TextField label="Kampanyanın adı" value={c.name} hint="Yalnızca siz görürsünüz" onChange={(name) => onChange({ name })} />
        <Tiles label="Nerede gösterilsin?" value={c.placement} choices={PLACEMENTS} min={150} onChange={(placement) => { onChange({ placement }); show(SCREENS[placement]); }} />
        <Group label="İçerik türü"><Segmented label="İçerik türü" fill value={c.media} choices={MEDIA_TYPES} onChange={(media) => onChange({ media, mediaUrl: '' })} /></Group>
        {c.media === 'image' && <ImageField label="Görsel" value={c.mediaUrl} onChange={(mediaUrl) => onChange({ mediaUrl })} />}
        {c.media === 'video' && <TextField label="Video adresi" type="url" value={c.mediaUrl} placeholder="YouTube, Vimeo veya .mp4 adresi" hint="Misafirin henüz interneti yoktur: video sunucusunu izinli adreslere ekleyin." onChange={(mediaUrl) => onChange({ mediaUrl })} />}
        <LocalizedField label="Başlık" value={c.title} onChange={(title) => onChange({ title })} />
        <LocalizedField label="Yazı" rows={3} value={c.text} onChange={(text) => onChange({ text })} />
        <TextField label="Kupon kodu" value={c.couponCode} placeholder="YAZ20" hint="Doluysa kopyalanabilir kod olarak görünür" onChange={(couponCode) => onChange({ couponCode })} />
        <div className="ks-two">
          <LocalizedField label="Düğme yazısı" value={c.buttonLabel} ready="İncele" onChange={(buttonLabel) => onChange({ buttonLabel })} />
          <TextField label="Açılacak adres" type="url" value={c.link} placeholder="https://firma.com/kampanya" onChange={(link) => onChange({ link })} />
        </div>
      </Card>
  );
}

function ScheduleCard({ campaign: c, onChange }: EditorProps) {
  return (
      <Card title="Hangi lokasyonda, ne zaman?">
        <SiteScope siteIds={c.siteIds} onChange={(siteIds) => onChange({ siteIds })} />
        <div className="ks-two">
          <DateField label="Başlangıç" placeholder="Hemen" value={c.startDate} onChange={(startDate) => onChange({ startDate })} />
          <DateField label="Bitiş" placeholder="Süresiz" min={c.startDate} value={c.endDate} onChange={(endDate) => onChange({ endDate })} />
          <TimeField label="Saat başı" value={c.from} onChange={(from) => onChange({ from })} />
          <TimeField label="Saat sonu" value={c.to} onChange={(to) => onChange({ to })} />
        </div>
        <CheckGroup label="Günler" values={c.days} choices={DAY_NAMES.map((label, i) => ({ value: i + 1, label }))} onChange={(days) => onChange({ days })} />
        <SelectField label="Aynı kişiye" value={c.repeat} choices={[{ value: 'always', label: 'Her girişte' }, { value: 'daily', label: 'Günde bir kez' }, { value: 'once', label: 'Yalnızca bir kez' }]} onChange={(repeat) => onChange({ repeat })} />
        {c.placement === 'fullscreen' && <NumberField label="Kaç saniye sonra geçilebilsin?" value={c.skipAfterSeconds} min={0} max={60} unit="sn" zeroLabel="hemen" onChange={(skipAfterSeconds) => onChange({ skipAfterSeconds })} />}
        <SwitchItem label="Anma günlerinde gösterme" hint="10 Kasım gibi siyah beyaz günler" checked={c.hideOnMemorial} onChange={(hideOnMemorial) => onChange({ hideOnMemorial })} />
      </Card>
  );
}

export function CampaignsPanel() {
  const { config, update, updateWithUndo, show, site, selectSite } = useStudio();
  const { campaigns } = config;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = campaigns.find((c) => c.id === selectedId) ?? campaigns[0];
  const change = (id: string, patch: Partial<Campaign>) => update({
    campaigns: campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    ...(patch.placement === 'success' && { success: withBlock(config.success, 'campaign') }),
  });
  // Listedeki sıra aynı zamanda gösterim önceliğidir
  const save = (next: Campaign[]) => next.map((c, i) => ({ ...c, priority: i + 1 }));
  const add = (campaign: Campaign) => {
    update({ campaigns: save([...campaigns, campaign]) });
    setSelectedId(campaign.id);
    show(SCREENS[campaign.placement]);
  };

  return (
    <Sides
      left={<>
        <Card title="Kampanyalar ve duyurular" hint="Üstteki önce gösterilir" aside={<button type="button" className="ks-btn ks-btn--small" onClick={() => add(createCampaign())}><Plus size={15} /> Ekle</button>}>
          {campaigns.length ? (
            <SortableList
              onOrder={(ids) => update({ campaigns: save(orderBy(campaigns, ids)) })}
              items={campaigns.map((c) => ({
                id: c.id, title: c.name, hint: `${PLACEMENTS.find((p) => p.value === c.placement)!.label} · ${daysLabel(c.days) || 'Gün seçilmedi'}${c.siteIds ? ` · ${c.siteIds.length} lokasyon` : ''}`, off: !c.enabled, active: c.id === selected?.id,
                icon: c.media === 'image' && c.mediaUrl ? <span className="ks-icon" style={{ background: `center / cover url("${c.mediaUrl}")` }} /> : <IconBox icon={Megaphone} />,
                onClick: () => { setSelectedId(c.id); if (c.siteIds?.length && !c.siteIds.includes(site.id)) selectSite(c.siteIds[0]); show(SCREENS[c.placement]); },
                actions: (
                  <>
                    <StudioSwitch checked={c.enabled} onChange={(enabled) => change(c.id, { enabled })} ariaLabel={`${c.name} açık`} />
                    <button type="button" className="ks-ib" aria-label={`${c.name} kampanyasını kopyala`} title="Kopyala" onClick={() => add({ ...structuredClone(c), id: newId(), name: `${c.name} (kopya)` })}><Copy size={15} /></button>
                    <button type="button" className="ks-ib ks-ib--danger" aria-label={`${c.name} kampanyasını sil`} title="Sil" onClick={() => updateWithUndo({ campaigns: save(campaigns.filter((x) => x.id !== c.id)) }, `${c.name} silindi`)}><Trash2 size={15} /></button>
                  </>
                ),
              }))}
            />
          ) : <Empty>Açılış penceresi, banner, tam ekran reklam veya başarı ekranı görseli ekleyin.<button type="button" className="ks-btn ks-btn--small" onClick={() => add(createCampaign())}>İlk kampanyayı ekle</button></Empty>}
          <Note>Görüntülenme, tıklama ve kupon sayıları arka uç bağlanınca burada görünecek.</Note>
        </Card>
        {selected && <ScheduleCard campaign={selected} onChange={(patch) => change(selected.id, patch)} />}
      </>}
      right={selected
        ? <ContentCard key={selected.id} campaign={selected} onChange={(patch) => change(selected.id, patch)} />
        : <Empty>Kampanya ekleyince görseli, yazısı ve kuponu burada düzenlenir.</Empty>}
    />
  );
}
