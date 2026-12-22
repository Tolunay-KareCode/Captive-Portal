import { useState, useRef, useEffect } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Command,
  Download,
  Maximize2,
  Moon,
  Radio,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { QUICK_SIMULATION_DATES } from '../../data/presets';
import type { HolidayRule, SiteProfile } from '../../types/portal';
import { formatShortTurkishDate } from '../../utils/holidays';

interface TopCommandBarProps {
  sites: SiteProfile[];
  activeSite: SiteProfile;
  onSelectSite: (siteId: string) => void;
  simulatedDate: string;
  onChangeSimulatedDate: (date: string) => void;
  activeHoliday: HolidayRule | null;
  hasUnsavedChanges: boolean;
  darkStudio: boolean;
  onToggleDarkStudio: () => void;
  onOpenCommandPalette: () => void;
  onEnterFullscreen: () => void;
  onResetSite: () => void;
  onOpenPublish: () => void;
  onExportJson: () => void;
}

export function TopCommandBar({
  sites,
  activeSite,
  onSelectSite,
  simulatedDate,
  onChangeSimulatedDate,
  activeHoliday,
  hasUnsavedChanges,
  darkStudio,
  onToggleDarkStudio,
  onOpenCommandPalette,
  onEnterFullscreen,
  onResetSite,
  onOpenPublish,
  onExportJson,
}: TopCommandBarProps) {
  const [siteOpen, setSiteOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const siteRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (siteRef.current && !siteRef.current.contains(e.target as Node)) {
        setSiteOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setDateOpen(false);
      }
    }
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="h-[52px] shrink-0 border-b border-[var(--np-border)] bg-[var(--np-surface)] px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
      {/* Left: Brand + Site Selector + Date Simulator */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-2 shrink-0 pr-1">
          <div className="w-6 h-6 rounded-md bg-[var(--np-primary-bg)] text-[var(--np-primary-fg)] flex items-center justify-center">
            <Radio className="w-3.5 h-3.5" />
          </div>
          <span className="hidden md:inline text-[12.5px] font-semibold tracking-tight text-[var(--np-text)]">
            NetPulse
            <span className="text-[var(--np-text-subtle)] font-normal ml-1.5">
              Portal Studio
            </span>
          </span>
        </div>

        <span className="hidden md:inline-block h-4 w-px bg-[var(--np-border)]" />

        {/* Site / SSID Selector */}
        <div className="relative" ref={siteRef}>
          <button
            type="button"
            onClick={() => setSiteOpen((v) => !v)}
            className="h-7 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] flex items-center gap-2 text-[11.5px] transition cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="font-mono font-semibold text-[var(--np-text)]">
              {activeSite.code}
            </span>
            <span className="hidden lg:inline text-[var(--np-text-muted)] truncate max-w-[120px]">
              {activeSite.ssid}
            </span>
            <span className="hidden xl:inline text-[10px] font-mono text-[var(--np-text-subtle)] tabular-nums">
              VLAN {activeSite.vlan}
            </span>
            <ChevronDown className="w-3 h-3 text-[var(--np-text-subtle)]" />
          </button>

          {siteOpen && (
            <div className="absolute left-0 top-9 w-[280px] rounded-xl border border-[var(--np-border-strong)] bg-[var(--np-surface)] shadow-2xl p-1.5 z-50">
              <div className="px-2 py-1 text-[10px] uppercase tracking-wider font-medium text-[var(--np-text-subtle)]">
                SD-WAN Lokasyon & SSID
              </div>
              {sites.map((site) => {
                const selected = site.id === activeSite.id;
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => {
                      onSelectSite(site.id);
                      setSiteOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg transition cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[var(--np-soft-active)] text-[var(--np-text)]'
                        : 'hover:bg-[var(--np-surface-hover)] text-[var(--np-text)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="font-mono text-[11px] font-semibold">
                          {site.code}
                        </span>
                        <span className="text-[11px] text-[var(--np-text-muted)] truncate">
                          {site.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--np-text-subtle)] mt-0.5 font-mono">
                        {site.ssid} · VLAN {site.vlan} · {site.activeClients} cihaz
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-500 tabular-nums shrink-0">
                      {site.latencyMs}ms
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Date Simulator */}
        <div className="relative" ref={dateRef}>
          <button
            type="button"
            onClick={() => setDateOpen((v) => !v)}
            className={`h-7 px-2.5 rounded-md border flex items-center gap-1.5 text-[11.5px] transition cursor-pointer ${
              activeHoliday
                ? 'border-amber-500/40 bg-amber-500/[0.08] text-[var(--np-text)]'
                : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] text-[var(--np-text)]'
            }`}
          >
            <CalendarDays
              className={`w-3.5 h-3.5 ${
                activeHoliday ? 'text-amber-500' : 'text-[var(--np-text-subtle)]'
              }`}
            />
            <span className="tabular-nums font-medium">
              {formatShortTurkishDate(simulatedDate)}
            </span>
            {activeHoliday && (
              <span className="hidden sm:inline text-[10px] font-mono text-amber-500">
                · {activeHoliday.shortName}
              </span>
            )}
            <ChevronDown className="w-3 h-3 text-[var(--np-text-subtle)]" />
          </button>

          {dateOpen && (
            <div className="absolute left-0 top-9 w-[256px] rounded-xl border border-[var(--np-border-strong)] bg-[var(--np-surface)] shadow-2xl p-2 z-50 space-y-2">
              <div className="space-y-1">
                <div className="px-1 text-[10px] uppercase tracking-wider font-medium text-[var(--np-text-subtle)]">
                  Tarih Simülatörü
                </div>
                <input
                  type="date"
                  value={simulatedDate}
                  onChange={(e) => {
                    if (e.target.value) onChangeSimulatedDate(e.target.value);
                  }}
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none"
                />
              </div>
              <div className="border-t border-[var(--np-border)] pt-1.5 space-y-0.5">
                {QUICK_SIMULATION_DATES.map((item) => (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => {
                      onChangeSimulatedDate(item.date);
                      setDateOpen(false);
                    }}
                    className={`w-full px-2 py-1.5 rounded-md text-left flex items-center justify-between text-[11px] transition cursor-pointer ${
                      simulatedDate === item.date
                        ? 'bg-[var(--np-soft-active)] text-[var(--np-text)] font-medium'
                        : 'hover:bg-[var(--np-surface-hover)] text-[var(--np-text)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] text-[var(--np-text-subtle)]">
                      {item.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Achromatic Precision Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {hasUnsavedChanges && (
          <span className="hidden xl:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-mono text-amber-500 border border-amber-500/25 bg-amber-500/[0.06] mr-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Taslak
          </span>
        )}

        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Komut Paleti (⌘K)"
          className="hidden sm:inline-flex h-7 px-2 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] items-center gap-1 text-[11px] text-[var(--np-text-muted)] transition cursor-pointer"
        >
          <Command className="w-3 h-3" />
          <span className="font-mono text-[10px]">K</span>
        </button>

        <button
          type="button"
          onClick={onToggleDarkStudio}
          title={darkStudio ? 'Açık Stüdyo Modu' : 'Koyu Stüdyo Modu'}
          className="h-7 w-7 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] flex items-center justify-center text-[var(--np-text-muted)] transition cursor-pointer"
        >
          {darkStudio ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={onEnterFullscreen}
          title="Tam Ekran Misafir Önizleme"
          className="h-7 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--np-text)] transition cursor-pointer"
        >
          <Maximize2 className="w-3 h-3" />
          <span className="hidden lg:inline">Misafir Modu</span>
        </button>

        <button
          type="button"
          onClick={onResetSite}
          title="Varsayılanlara Sıfırla"
          className="hidden md:flex h-7 w-7 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] items-center justify-center text-[var(--np-text-muted)] transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
        </button>

        <button
          type="button"
          onClick={onExportJson}
          title="JSON Dışa Aktar"
          className="hidden md:flex h-7 w-7 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] items-center justify-center text-[var(--np-text-muted)] transition cursor-pointer"
        >
          <Download className="w-3 h-3" />
        </button>

        <button
          type="button"
          onClick={onOpenPublish}
          className="h-7 px-3 rounded-md bg-[var(--np-primary-bg)] hover:bg-[var(--np-primary-hover)] text-[var(--np-primary-fg)] text-[11.5px] font-semibold transition cursor-pointer ml-0.5"
        >
          Yayınla
        </button>
      </div>
    </header>
  );
}
