import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, Smartphone } from 'lucide-react';
import { inspectSettings } from './captive/diagnostics';
import { enabledMethods, firstScreen, listScreens } from './captive/flow';
import type { FlowContext } from './captive/flow';
import type { GuestScreen, LangCode, MethodId } from './captive/types';
import { configForSite } from './data/workspace';
import { PortalView } from './components/portal/PortalView';
import { UndoToast } from './components/studio/UndoToast';
import { today } from './components/ui/DateTime';
import { CommandDialog, CopyDialog, NewCaptiveDialog, PublishDialog } from './studio/dialogs';
import { CalendarPanel } from './studio/panels/CalendarPanel';
import { CampaignsPanel } from './studio/panels/CampaignsPanel';
import { ConsentPanel } from './studio/panels/ConsentPanel';
import { DesignPanel } from './studio/panels/DesignPanel';
import { LoginPanel } from './studio/panels/LoginPanel';
import { NetworkPanel } from './studio/panels/NetworkPanel';
import { OverviewPanel } from './studio/panels/OverviewPanel';
import { SitesPanel } from './studio/panels/SitesPanel';
import { SuccessPanel } from './studio/panels/SuccessPanel';
import { SurveysPanel } from './studio/panels/SurveysPanel';
import { VerificationPanel } from './studio/panels/VerificationPanel';
import { PreviewPane } from './studio/PreviewPane';
import { StudioContext } from './studio/StudioContext';
import type { Studio } from './studio/StudioContext';
import { StudioHeader } from './studio/StudioHeader';
import { useStudioState } from './studio/useStudioState';
import type { Captive, PreviewDevice, SiteProfile, StudioTab } from './types/portal';
import { formatShortTurkishDate, resolveEffectivePortal, resolveHolidayForDate } from './utils/holidays';
import { DEVICE_PLATFORM } from './studio/DeviceBar';
import './studio/studio.css';

/** Sekme açılınca önizlemenin göstereceği ekran */
const TAB_SCREENS: Partial<Record<StudioTab, GuestScreen>> = {
  overview: 'entry', sites: 'entry', login: 'entry', design: 'entry', success: 'success', consent: 'entry', network: 'entry', calendar: 'entry',
};

