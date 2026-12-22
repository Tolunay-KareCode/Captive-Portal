import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Palette, ShieldCheck } from 'lucide-react';
import { CaptivePortalView } from './components/portal/CaptivePortalView';
import { AuthSecurityInspector } from './components/studio/AuthSecurityInspector';
import { CommandPalette } from './components/studio/CommandPalette';
import { DesignInspector } from './components/studio/DesignInspector';
import { HolidayCalendarPanel } from './components/studio/HolidayCalendarPanel';
import { PreviewCanvas } from './components/studio/PreviewCanvas';
import { PublishModal } from './components/studio/PublishModal';
import { TopCommandBar } from './components/studio/TopCommandBar';
import { INITIAL_SITES } from './data/presets';
import type {
  AuthSettings,
  AuthStep,
  HolidayRule,
  PortalConfig,
  PreviewDevice,
  SiteProfile,
  StudioTab,
  ThemePreset,
} from './types/portal';
import {
  formatShortTurkishDate,
  resolveEffectivePortal,
  resolveHolidayForDate,
} from './utils/holidays';

const STORAGE_KEY = 'netpulse_captive_studio_v2';

function loadSavedSites(): SiteProfile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SITES;
    const parsed = JSON.parse(raw) as SiteProfile[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_SITES;
  } catch {
    return INITIAL_SITES;
  }
}

