import { useMemo, useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  Download,
  Maximize2,
  Radio,
  Search,
  Send,
  Smartphone,
} from 'lucide-react';
import { QUICK_SIMULATION_DATES } from '../../data/presets';
import type { AuthStep, SiteProfile } from '../../types/portal';

interface CommandItem {
  id: string;
  group: string;
  label: string;
  meta?: string;
  icon: typeof Radio;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  sites: SiteProfile[];
  onSelectSite: (id: string) => void;
  onChangeDate: (date: string) => void;
  onChangeStep: (step: AuthStep) => void;
  onEnterFullscreen: () => void;
  onOpenPublish: () => void;
  onExportJson: () => void;
}

export function CommandPalette({
  open,
  onClose,
  sites,
  onSelectSite,
  onChangeDate,
  onChangeStep,
  onEnterFullscreen,
  onOpenPublish,
  onExportJson,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      ...sites.map((s) => ({
        id: `site-${s.id}`,
        group: 'SD-WAN Lokasyonları',
        label: `${s.code} · ${s.name}`,
        meta: `${s.ssid} · VLAN ${s.vlan}`,
        icon: Radio,
        action: () => onSelectSite(s.id),
      })),
      ...QUICK_SIMULATION_DATES.map((d) => ({
        id: `date-${d.date}`,
        group: 'Takvim Simülasyonu',
        label: `Tarihe atla: ${d.label}`,
        meta: d.hint,
        icon: CalendarDays,
        action: () => onChangeDate(d.date),
      })),
      {
        id: 'step-credentials',
        group: 'Önizleme',
        label: 'Adım 1: Kullanıcı Adı & Şifre',
        icon: Smartphone,
        action: () => onChangeStep('credentials'),
      },
      {
        id: 'step-otp',
        group: 'Önizleme',
        label: 'Adım 2: SMS OTP Doğrulama',
        icon: Smartphone,
        action: () => onChangeStep('otp'),
      },
      {
        id: 'step-connected',
        group: 'Önizleme',
        label: 'Adım 3: Bağlantı Kuruldu Ekranı',
        icon: Smartphone,
        action: () => onChangeStep('connected'),
      },
      {
        id: 'action-fullscreen',
        group: 'İşlemler',
        label: 'Tam Ekran Misafir Modunu Aç',
        icon: Maximize2,
        action: onEnterFullscreen,
      },
      {
        id: 'action-publish',
        group: 'İşlemler',
        label: 'Portal Paketini Yayınla',
        icon: Send,
        action: onOpenPublish,
      },
      {
        id: 'action-export',
        group: 'İşlemler',
        label: 'JSON Yapılandırmasını İndir',
        icon: Download,
        action: onExportJson,
      },
    ];

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.meta?.toLowerCase().includes(q) ?? false)
    );
  }, [
    sites,
    query,
    onSelectSite,
    onChangeDate,
    onChangeStep,
    onEnterFullscreen,
    onOpenPublish,
    onExportJson,
  ]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.14 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] rounded-xl border border-[var(--np-border-strong)] bg-[var(--np-surface)] shadow-2xl overflow-hidden"
          >
            <div className="px-4 h-11 border-b border-[var(--np-border)] flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[var(--np-text-subtle)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Şube, özel gün, adım veya işlem ara..."
                className="flex-1 bg-transparent text-[12.5px] text-[var(--np-text)] placeholder:text-[var(--np-text-subtle)] outline-none"
              />
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--np-surface-elevated)] border border-[var(--np-border)] text-[9.5px] font-mono text-[var(--np-text-subtle)]">
                ESC
              </kbd>
            </div>
            <div className="max-h-[340px] overflow-y-auto p-1.5 space-y-0.5">
              {items.length === 0 ? (
                <div className="py-8 text-center text-[12px] text-[var(--np-text-subtle)]">
                  Eşleşen komut bulunamadı.
                </div>
              ) : (
                items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className="w-full px-3 py-2 rounded-lg hover:bg-[var(--np-surface-hover)] flex items-center justify-between gap-2 text-left transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-[var(--np-text-muted)] shrink-0" />
                        <span className="text-[12px] text-[var(--np-text)] truncate">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[var(--np-text-subtle)] shrink-0">
                        {item.meta ?? item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