function downloadJson({ name, config }: Captive, sites: SiteProfile[]) {
  const content = JSON.stringify({ exportedAt: new Date().toISOString(), captive: name, sites: sites.map(({ code, name: site, ssid, vlan }) => ({ code, name: site, ssid, vlan })), config }, null, 2);
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `captive-${name.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu, '-')}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const state = useStudioState();
  const { captive, site } = state;
  const { config } = captive;
  /** Önizlemenin ayarları: seçili lokasyonun adı yazılmış, başka lokasyonların kampanyaları ayıklanmış */
  const shown = useMemo(() => configForSite(config, site), [config, site]);
  const [tab, setTab] = useState<StudioTab>('overview');
  const [dialog, setDialog] = useState<'publish' | 'copy' | 'search' | 'captive' | null>(null);
  const [copyFrom, setCopyFrom] = useState<string>();
  const [dark, setDark] = useState(false);
  const [contentLang, setContentLang] = useState<LangCode>('tr');
  // Önizleme
  const [device, setDevice] = useState<PreviewDevice>('iphone-cna');
  const [screen, setScreen] = useState<GuestScreen>('entry');
  const [methodId, setMethodId] = useState<MethodId | null>(null);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('12:00');
  const [runKey, setRunKey] = useState(0);
  /** Dar ekranda ayarlar ve önizleme sırayla görünür */
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      setDialog((open) => (open ? open : 'search'));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const holiday = useMemo(() => resolveHolidayForDate(date, config.holidayRules).active, [date, config.holidayRules]);
  // Tasarım sekmesinde özel gün teması uygulanmaz; yoksa değiştirilen arka plan ve renk görünmez
  const holidayPaused = tab === 'design';
  const effective = useMemo(() => resolveEffectivePortal(shown, holidayPaused ? null : holiday), [shown, holiday, holidayPaused]);
  const findings = useMemo(() => inspectSettings(config), [config]);
  const context: FlowContext = { settings: shown, moment: { date, time }, memorialDay: effective.monochromeMode };
  const method = config.methods.find((m) => m.id === methodId && m.enabled) ?? enabledMethods(config)[0];
  // Ayar veya tarih değişince ulaşılamaz olan ekranda (ör. süresi dolan kampanya) kalınmaz
  const visibleScreen = screen === 'connecting' || listScreens(context, method).some((s) => s.id === screen) ? screen : 'entry';
  // Kapatılan bir dilin metni düzenlenemez
  const editLang = config.languages.enabled.includes(contentLang) ? contentLang : config.languages.fallback;

  const show = (next: GuestScreen, id?: MethodId) => {
    setScreen(next);
    if (id) setMethodId(id);
  };
  const restart = () => {
    setScreen(firstScreen(context));
    setRunKey((n) => n + 1);
  };
  const openTab = (next: StudioTab) => {
    setTab(next);
    const target = TAB_SCREENS[next];
    if (target) setScreen(target);
  };
  const selectCaptive = (id: string) => {
    state.selectCaptive(id);
    setMethodId(null);
    setScreen('entry');
  };
  const selectSite = (id: string) => {
    // Aynı captive'in başka lokasyonuna bakarken açık ekran değişmez
    if (state.captiveOf(id) !== captive.id) selectCaptive(state.captiveOf(id));
    state.selectSite(id);
  };
  const exportJson = () => downloadJson(captive, state.usedBy(captive.id));

  const studio: Studio = {
    captive, captives: state.captives, config, sites: state.sites, site, captiveOf: state.captiveOf, usedBy: state.usedBy, selectCaptive, selectSite,
    assign: state.assign, renameCaptive: state.renameCaptive, removeCaptive: state.removeCaptive, newCaptive: (fromId) => { setCopyFrom(fromId); setDialog('captive'); },
    defaults: state.defaults, update: state.update, updateSection: state.updateSection, updateWithUndo: state.updateWithUndo,
    contentLang: editLang, setContentLang, openTab, show, previewMethod: methodId ?? method?.id ?? null, simulatedDate: date, setSimulatedDate: setDate,
  };

  if (fullscreen) {
    return (
      <PortalView
        key={runKey} site={site} config={shown} effective={effective} screen={visibleScreen} onScreenChange={setScreen} methodId={method?.id ?? null} onMethodChange={setMethodId}
        moment={context.moment} platform={DEVICE_PLATFORM[device]} fullscreen onExitFullscreen={() => setFullscreen(false)} simulatedDateLabel={[formatShortTurkishDate(date), holiday?.shortName].filter(Boolean).join(' · ')}
      />
    );
  }

  const panels: Record<StudioTab, () => React.ReactNode> = {
    overview: () => <OverviewPanel onCopy={() => setDialog('copy')} />,
    sites: () => <SitesPanel />,
    login: () => <LoginPanel />,
    verification: () => <VerificationPanel />,
    design: () => <DesignPanel />,
    surveys: () => <SurveysPanel />,
    campaigns: () => <CampaignsPanel />,
    success: () => <SuccessPanel />,
    consent: () => <ConsentPanel />,
    network: () => <NetworkPanel />,
    calendar: () => <CalendarPanel />,
  };

  return (
    <StudioContext.Provider value={studio}>
      <div className="ks-app">
        <StudioHeader
          tab={tab} findings={findings} isDraft={state.isDraft} dark={dark} onToggleDark={() => setDark((v) => !v)} onSearch={() => setDialog('search')}
          onExport={exportJson} onReset={() => { state.resetCaptive(); selectCaptive(captive.id); }} onCopy={() => setDialog('copy')} onPublish={() => setDialog('publish')}
        />
        <div className="ks-body" data-device={device === 'desktop' ? 'desktop' : 'phone'} data-view={view}>
          <main className="ks-editor" role="tabpanel" key={tab === 'sites' ? tab : `${captive.id}-${tab}`}>{panels[tab]()}</main>
          <PreviewPane
            config={shown} context={context} effective={effective} holiday={config.calendarAutomationEnabled ? holiday : null} holidayPaused={holidayPaused} device={device} onDevice={setDevice} screen={visibleScreen} onScreen={setScreen} onMethod={setMethodId} onTime={setTime}
            runKey={runKey} onRestart={restart} onFullscreen={() => { restart(); setFullscreen(true); }}
          />
        </div>
        <div className="ks-view" role="group" aria-label="Görünüm">
          <button type="button" aria-pressed={view === 'edit'} onClick={() => setView('edit')}><SlidersHorizontal size={16} /> Ayarlar</button>
          <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}><Smartphone size={16} /> Önizleme</button>
        </div>
      </div>
      {state.undo && <UndoToast key={state.undo.message} message={state.undo.message} onUndo={state.undo.run} onDismiss={state.undo.dismiss} />}
      {state.storageFull && (
        <div role="alert" className="ks-note" data-level="warning" style={{ position: 'fixed', zIndex: 60, top: 14, left: '50%', transform: 'translateX(-50%)' }}>
          Tarayıcı deposu doldu, son değişiklikler kaydedilmiyor. Kullanmadığınız bir görseli kaldırın.
        </div>
      )}
      {dialog === 'search' && <CommandDialog onPublish={() => setDialog('publish')} onClose={() => setDialog(null)} />}
      {dialog === 'copy' && <CopyDialog onClose={() => setDialog(null)} onCopy={(ids, patch) => state.applyTo(ids, patch, `Ayarlar ${ids.length} captive’e kopyalandı`)} />}
      {dialog === 'captive' && <NewCaptiveDialog fromId={copyFrom} onClose={() => setDialog(null)} onCreate={(name, fromId) => { state.addCaptive(name, fromId); setMethodId(null); openTab('sites'); }} />}
      {dialog === 'publish' && <PublishDialog findings={findings} onPublish={state.markPublished} onExport={exportJson} onClose={() => setDialog(null)} />}
    </StudioContext.Provider>
  );
}
