import { useState } from 'react';
import { CalendarX, Copy, Eye, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_PROFILE } from '../../captive/defaults';
import { stockText } from '../../captive/i18n';
import { newId } from '../../captive/localized';
import { DAY_NAMES } from '../../captive/schedule';
import type { NetworkProfile, SpecialPageId, TimeWindow } from '../../captive/types';
import { DateInput, formatShortDate } from '../../components/ui/DateTime';
import { useStudio } from '../StudioContext';
import { Card, CheckGroup, ContentLangSelect, Group, LocalizedField, Note, NumberField, orderBy, Segmented, SelectField, Sides, SortableList, SwitchItem, TagField, TextField, TimeField } from '../ui';

const PAGES: Array<{ value: SpecialPageId; label: string; hint: string }> = [
  { value: 'closed', label: 'Saat dışı', hint: 'Çalışma saati dışında bağlanınca' }, { value: 'full', label: 'Kapasite dolu', hint: 'Lisans sınırı dolunca' },
  { value: 'blocked', label: 'Engelli cihaz', hint: 'Engellediğiniz telefon veya cihaz' }, { value: 'unknown', label: 'Tanımsız lokasyon', hint: 'Cihaz hiçbir lokasyona bağlı değilse' }, { value: 'maintenance', label: 'Bakım', hint: 'Bakım anahtarı açıkken' },
];

const amount = (value: number, unit: string) => (value ? `${value} ${unit}` : 'sınırsız');

function ProfileEditor({ profile: p, onChange }: { profile: NetworkProfile; onChange: (patch: Partial<NetworkProfile>) => void }) {
  return (
    <>
      <TextField label="Profil adı" value={p.name} onChange={(name) => onChange({ name })} />
      <div className="ks-two">
        <NumberField label="İndirme" value={p.downMbps} min={0} max={10000} unit="Mbps" zeroLabel="sınırsız" onChange={(downMbps) => onChange({ downMbps })} />
        <NumberField label="Yükleme" value={p.upMbps} min={0} max={10000} unit="Mbps" zeroLabel="sınırsız" onChange={(upMbps) => onChange({ upMbps })} />
        <NumberField label="Oturum süresi" value={p.sessionMinutes} min={0} max={43200} unit="dk" zeroLabel="süresiz" onChange={(sessionMinutes) => onChange({ sessionMinutes })} />
        <NumberField label="Boşta kalınca kapat" value={p.idleMinutes} min={0} max={1440} unit="dk" zeroLabel="kapatma" onChange={(idleMinutes) => onChange({ idleMinutes })} />
        <NumberField label="Kota" value={p.quotaMb} min={0} max={1000000} unit="MB" zeroLabel="kotasız" onChange={(quotaMb) => onChange({ quotaMb })} />
        {p.quotaMb > 0 && <SelectField label="Kota ne zaman yenilensin?" value={p.quotaPeriod} choices={[{ value: 'session', label: 'Her oturumda' }, { value: 'day', label: 'Her gün' }, { value: 'week', label: 'Her hafta' }, { value: 'month', label: 'Her ay' }]} onChange={(quotaPeriod) => onChange({ quotaPeriod })} />}
      </div>
      {p.quotaMb > 0 && (
        <Group label="Kota dolunca"><Segmented label="Kota dolunca" fill value={p.quotaAction} choices={[{ value: 'stop', label: 'İnterneti kapat' }, { value: 'slow', label: 'Hızı düşür' }]} onChange={(quotaAction) => onChange({ quotaAction })} /></Group>
      )}
      {p.quotaMb > 0 && p.quotaAction === 'slow' && <NumberField label="Düşük hız" value={p.slowMbps} min={0.1} max={100} unit="Mbps" onChange={(slowMbps) => onChange({ slowMbps })} />}
      <div className="ks-two">
        <NumberField label="Aynı anda cihaz" value={p.devices} min={1} max={50} onChange={(devices) => onChange({ devices })} />
        <SelectField label="Sınır aşılınca" value={p.deviceLimitAction} choices={[{ value: 'reject', label: 'Yeni cihazı alma' }, { value: 'replace', label: 'Eski cihazı düşür' }]} onChange={(deviceLimitAction) => onChange({ deviceLimitAction })} />
      </div>
      <SwitchItem label="Başlangıçta hız patlaması" hint="Sayfalar daha hızlı açılır" checked={p.burst} onChange={(burst) => onChange({ burst })}>
        <div className="ks-two">
          <NumberField label="Patlama hızı" value={p.burstMbps} min={1} max={10000} unit="Mbps" onChange={(burstMbps) => onChange({ burstMbps })} />
          <NumberField label="Süre" value={p.burstSeconds} min={1} max={120} unit="sn" onChange={(burstSeconds) => onChange({ burstSeconds })} />
        </div>
      </SwitchItem>
    </>
  );
}

