import { Monitor, ShieldCheck, Smartphone, Sparkles, Tablet, Wifi } from 'lucide-react';
import { CaptivePortalView } from '../portal/CaptivePortalView';
import type {
  AuthStep,
  EffectivePortalState,
  HolidayRule,
  PortalConfig,
  PreviewDevice,
  SiteProfile,
} from '../../types/portal';
import { evaluateContrast, getReadableTextColor } from '../../utils/contrast';
import { formatTurkishDate } from '../../utils/holidays';

interface PreviewCanvasProps {
  site: SiteProfile;
  config: PortalConfig;
  effective: EffectivePortalState;
  device: PreviewDevice;
  onDeviceChange: (device: PreviewDevice) => void;
  step: AuthStep;
  onStepChange: (step: AuthStep) => void;
  simulatedDate: string;
  activeHoliday: HolidayRule | null;
  conflicts: HolidayRule[];
  compactStage?: boolean;
}

export function PreviewCanvas({
  site,
  config,
  effective,
  device,
  onDeviceChange,
  step,
  onStepChange,
  simulatedDate,
  activeHoliday,
  conflicts,
  compactStage = false,
}: PreviewCanvasProps) {
  const buttonText = getReadableTextColor(effective.accentColor);
  const contrast = evaluateContrast(effective.accentColor, buttonText);
  const estPayloadKb = effective.backgroundUrl ? 168 : 28;

  return (
    <main className="flex-1 min-w-0 min-h-0 flex flex-col sdwan-grid-canvas relative overflow-hidden">
      {/* Toolbar */}
      <div className="shrink-0 h-11 px-4 border-b border-[var(--np-border)] bg-[var(--np-surface)]/85 backdrop-blur-md flex items-center justify-between gap-2">
        {/* Device Switcher */}
        <div className="inline-flex items-center rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] p-0.5">
          {([
            { id: 'iphone-cna', label: 'iPhone CNA', icon: Smartphone },
            { id: 'android', label: 'Android', icon: Tablet },
            { id: 'desktop', label: 'Masaüstü', icon: Monitor },
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = device === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onDeviceChange(item.id)}
                className={`h-6 px-2 rounded-[5px] text-[11px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-[var(--np-primary-bg)] text-[var(--np-primary-fg)]'
                    : 'text-[var(--np-text-muted)] hover:text-[var(--np-text)]'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span className={compactStage ? 'hidden xl:inline' : 'hidden sm:inline'}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Auth Step Quick Switcher */}
        <div className="inline-flex items-center rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] p-0.5">
          {([
            { id: 'credentials', label: '1. Giriş' },
            { id: 'otp', label: '2. SMS' },
            { id: 'connected', label: '3. Aktif' },
          ] as const).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onStepChange(s.id)}
              className={`h-6 px-2.5 rounded-[5px] text-[11px] font-medium transition cursor-pointer ${
                step === s.id
                  ? 'bg-[var(--np-soft-active)] text-[var(--np-text)] font-semibold'
                  : 'text-[var(--np-text-muted)] hover:text-[var(--np-text)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Active Date / Holiday Indicator */}
        {!compactStage && (
          <div className="hidden xl:flex items-center gap-2 text-[11px]">
            {config.calendarAutomationEnabled && activeHoliday ? (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/[0.08] text-amber-500 border border-amber-500/25 font-mono text-[10.5px]">
                <Sparkles className="w-3 h-3" />
                {activeHoliday.shortName}
                {conflicts.length > 1 && ` (+${conflicts.length - 1})`}
              </span>
            ) : (
              <span className="text-[var(--np-text-subtle)] font-mono text-[10.5px]">
                {formatTurkishDate(simulatedDate)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Live Preview Stage */}
      <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-4 sm:p-6">
        {device === 'iphone-cna' && (
          <div className="w-[375px] max-w-full rounded-[42px] border-[7px] border-[#1c1d22] bg-[#09090b] shadow-[0_32px_90px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col shrink-0 my-auto">
            {/* iOS Status Bar */}
            <div className="bg-[#0d0e11] text-white px-6 pt-2.5 pb-1 flex items-center justify-between text-[10.5px] font-semibold relative">
              <span className="tabular-nums">09:41</span>
              <div className="w-22 h-4.5 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2" />
              <div className="flex items-center gap-1.5 text-[10px]">
                <Wifi className="w-3 h-3" />
                <span>5G</span>
              </div>
            </div>
            {/* iOS Captive Network Assistant Header */}
            <div className="bg-[#15161a] border-b border-white/[0.08] px-4 py-1.5 flex items-center justify-between text-[11px]">
              <span className="text-sky-400 font-medium">Vazgeç</span>
              <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[165px]">
                {site.ssid}
              </span>
              <span className="text-zinc-500 font-mono text-[9.5px]">CNA</span>
            </div>
            <div className="h-[620px] w-full">
              <CaptivePortalView
                site={site}
                config={config}
                effective={effective}
                step={step}
                onStepChange={onStepChange}
                variant="mobile"
              />
            </div>
            <div className="bg-[#09090b] py-1.5 flex justify-center">
              <div className="w-24 h-1 rounded-full bg-white/25" />
            </div>
          </div>
        )}

        {device === 'android' && (
          <div className="w-[360px] max-w-full rounded-[24px] border-[6px] border-[#1f2026] bg-[#09090b] shadow-[0_28px_72px_rgba(0,0,0,0.48)] overflow-hidden flex flex-col shrink-0 my-auto">
            <div className="bg-[#141519] text-zinc-300 px-4 py-2 flex items-center justify-between text-[11px] border-b border-white/[0.08]">
              <span className="font-medium truncate">Oturum aç · {site.ssid}</span>
              <span className="font-mono text-[10px] text-zinc-500">⋮</span>
            </div>
            <div className="h-[600px] w-full">
              <CaptivePortalView
                site={site}
                config={config}
                effective={effective}
                step={step}
                onStepChange={onStepChange}
                variant="mobile"
              />
            </div>
          </div>
        )}

        {device === 'desktop' && (
          <div className="w-full max-w-[980px] h-full max-h-[640px] min-h-[520px] rounded-xl border border-[var(--np-border-strong)] bg-[#0c0d10] shadow-[0_32px_90px_rgba(0,0,0,0.42)] overflow-hidden flex flex-col">
            <div className="h-8 shrink-0 bg-[#141519] border-b border-white/[0.08] px-3 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
              </div>
              <div className="flex-1 max-w-[380px] h-5 rounded bg-black/40 border border-white/[0.08] px-2 flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 truncate">
                <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                portal.netpulse.local/{site.code.toLowerCase()}
              </div>
            </div>
            <div className="flex-1 min-h-0 w-full">
              <CaptivePortalView
                site={site}
                config={config}
                effective={effective}
                step={step}
                onStepChange={onStepChange}
                variant="desktop"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom SD-WAN Edge Telemetry Bar */}
      <div className="shrink-0 h-8 px-4 border-t border-[var(--np-border)] bg-[var(--np-surface)] flex items-center justify-between gap-4 overflow-x-auto text-[10.5px] font-mono text-[var(--np-text-subtle)]">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            5651 Log: Aktif
          </span>
          <span className="opacity-40">|</span>
          <span>
            Kontrast:{' '}
            <strong
              className={
                contrast.grade === 'FAIL'
                  ? 'text-amber-500 font-medium'
                  : 'text-[var(--np-text)] font-medium'
              }
            >
              {contrast.ratio}:1 ({contrast.grade})
            </strong>
          </span>
          <span className="opacity-40">|</span>
          <span className="tabular-nums">Tahmini Paket: ~{estPayloadKb} KB</span>
          <span className="opacity-40">|</span>
          <span>CNA 375px: Uyumlu</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 whitespace-nowrap tabular-nums">
          <span>{site.gatewayIp}</span>
          <span className="opacity-40">·</span>
          <span>VLAN {site.vlan}</span>
          <span className="opacity-40">·</span>
          <span className="text-emerald-500">{site.latencyMs}ms</span>
        </div>
      </div>
    </main>
  );
}
