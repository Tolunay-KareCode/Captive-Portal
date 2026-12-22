import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Maximize2, Monitor, PartyPopper, RotateCcw, Smartphone, TabletSmartphone } from 'lucide-react';
import { enabledMethods, inBrowser, listScreens } from '../captive/flow';
import type { FlowContext } from '../captive/flow';
import { methodDefinition } from '../captive/methods';
import type { GuestScreen, MethodId } from '../captive/types';
import { PortalView } from '../components/portal/PortalView';
import { today } from '../components/ui/DateTime';
import { Popup } from '../components/ui/Popup';
import type { EffectivePortalState, HolidayRule, PortalConfig, PreviewDevice } from '../types/portal';
import { DEVICE_PLATFORM, DeviceBar } from './DeviceBar';
import { PreviewSite } from './PreviewSite';
import { PreviewMoment } from './PreviewMoment';
import { useStudio } from './StudioContext';

const SIZES: Record<PreviewDevice, { width: number; height: number }> = {
  'iphone-cna': { width: 411, height: 800 }, android: { width: 420, height: 800 }, desktop: { width: 1180, height: 760 },
};
const DEVICES = [
  { id: 'iphone-cna', label: 'iPhone', icon: Smartphone }, { id: 'android', label: 'Android', icon: TabletSmartphone }, { id: 'desktop', label: 'Bilgisayar', icon: Monitor },
] as const;

interface PreviewPaneProps {
  /** Önizlenen lokasyonda görünen hâli */
  config: PortalConfig;
  context: FlowContext;
  effective: EffectivePortalState;
  /** O tarihin özel günü; tasarım sekmesinde uygulanmaz ama haber verilir */
  holiday: HolidayRule | null;
  holidayPaused: boolean;
  device: PreviewDevice;
  onDevice: (device: PreviewDevice) => void;
  screen: GuestScreen;
  onScreen: (screen: GuestScreen) => void;
  onMethod: (id: MethodId) => void;
  onTime: (time: string) => void;
  runKey: number;
  onRestart: () => void;
  onFullscreen: () => void;
}

export function PreviewPane({ config, context, effective, holiday, holidayPaused, device, onDevice, screen, onScreen, onMethod, onTime, runKey, onRestart, onFullscreen }: PreviewPaneProps) {
  const { captive, site, usedBy, selectSite, previewMethod, setSimulatedDate } = useStudio();
  const own = usedBy(captive.id);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setStage({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(stageRef.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    stepsRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [screen]);

  const size = SIZES[device];
  const scale = Math.max(0, Math.min(1.15, (stage.width - 40) / size.width, (stage.height - 40) / size.height));
  const methods = enabledMethods(config);
  const method = methods.find((m) => m.id === previewMethod) ?? methods[0];
  const screens = listScreens(context, method);
  const pages = screens.filter((s) => s.group === 'Özel sayfalar');
  const page = pages.find((s) => s.id === screen);

  return (
    <aside className="ks-preview" aria-label="Canlı önizleme">
      <div className="ks-stage-bar">
        <div className="ks-seg" role="group" aria-label="Cihaz">
          {DEVICES.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={device === id} aria-label={label} title={label} onClick={() => onDevice(id)}><Icon size={16} /></button>)}
        </div>
        <div className="ks-steps" role="group" aria-label="Gösterilen ekran" ref={stepsRef}>
          {screens.filter((s) => s.group === 'Akış').map((s) => <button key={s.id} type="button" aria-current={s.id === screen ? 'step' : undefined} onClick={() => onScreen(s.id)}>{s.label}</button>)}
        </div>
        <Popup label="Özel sayfalar" align="end" width={210} className="ks-pages" trigger={<><span data-on={Boolean(page) || undefined}>{page?.label ?? 'Diğer'}</span><ChevronDown size={14} /></>}>
          {(close) => pages.map((s) => <button key={s.id} type="button" className="ks-menu" aria-current={s.id === screen || undefined} onClick={() => { onScreen(s.id); close(); }}><span>{s.label}</span></button>)}
        </Popup>
      </div>
      <div className="ks-stage" ref={stageRef}>
        <div className="ks-device" data-kind={device} style={{ ...size, transform: `translate(-50%, -50%) scale(${scale})` }}>
          <DeviceBar device={device} domain={screen === 'social-account' ? 'hesap giriş sayfası' : 'giris.wifi'} browser={inBrowser(method, screen)} online={screen === 'social-open' || screen === 'success'} />
          <div className="ks-device-screen">
            <PortalView
              key={`${site.id}-${runKey}`} site={site} config={config} effective={effective} screen={screen} onScreenChange={onScreen} methodId={method?.id ?? null} onMethodChange={onMethod} moment={context.moment} platform={DEVICE_PLATFORM[device]}
            />
          </div>
        </div>
      </div>
      {holiday && (
        <div className="ks-holiday" role="status">
          <PartyPopper size={16} style={{ color: holiday.accentColor }} />
          <span>{holidayPaused ? <><strong>{holiday.shortName}</strong> teması burada kapalı, kendi tasarımınızı görüyorsunuz.</> : <><strong>{holiday.shortName}</strong> teması açık. Arka plan ve ana renk o günden geliyor.</>}</span>
          <button type="button" className="ks-link" onClick={() => setSimulatedDate(today())}>Bugüne dön</button>
        </div>
      )}
      <div className="ks-stage-bar ks-stage-bar--foot">
        {methods.length > 1 && (
          <Popup label="Gösterilen yöntem" width={240} className="ks-moment-button" trigger={<span><small>Yöntem</small><strong>{method && methodDefinition(method.id).label}</strong></span>}>
            {(close) => methods.map((m) => <button key={m.id} type="button" className="ks-menu" aria-current={m.id === method?.id || undefined} onClick={() => { onMethod(m.id); onScreen('entry'); close(); }}><span>{methodDefinition(m.id).label}</span></button>)}
          </Popup>
        )}
        {own.length > 1 && <PreviewSite sites={own} site={site} onPick={selectSite} />}
        <PreviewMoment moment={context.moment} onTime={onTime} />
        <span className="ks-spacer" />
        <button type="button" className="ks-ib ks-ib--line" aria-label="Akışı baştan oynat" title="Baştan oynat" onClick={onRestart}><RotateCcw size={15} /></button>
        <button type="button" className="ks-ib ks-ib--line" aria-label="Tam ekran aç" title="Tam ekran" onClick={onFullscreen}><Maximize2 size={15} /></button>
      </div>
    </aside>
  );
}