function WindowEditor({ window: w, onChange, onRemove }: { window: TimeWindow; onChange: (patch: Partial<TimeWindow>) => void; onRemove: () => void }) {
  return (
    <div className="ks-sort-row" style={{ padding: 12, display: 'grid', gap: 12 }}>
      <CheckGroup label="Günler" values={w.days} choices={DAY_NAMES.map((label, i) => ({ value: i + 1, label }))} onChange={(days) => onChange({ days })} />
      <div className="ks-row" style={{ flexWrap: 'nowrap', alignItems: 'flex-end' }}>
        <TimeField label="Açılış" value={w.from} onChange={(from) => onChange({ from })} className="flex-1" />
        <TimeField label="Kapanış" value={w.to} onChange={(to) => onChange({ to })} className="flex-1" />
        <button type="button" className="ks-ib ks-ib--danger" aria-label="Saat aralığını sil" onClick={onRemove}><Trash2 size={15} /></button>
      </div>
      {w.from > w.to && <Note>Gece yarısını geçer: seçtiğiniz günün gecesi {w.to} saatine kadar açık kalır.</Note>}
    </div>
  );
}

export function NetworkPanel() {
  const { config, updateSection, updateWithUndo, contentLang, show, captive, usedBy } = useStudio();
  const { access } = config;
  const { profiles } = access;
  const [openId, setOpenId] = useState<string | null>(profiles[0].id);
  const [page, setPage] = useState<SpecialPageId>('closed');
  const set = (patch: Partial<typeof access>) => updateSection('access', patch);
  const addProfile = (profile: NetworkProfile) => {
    set({ profiles: [...profiles, profile] });
    setOpenId(profile.id);
  };
  // Profili kullanan yöntemler varsayılana döner
  const removeProfile = (profile: NetworkProfile) => updateWithUndo({
    access: { ...access, profiles: profiles.filter((p) => p.id !== profile.id) },
    methods: config.methods.map((m) => (m.profileId === profile.id ? { ...m, profileId: '' } : m)),
  }, `${profile.name} silindi`);

  return (
    <Sides
      left={<>
        <Card title="Hız profilleri" hint="Üstteki varsayılandır. Yönteme özel profil, Giriş sekmesinde seçilir." aside={<button type="button" className="ks-btn ks-btn--small" onClick={() => addProfile({ ...DEFAULT_PROFILE, id: newId(), name: 'Yeni profil' })}><Plus size={15} /> Ekle</button>}>
          <SortableList
            onOrder={(ids) => set({ profiles: orderBy(profiles, ids) })}
            items={profiles.map((p, i) => ({
              id: p.id, title: p.name, hint: `${amount(p.downMbps, 'Mbps')}, ${p.sessionMinutes ? `${p.sessionMinutes} dk` : 'süresiz'}, ${p.quotaMb ? `${p.quotaMb} MB` : 'kotasız'}, ${p.devices} cihaz`,
              badge: i === 0 && <span className="ks-badge ks-badge--indigo">Varsayılan</span>, open: openId === p.id, onClick: () => setOpenId(openId === p.id ? null : p.id),
              actions: (
                <>
                  <button type="button" className="ks-ib" aria-label={`${p.name} profilini kopyala`} title="Kopyala" onClick={() => addProfile({ ...p, id: newId(), name: `${p.name} (kopya)` })}><Copy size={15} /></button>
                  <button type="button" className="ks-ib ks-ib--danger" aria-label={`${p.name} profilini sil`} title="Sil" disabled={profiles.length === 1} onClick={() => removeProfile(p)}><Trash2 size={15} /></button>
                </>
              ),
              body: <ProfileEditor profile={p} onChange={(patch) => set({ profiles: profiles.map((x) => (x.id === p.id ? { ...x, ...patch } : x)) })} />,
            }))}
          />
        </Card>
        <Card title="Kapasite">
          <div className="ks-two">
            <NumberField label="Eş zamanlı kullanıcı" value={access.licenceLimit} min={0} max={100000} zeroLabel="sınırsız" onChange={(licenceLimit) => set({ licenceLimit })} />
            <NumberField label="Aşım payı" value={access.overagePercent} min={0} max={100} unit="%" hint="Sınır dolunca tanınan fazlalık" onChange={(overagePercent) => set({ overagePercent })} />
          </div>
        </Card>
        <Card title="Özel kişiler ve cihazlar">
          <TagField label="VIP telefonlar" values={access.vipPhones} placeholder="05320000000" hint="Kod sormadan bağlanır. Boşluksuz yazıp Enter'a basın." onChange={(vipPhones) => set({ vipPhones })} />
          <TagField label="Güvenilir cihazlar (MAC)" values={access.trustedMacs} placeholder="AA:BB:CC:DD:EE:FF" hint="Yazıcı, televizyon, kasa gibi. Karşılama ekranı görmez." onChange={(trustedMacs) => set({ trustedMacs })} />
          <TagField label="Engelliler (telefon veya MAC)" values={access.blocked} placeholder="05320000000" onChange={(blocked) => set({ blocked })} />
        </Card>
      </>}
      right={<>
        <Card title="Çalışma saatleri" list>
          <SwitchItem label="Yalnızca belirli saatlerde aç" hint="Dışında Saat dışı sayfası görünür" checked={access.scheduleEnabled} onChange={(scheduleEnabled) => set({ scheduleEnabled })}>
            {access.windows.map((w) => (
              <WindowEditor key={w.id} window={w} onChange={(patch) => set({ windows: access.windows.map((x) => (x.id === w.id ? { ...x, ...patch } : x)) })} onRemove={() => set({ windows: access.windows.filter((x) => x.id !== w.id) })} />
            ))}
            <button type="button" className="ks-btn ks-btn--dashed ks-btn--small" onClick={() => set({ windows: [...access.windows, { id: newId(), days: [6, 7], from: '10:00', to: '20:00' }] })}><Plus size={14} /> Aralık ekle</button>
          </SwitchItem>
          <div className="ks-item-sub">
            <Group label="Kapalı günler" hint="Bu tarihlerde ağ gün boyu kapalıdır">
              <div className="ks-tags">
                {access.closedOnDates.map((d) => <span key={d}>{formatShortDate(d)}<button type="button" aria-label={`${d} sil`} onClick={() => set({ closedOnDates: access.closedOnDates.filter((x) => x !== d) })}><CalendarX size={12} /></button></span>)}
                {!access.closedOnDates.length && <small className="ks-tags-empty">Kapalı gün yok</small>}
              </div>
              <div style={{ marginTop: 8 }}>
                <DateInput label="Kapalı gün ekle" value="" placeholder="Kapalı gün ekle" onChange={(date) => !access.closedOnDates.includes(date) && set({ closedOnDates: [...access.closedOnDates, date].sort() })} />
              </div>
            </Group>
          </div>
        </Card>
        <Card title="Özel sayfalar" hint={PAGES.find((p) => p.value === page)!.hint} aside={<ContentLangSelect />}>
          <SelectField label="Sayfa" value={page} choices={PAGES} onChange={(next) => { setPage(next); show(`page-${next}`); }} />
          <LocalizedField label="Başlık" value={access.pages[page].title} ready={stockText(contentLang, `page.${page}.title`)} onChange={(title) => set({ pages: { ...access.pages, [page]: { ...access.pages[page], title } } })} />
          <LocalizedField label="Yazı" rows={3} value={access.pages[page].text} ready={stockText(contentLang, `page.${page}.text`)} onChange={(text) => set({ pages: { ...access.pages, [page]: { ...access.pages[page], text } } })} />
          <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => show(`page-${page}`)}><Eye size={14} /> Önizlemede göster</button>
          <SwitchItem label="Bakım sayfasını aç" hint={`Açıkken bu captive’i kullanan ${usedBy(captive.id).length} lokasyonda kimse bağlanamaz`} checked={access.maintenance} onChange={(maintenance) => { set({ maintenance }); show(maintenance ? 'page-maintenance' : 'entry'); }} />
        </Card>
      </>}
    />
  );
}
