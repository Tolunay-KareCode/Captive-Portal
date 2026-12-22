import { ArrowRight, Copy, Gauge, ListChecks, MapPin, Megaphone, PartyPopper, ShieldCheck } from 'lucide-react';
import { inspectSettings } from '../../captive/diagnostics';
import { enabledMethods, listScreens } from '../../captive/flow';
import { methodDefinition } from '../../captive/methods';
import { SCENARIOS } from '../../captive/scenarios';
import { MethodIcon } from '../../components/ui/icons';
import type { StudioTab } from '../../types/portal';
import { useStudio } from '../StudioContext';
import { Card, IconBox, Note, Sides } from '../ui';

export function OverviewPanel({ onCopy }: { onCopy: () => void }) {
  const { config, updateWithUndo, openTab, show, previewMethod, simulatedDate, captive, captives, usedBy } = useStudio();
  const methods = enabledMethods(config);
  const method = methods.find((m) => m.id === previewMethod) ?? methods[0];
  const findings = inspectSettings(config);
  const steps = listScreens({ settings: config, moment: { date: simulatedDate, time: '12:00' }, memorialDay: false }, method).filter((s) => s.group === 'Akış' && !['forgot', 'reset'].includes(s.id));
  const profile = config.access.profiles[0];
  const sites = usedBy(captive.id);
  const active = (items: Array<{ enabled: boolean }>) => items.filter((i) => i.enabled).length;

  const stats: Array<{ tab: StudioTab; icon: typeof Gauge; title: string; hint: string }> = [
    { tab: 'sites', icon: MapPin, title: `${sites.length} lokasyon`, hint: sites.length ? 'Bu captive’i kullanıyor' : 'Henüz hiçbir lokasyona atanmadı' },
    { tab: 'login', icon: ShieldCheck, title: `${methods.length} giriş yöntemi`, hint: methods.map((m) => m.label.tr || methodDefinition(m.id).label).join(', ') || 'Yöntem ekleyin' },
    { tab: 'surveys', icon: ListChecks, title: `${active(config.surveys)} anket`, hint: config.surveys.length ? `${config.surveys.length} kayıtlı` : 'Henüz yok' },
    { tab: 'campaigns', icon: Megaphone, title: `${active(config.campaigns)} kampanya`, hint: config.campaigns.length ? `${config.campaigns.length} kayıtlı` : 'Henüz yok' },
    { tab: 'success', icon: PartyPopper, title: `${active(config.success.blocks)} bölüm`, hint: 'Başarı ekranı' },
    { tab: 'network', icon: Gauge, title: profile.downMbps ? `${profile.downMbps} Mbps` : 'Sınırsız hız', hint: profile.sessionMinutes ? `${profile.sessionMinutes} dakika oturum` : 'Süresiz oturum' },
  ];

  return (
    <Sides
      left={<Card title="Hızlı kurulum" hint="İşletmenize en yakın olanı seçin, yöntem, anket ve başarı ekranı hazır gelsin">
        <div className="ks-tiles" style={{ ['--ks-tile' as string]: '140px' }}>
          {SCENARIOS.map((s) => (
            <button
              key={s.id} type="button" className="ks-tile"
              onClick={() => {
                const patch = s.build(config);
                updateWithUndo(patch, `${s.label} kurulumu uygulandı`);
                show('entry', patch.methods?.[0].id);
              }}
            >
              <span className="ks-icon"><MethodIcon name={s.icon} /></span><strong>{s.label}</strong><small>{s.hint}</small>
            </button>
          ))}
        </div>
        <Note>Tasarımınıza, sözleşme metinlerinize ve ağ ayarlarınıza dokunmaz. Uyguladıktan sonra geri alabilirsiniz.</Note>
      </Card>}
      right={<>
      <Card title="Misafirin göreceği adımlar" hint={method ? methodDefinition(method.id).label : undefined}>
        <div className="ks-row">
          {steps.map((step, i) => (
            <span key={step.id} className="ks-row" style={{ gap: 6 }}>
              {i > 0 && <ArrowRight size={14} className="text-[var(--np-text-subtle)]" />}
              <button type="button" className="ks-check" onClick={() => show(step.id)}>{step.label}</button>
            </span>
          ))}
        </div>
        <Note>Bir adıma tıklayın, önizleme o ekranı açar.</Note>
      </Card>
      <Card title="Kurulum denetimi" hint={findings.length ? `${findings.length} konu var` : 'Her şey hazır'}>
        {findings.length
          ? findings.map((f) => <button key={f.text} type="button" className="ks-note" data-level={f.level} onClick={() => openTab(f.tab)}><span>{f.text}</span></button>)
          : <Note>Yayınlamaya engel bir eksik bulunmadı.</Note>}
        {captives.length > 1 && <button type="button" className="ks-btn ks-btn--ghost" onClick={onCopy}><Copy size={15} /> Bu ayarları başka captive’e kopyala</button>}
      </Card>
      <Card title="Şu anki ayarlar" list>
        {stats.map((s) => (
          <button key={s.tab} type="button" className="ks-item ks-item--link" onClick={() => openTab(s.tab)}>
            <IconBox icon={s.icon} /><span className="ks-item-text"><strong>{s.title}</strong><small>{s.hint}</small></span><ArrowRight size={15} />
          </button>
        ))}
      </Card>
      </>}
    />
  );
}