export default function App() {
  const [sites, setSites] = useState<SiteProfile[]>(loadSavedSites);
  const [activeSiteId, setActiveSiteId] = useState<string>(INITIAL_SITES[0].id);
  const [studioTab, setStudioTab] = useState<StudioTab>('design');
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [authStep, setAuthStep] = useState<AuthStep>('credentials');
  const [simulatedDate, setSimulatedDate] = useState<string>('2026-12-22');
  const [darkStudio, setDarkStudio] = useState<boolean>(true);
  const [fullscreenGuest, setFullscreenGuest] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [publishOpen, setPublishOpen] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkStudio) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkStudio]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
    } catch {
      // Ignore quota errors
    }
  }, [sites]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setPublishOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeSite = useMemo(
    () => sites.find((s) => s.id === activeSiteId) ?? sites[0],
    [sites, activeSiteId]
  );

  const holidayResolution = useMemo(
    () => resolveHolidayForDate(simulatedDate, activeSite.config.holidayRules),
    [simulatedDate, activeSite.config.holidayRules]
  );

  const effectivePortal = useMemo(
    () => resolveEffectivePortal(activeSite.config, holidayResolution.active),
    [activeSite.config, holidayResolution.active]
  );

  const updateActiveConfig = (patch: Partial<PortalConfig>) => {
    setSites((prev) =>
      prev.map((site) =>
        site.id === activeSite.id
          ? { ...site, config: { ...site.config, ...patch } }
          : site
      )
    );
    setHasUnsavedChanges(true);
  };

  const updateActiveAuth = (patch: Partial<AuthSettings>) => {
    setSites((prev) =>
      prev.map((site) =>
        site.id === activeSite.id
          ? {
              ...site,
              config: {
                ...site.config,
                auth: { ...site.config.auth, ...patch },
              },
            }
          : site
      )
    );
    setHasUnsavedChanges(true);
  };

  const applyPreset = (preset: ThemePreset) => {
    updateActiveConfig({
      presetId: preset.id,
      customBackgroundUrl: '',
      ...preset.values,
    });
  };

  const updateHolidayRule = (ruleId: string, patch: Partial<HolidayRule>) => {
    setSites((prev) =>
      prev.map((site) =>
        site.id === activeSite.id
          ? {
              ...site,
              config: {
                ...site.config,
                holidayRules: site.config.holidayRules.map((r) =>
                  r.id === ruleId ? { ...r, ...patch } : r
                ),
              },
            }
          : site
      )
    );
    setHasUnsavedChanges(true);
  };

  const addHolidayRule = (rule: HolidayRule) => {
    setSites((prev) =>
      prev.map((site) =>
        site.id === activeSite.id
          ? {
              ...site,
              config: {
                ...site.config,
                holidayRules: [...site.config.holidayRules, rule],
              },
            }
          : site
      )
    );
    setHasUnsavedChanges(true);
  };

  const deleteHolidayRule = (ruleId: string) => {
    setSites((prev) =>
      prev.map((site) =>
        site.id === activeSite.id
          ? {
              ...site,
              config: {
                ...site.config,
                holidayRules: site.config.holidayRules.filter((r) => r.id !== ruleId),
              },
            }
          : site
      )
    );
    setHasUnsavedChanges(true);
  };

  const handleResetSite = () => {
    const template = INITIAL_SITES.find((s) => s.id === activeSite.id);
    if (!template) return;
    setSites((prev) =>
      prev.map((s) =>
        s.id === activeSite.id
          ? {
              ...template,
              config: {
                ...template.config,
                auth: { ...template.config.auth },
                holidayRules: template.config.holidayRules.map((r) => ({ ...r })),
              },
            }
          : s
      )
    );
    setHasUnsavedChanges(false);
    setAuthStep('credentials');
    setSimulatedDate('2026-12-22');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      site: {
        code: activeSite.code,
        name: activeSite.name,
        ssid: activeSite.ssid,
        vlan: activeSite.vlan,
      },
      config: activeSite.config,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `netpulse-${activeSite.code.toLowerCase()}-portal.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSwitchTab = (tab: StudioTab) => {
    setStudioTab(tab);
    if (tab === 'calendar') {
      setPreviewDevice('iphone-cna');
    }
  };

  // Fullscreen Guest Experience
  if (fullscreenGuest) {
    return (
      <CaptivePortalView
        site={activeSite}
        config={activeSite.config}
        effective={effectivePortal}
        step={authStep}
        onStepChange={setAuthStep}
        variant="fullscreen"
        onExitFullscreen={() => setFullscreenGuest(false)}
        simulatedDateLabel={
          holidayResolution.active
            ? `${formatShortTurkishDate(simulatedDate)} · ${holidayResolution.active.shortName}`
            : formatShortTurkishDate(simulatedDate)
        }
      />
    );
  }

  const navItems: Array<{ id: StudioTab; label: string; icon: typeof Palette }> = [
    { id: 'design', label: 'Tasarım', icon: Palette },
    { id: 'auth', label: '5651', icon: ShieldCheck },
    { id: 'calendar', label: 'Takvim', icon: CalendarDays },
  ];

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--np-canvas)] text-[var(--np-text)]">
      <TopCommandBar
        sites={sites}
        activeSite={activeSite}
        onSelectSite={(id) => {
          setActiveSiteId(id);
          setAuthStep('credentials');
        }}
        simulatedDate={simulatedDate}
        onChangeSimulatedDate={setSimulatedDate}
        activeHoliday={
          activeSite.config.calendarAutomationEnabled
            ? holidayResolution.active
            : null
        }
        hasUnsavedChanges={hasUnsavedChanges}
        darkStudio={darkStudio}
        onToggleDarkStudio={() => setDarkStudio((v) => !v)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onEnterFullscreen={() => setFullscreenGuest(true)}
        onResetSite={handleResetSite}
        onOpenPublish={() => setPublishOpen(true)}
        onExportJson={handleExportJson}
      />

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Sleek 56px SD-WAN Vertical Rail */}
        <aside className="shrink-0 lg:w-[60px] border-b lg:border-b-0 lg:border-r border-[var(--np-border)] bg-[var(--np-surface)] flex lg:flex-col items-center justify-center lg:justify-start gap-1 p-1.5 lg:pt-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = studioTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                title={item.label}
                className={`w-20 lg:w-11 h-9 lg:h-11 rounded-lg flex flex-row lg:flex-col items-center justify-center gap-1 lg:gap-0.5 transition cursor-pointer ${
                  active
                    ? 'bg-[var(--np-soft-active)] text-[var(--np-text)] border border-[var(--np-border-strong)]'
                    : 'text-[var(--np-text-subtle)] hover:text-[var(--np-text)] hover:bg-[var(--np-surface-hover)] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] lg:text-[9px] font-medium tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace Switch */}
        {studioTab === 'calendar' ? (
          <div className="flex-1 min-w-0 min-h-0 flex flex-col lg:flex-row">
            {/* Spacious 60% Calendar Workspace */}
            <section className="flex-1 lg:flex-[1.35] min-w-0 min-h-0 border-b lg:border-b-0 lg:border-r border-[var(--np-border)] overflow-hidden">
              <HolidayCalendarPanel
                enabled={activeSite.config.calendarAutomationEnabled}
                onToggleEnabled={(enabled) =>
                  updateActiveConfig({ calendarAutomationEnabled: enabled })
                }
                rules={activeSite.config.holidayRules}
                simulatedDate={simulatedDate}
                onPreviewDate={(date) => setSimulatedDate(date)}
                onUpdateRule={updateHolidayRule}
                onAddRule={addHolidayRule}
                onDeleteRule={deleteHolidayRule}
              />
            </section>

            {/* Right 40% Live Phone Preview */}
            <div className="hidden lg:flex lg:w-[440px] xl:w-[490px] shrink-0 min-h-0">
              <PreviewCanvas
                site={activeSite}
                config={activeSite.config}
                effective={effectivePortal}
                device={previewDevice}
                onDeviceChange={setPreviewDevice}
                step={authStep}
                onStepChange={setAuthStep}
                simulatedDate={simulatedDate}
                activeHoliday={
                  activeSite.config.calendarAutomationEnabled
                    ? holidayResolution.active
                    : null
                }
                conflicts={holidayResolution.conflicts}
                compactStage
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 min-w-0 min-h-0 flex flex-col lg:flex-row">
            {/* Clean 348px Inspector Panel */}
            <section className="w-full lg:w-[348px] xl:w-[364px] shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--np-border)] bg-[var(--np-surface)] flex flex-col max-h-[42vh] lg:max-h-none">
              <div className="shrink-0 h-11 px-4 border-b border-[var(--np-border)] flex items-center justify-between">
                <h2 className="text-[12px] font-semibold text-[var(--np-text)]">
                  {studioTab === 'design' ? 'Portal Tasarımı' : 'Giriş & 5651 Ayarları'}
                </h2>
                <span className="text-[10px] font-mono text-[var(--np-text-subtle)]">
                  {activeSite.code}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {studioTab === 'design' ? (
                  <DesignInspector
                    config={activeSite.config}
                    effectiveAccentColor={effectivePortal.accentColor}
                    onUpdate={updateActiveConfig}
                    onApplyPreset={applyPreset}
                  />
                ) : (
                  <AuthSecurityInspector
                    auth={activeSite.config.auth}
                    onUpdateAuth={updateActiveAuth}
                  />
                )}
              </div>
            </section>

            {/* Expansive Live Preview Canvas */}
            <PreviewCanvas
              site={activeSite}
              config={activeSite.config}
              effective={effectivePortal}
              device={previewDevice}
              onDeviceChange={setPreviewDevice}
              step={authStep}
              onStepChange={setAuthStep}
              simulatedDate={simulatedDate}
              activeHoliday={
                activeSite.config.calendarAutomationEnabled
                  ? holidayResolution.active
                  : null
              }
              conflicts={holidayResolution.conflicts}
            />
          </div>
        )}
      </div>

      {/* Overlays */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        sites={sites}
        onSelectSite={(id) => {
          setActiveSiteId(id);
          setAuthStep('credentials');
        }}
        onChangeDate={setSimulatedDate}
        onChangeStep={setAuthStep}
        onEnterFullscreen={() => setFullscreenGuest(true)}
        onOpenPublish={() => setPublishOpen(true)}
        onExportJson={handleExportJson}
      />

      <PublishModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        site={activeSite}
        onCompletePublish={() => setHasUnsavedChanges(false)}
        onExportJson={handleExportJson}
      />
    </div>
  );
}
