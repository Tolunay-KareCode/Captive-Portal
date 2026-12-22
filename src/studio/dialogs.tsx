import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Download, Plus, Send } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Finding } from '../captive/diagnostics';
import { METHOD_CATALOG } from '../captive/methods';
import { formatShortDate } from '../components/ui/DateTime';
import type { PortalConfig, StudioTab } from '../types/portal';
import { useStudio } from './StudioContext';
import { TABS } from './tabs';
import { CheckGroup, Dialog, Note, SelectField, TextField } from './ui';

export function PublishDialog({ findings, onPublish, onExport, onClose }: { findings: Finding[]; onPublish: () => void; onExport: () => void; onClose: () => void }) {
  const { captive, usedBy, openTab } = useStudio();
  const sites = usedBy(captive.id);
  const [done, setDone] = useState(false);
  const blocked = findings.some((f) => f.level === 'error');
  return (
    <Dialog title={`${captive.name} captive’ini yayınla`} hint={sites.length ? `${sites.length} lokasyonda aynı anda değişir` : 'Hiçbir lokasyona atanmadı'} onClose={onClose}
      footer={
        <>
          <button type="button" className="ks-btn ks-btn--ghost" onClick={onExport}><Download size={15} /> JSON indir</button>
          {done
            ? <button type="button" className="ks-btn" onClick={onClose}>Kapat</button>
            : <button type="button" className="ks-btn" disabled={blocked} onClick={() => { onPublish(); setDone(true); }}><Send size={15} /> Yayınla</button>}
        </>
      }
    >
      {sites.length
        ? <Note>{sites.slice(0, 4).map((s) => s.name).join(', ')}{sites.length > 4 && ` ve ${sites.length - 4} lokasyon daha`}. <button type="button" className="ks-link" onClick={() => { openTab('sites'); onClose(); }}>Lokasyonları gör</button></Note>
        : <Note level="warning">Bu captive’i henüz hiçbir lokasyon kullanmıyor. <button type="button" className="ks-link" onClick={() => { openTab('sites'); onClose(); }}>Lokasyonlara ata</button></Note>}
      {done && <Note><CheckCircle2 size={14} style={{ display: 'inline', verticalAlign: -2 }} /> Güncel olarak işaretlendi.</Note>}
      <Note>Sunucu henüz bağlı değil. Yayınlama şimdilik yalnızca bu tarayıcıda işaretlenir, gerçek ağ değişmez.</Note>
      {findings.length ? findings.map((f) => (
        <button key={f.text} type="button" className="ks-note" data-level={f.level} onClick={() => { openTab(f.tab); onClose(); }}><span>{f.text}</span></button>
      )) : <Note>Denetimde eksik bulunmadı.</Note>}
      {blocked && <Note level="error">Kırmızı satırlar düzelmeden yayınlanamaz.</Note>}
    </Dialog>
  );
}

const PARTS: Array<{ value: string; label: string; keys: Array<keyof PortalConfig> }> = [
  { value: 'login', label: 'Giriş yöntemleri', keys: ['methods'] },
  { value: 'verification', label: 'Doğrulama ve üyelik', keys: ['verification', 'membership'] },
  { value: 'design', label: 'Tasarım (marka hariç)', keys: ['presetId', 'form', 'colors', 'backgroundId', 'customBackgroundUrl', 'backgroundColors', 'backgroundAngle', 'overlayOpacity', 'backgroundBlur', 'accentColor', 'cardRadius', 'fontFamily', 'showLanguageToggle', 'showNetworkBadge', 'showAccessibility'] },
  { value: 'brand', label: 'Marka ve logo', keys: ['brandName', 'brandNameStyle', 'brandLogoUrl', 'brandLogoSize', 'brandLines', 'heading', 'subtitle'] },
  { value: 'surveys', label: 'Anketler', keys: ['surveys'] },
  { value: 'campaigns', label: 'Kampanyalar', keys: ['campaigns'] },
  { value: 'success', label: 'Başarı ekranı', keys: ['success'] },
  { value: 'consent', label: 'Sözleşme, dil ve yazılar', keys: ['consent', 'languages', 'texts'] },
  { value: 'network', label: 'Ağ ve erişim', keys: ['access'] },
  { value: 'calendar', label: 'Özel gün takvimi', keys: ['holidayRules', 'calendarAutomationEnabled'] },
];

export function CopyDialog({ onCopy, onClose }: { onCopy: (captiveIds: string[], patch: Partial<PortalConfig>) => void; onClose: () => void }) {
  const { captive, captives, usedBy, config } = useStudio();
  const others = captives.filter((c) => c.id !== captive.id);
  const [targets, setTargets] = useState<string[]>([]);
  const [parts, setParts] = useState<string[]>(['login', 'verification', 'consent']);
  const copy = () => {
    const keys = PARTS.filter((p) => parts.includes(p.value)).flatMap((p) => p.keys);
    // Hız profilleri kopyalanmıyorsa yöntem, hedefte olmayan bir profile bağlı kalmasın
    const patch = Object.fromEntries(keys.map((key) => [key, config[key]])) as Partial<PortalConfig>;
    if (patch.methods && !patch.access) patch.methods = patch.methods.map((m) => ({ ...m, profileId: '' }));
    onCopy(targets, patch);
    onClose();
  };
  return (
    <Dialog title="Başka captive’e kopyala" hint={`${captive.name} ayarları seçtiklerinizin yerine geçer`} onClose={onClose}
      footer={<><button type="button" className="ks-btn ks-btn--ghost" onClick={onClose}>Vazgeç</button><button type="button" className="ks-btn" disabled={!targets.length || !parts.length} onClick={copy}><Copy size={15} /> Kopyala</button></>}
    >
      <CheckGroup label="Nereye?" values={targets} choices={others.map((c) => ({ value: c.id, label: `${c.name} (${usedBy(c.id).length} lokasyon)` }))} onChange={setTargets} />
      <CheckGroup label="Neler kopyalansın?" values={parts} choices={PARTS} onChange={setParts} />
    </Dialog>
  );
}

