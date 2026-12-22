import {
  CalendarDays,
  Download,
  Eye,
  Monitor,
  Pencil,
  Redo2,
  RotateCcw,
  Smartphone,
  Undo2,
} from 'lucide-react';
import { QUICK_DATES } from '../data/defaults';
import type {
  AuthStep,
  EditorMode,
  HolidayRule,
  PreviewDevice,
} from '../types/builder';

interface TopBarProps {
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  device: PreviewDevice;
  onDeviceChange: (device: PreviewDevice) => void;
  step: AuthStep;
  onStepChange: (step: AuthStep) => void;
  simulatedDate: string;
  onChangeDate: (date: string) => void;
  activeHoliday: HolidayRule | null;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onExportJson: () => void;
}

export function TopBar({
  mode,
  onModeChange,
  device,
  onDeviceChange,
  step,
  onStepChange,
  simulatedDate,
  onChangeDate,
  activeHoliday,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onExportJson,
}: TopBarProps) {
  return (
    <header className="h-12 shrink-0 border-b border-white/[0.08] bg-[#141417] text-[#F4F3F0] px-3 sm:px-4 flex items-center justify-between gap-2 z-40">
      {/* Left: Brand + Undo/Redo */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#FAF9F6] text-[#141311] flex items-center justify-center font-serif font-semibold text-[13px]">
            A
          </div>
          <span className="hidden md:inline text-[12.5px] font-semibold tracking-tight">
            Aurelia <span className="text-zinc-500 font-normal">Builder</span>
          </span>
        </div>

        <span className="hidden sm:inline-block h-4 w-px bg-white/10" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Geri Al (⌘Z)"
            className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="İleri Al (⌘⇧Z)"
            className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center: Device + Step + Holiday Date Simulator */}
      <div className="flex items-center gap-2 overflow-x-auto">
        <div className="inline-flex rounded-md border border-white/[0.09] bg-[#1b1b20] p-0.5">
          {([
            { id: 'desktop', icon: Monitor, label: 'Masaüstü' },
            { id: 'mobile', icon: Smartphone, label: 'Mobil' },
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = device === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onDeviceChange(item.id)}
                className={`h-6 px-2 rounded text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer ${
                  active ? 'bg-white/14 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span className="hidden lg:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden sm:inline-flex rounded-md border border-white/[0.09] bg-[#1b1b20] p-0.5">
          {([
            { id: 'credentials', label: '1. Giriş' },
            { id: 'otp', label: '2. SMS' },
            { id: 'connected', label: '3. Aktif' },
          ] as const).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onStepChange(s.id)}
              className={`h-6 px-2 rounded text-[11px] font-medium transition cursor-pointer ${
                step === s.id
                  ? 'bg-white/14 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="hidden xl:flex items-center gap-1.5 rounded-md border border-white/[0.09] bg-[#1b1b20] pl-2 pr-1 h-7">
          <CalendarDays className="w-3.5 h-3.5 text-[#C99A49]" />
          <select
            value={simulatedDate}
            onChange={(e) => onChangeDate(e.target.value)}
            aria-label="Tarih Simülasyonu"
            className="bg-transparent text-[11px] text-zinc-200 outline-none cursor-pointer pr-1"
          >
            {QUICK_DATES.map((q) => (
              <option key={q.date} value={q.date} className="bg-[#18181c]">
                {q.label}
              </option>
            ))}
          </select>
          {activeHoliday && (
            <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono bg-[#C99A49]/20 text-[#E6C580]">
              Aktif
            </span>
          )}
        </div>
      </div>

      {/* Right: Edit/Preview Switch + Reset + Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="inline-flex rounded-md border border-white/[0.1] bg-[#1b1b20] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('edit')}
            className={`h-6 px-2.5 rounded text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer ${
              mode === 'edit'
                ? 'bg-[#FAF9F6] text-[#141311]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Pencil className="w-3 h-3" />
            <span className="hidden sm:inline">Düzenle</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('preview')}
            className={`h-6 px-2.5 rounded text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer ${
              mode === 'preview'
                ? 'bg-[#FAF9F6] text-[#141311]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">Önizle</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onReset}
          title="Varsayılan düzene sıfırla"
          className="h-7 w-7 rounded-md border border-white/[0.09] bg-[#1b1b20] hover:bg-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onExportJson}
          title="JSON Dışa Aktar"
          className="h-7 px-2.5 rounded-md bg-[#C99A49] hover:bg-[#d6a958] text-[#141311] text-[11px] font-semibold inline-flex items-center gap-1 transition cursor-pointer"
        >
          <Download className="w-3 h-3" />
          <span className="hidden md:inline">Dışa Aktar</span>
        </button>
      </div>
    </header>
  );
}