/** Boş bırakılınca ilk ayarlarla başlar */
const BLANK = '';

export function NewCaptiveDialog({ fromId, onCreate, onClose }: { fromId?: string; onCreate: (name: string, fromId: string | null) => void; onClose: () => void }) {
  const { captives } = useStudio();
  const source = captives.find((c) => c.id === fromId);
  const [name, setName] = useState(source ? `${source.name} (kopya)` : '');
  const [base, setBase] = useState(source?.id ?? captives[0].id);
  const create = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), base || null);
    onClose();
  };
  return (
    <Dialog title="Yeni captive" hint="Yalnızca gerçekten farklı görünecek lokasyonlar için açın" width={480} onClose={onClose}
      footer={<><button type="button" className="ks-btn ks-btn--ghost" onClick={onClose}>Vazgeç</button><button type="button" className="ks-btn" disabled={!name.trim()} onClick={create}><Plus size={15} /> Oluştur</button></>}
    >
      <form className="ks-col" onSubmit={(e) => { e.preventDefault(); create(); }}>
        <TextField label="Adı" value={name} placeholder="Örneğin: Otel şubeleri" onChange={setName} />
        <SelectField
          label="Neyle başlasın?" value={base} hint="Tasarım, giriş yöntemi ve metinler kopyalanır, sonra ayrı ayrı değiştirirsiniz"
          choices={[...captives.map((c) => ({ value: c.id, label: `${c.name} captive’inin kopyası` })), { value: BLANK, label: 'Boş başlangıç' }]} onChange={setBase}
        />
      </form>
    </Dialog>
  );
}

interface Command {
  id: string;
  label: string;
  hint: string;
  search: string;
  icon: LucideIcon;
  run: () => void;
}

export function CommandDialog({ onPublish, onClose }: { onPublish: () => void; onClose: () => void }) {
  const { captives, captiveOf, usedBy, selectCaptive, sites, selectSite, config, openTab, setSimulatedDate } = useStudio();
  const [query, setQuery] = useState('');
  const commands = useMemo<Command[]>(() => {
    const icon = (id: StudioTab) => TABS.find((t) => t.id === id)!.icon;
    return [
    ...TABS.map((t) => ({ id: t.id, label: t.label, hint: 'Ayar sekmesi', search: t.keywords, icon: t.icon, run: () => openTab(t.id) })),
    ...METHOD_CATALOG.map((m) => ({ id: `m-${m.id}`, label: m.label, hint: 'Giriş yöntemi', search: m.hint, icon: icon('login'), run: () => openTab('login') })),
    ...captives.map((c) => ({ id: `c-${c.id}`, label: c.name, hint: `Captive, ${usedBy(c.id).length} lokasyon`, search: 'tasarım', icon: icon('design'), run: () => selectCaptive(c.id) })),
    ...sites.map((s) => ({ id: s.id, label: s.name, hint: `Lokasyon, ${captives.find((c) => c.id === captiveOf(s.id))!.name}`, search: `${s.code} ${s.ssid} ${s.location}`, icon: icon('sites'), run: () => selectSite(s.id) })),
    ...config.holidayRules.filter((r) => r.enabled).map((r) => ({ id: r.id, label: `${r.name} gününü önizle`, hint: formatShortDate(r.startDate), search: `${r.shortName} bayram özel gün`, icon: icon('calendar'), run: () => setSimulatedDate(r.startDate) })),
    { id: 'publish', label: 'Yayınla', hint: 'İşlem', search: 'gönder', icon: Send, run: onPublish },
    ];
  }, [captives, captiveOf, usedBy, selectCaptive, sites, selectSite, config.holidayRules, openTab, setSimulatedDate, onPublish]);
  const q = query.trim().toLocaleLowerCase('tr');
  const found = commands.filter((c) => `${c.label} ${c.hint} ${c.search}`.toLocaleLowerCase('tr').includes(q)).slice(0, 12);
  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.run();
  };
  return (
    <Dialog title="Ayar ara" width={560} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); run(found[0]); }}>
        <input className="ks-input" type="text" autoFocus aria-label="Ara" placeholder="LDAP, doğum tarihi, kota, bayram…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </form>
      <div className="ks-list" style={{ minHeight: 320 }}>
        {found.map((c) => (
          <button key={c.id} type="button" className="ks-item w-full text-left cursor-pointer rounded-lg hover:bg-[var(--np-surface-hover)]" onClick={() => run(c)}>
            <c.icon size={16} className="text-[var(--np-text-subtle)]" /><span className="ks-item-text"><strong>{c.label}</strong></span><small className="text-[12px] text-[var(--np-text-subtle)]">{c.hint}</small>
          </button>
        ))}
        {!found.length && <Note>Eşleşen ayar yok.</Note>}
      </div>
    </Dialog>
  );
}
