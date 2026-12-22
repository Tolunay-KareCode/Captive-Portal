import { useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Columns2,
  ImagePlus,
  Layers,
  Palette,
  Square,
  Type,
  Upload,
} from 'lucide-react';
import { BACKGROUND_ASSETS, FONT_FAMILY_MAP, THEME_PRESETS } from '../../data/presets';
import type {
  CardSurfaceStyle,
  CardTone,
  PortalConfig,
  PortalFontFamily,
  PortalLayoutMode,
  ThemePreset,
} from '../../types/portal';
import { evaluateContrast, getReadableTextColor } from '../../utils/contrast';
import { StudioSwitch } from '../ui/Controls';

interface DesignInspectorProps {
  config: PortalConfig;
  effectiveAccentColor: string;
  onUpdate: (patch: Partial<PortalConfig>) => void;
  onApplyPreset: (preset: ThemePreset) => void;
}

const ACCENT_SWATCHES = [
  '#FAFAFA',
  '#111113',
  '#9A6B2F',
  '#10B981',
  '#0F766E',
  '#B91C1C',
  '#2563EB',
  '#71717A',
];

export function DesignInspector({
  config,
  effectiveAccentColor,
  onUpdate,
  onApplyPreset,
}: DesignInspectorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const buttonTextColor = getReadableTextColor(effectiveAccentColor);
  const contrast = evaluateContrast(effectiveAccentColor, buttonTextColor);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdate({ customBackgroundUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Layout Architecture */}
      <section className="space-y-2">
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
          Yerleşim Mimarisi
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {([
            { id: 'split-editorial', label: 'Bölünmüş Editöryal', icon: Columns2 },
            { id: 'centered-monolith', label: 'Merkezi Monolit', icon: Square },
          ] as Array<{ id: PortalLayoutMode; label: string; icon: typeof Columns2 }>).map(
            (item) => {
              const Icon = item.icon;
              const active = config.layoutMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdate({ layoutMode: item.id })}
                  className={`h-9 px-2.5 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'border-[var(--np-primary-bg)] bg-[var(--np-soft-active)] text-[var(--np-text)]'
                      : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[var(--np-text-muted)] hover:border-[var(--np-border-strong)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            }
          )}
        </div>
      </section>

      {/* Theme Presets */}
      <section className="space-y-2 pt-3 border-t border-[var(--np-border)]">
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
          Hazır Temalar
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {THEME_PRESETS.map((preset) => {
            const active = config.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
                  active
                    ? 'border-[var(--np-primary-bg)] bg-[var(--np-soft-active)]'
                    : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:border-[var(--np-border-strong)]'
                }`}
              >
                <div className="flex items-center gap-1 mb-2">
                  {preset.swatch.map((color, idx) => (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border border-black/20 dark:border-white/15"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="text-[11px] font-semibold text-[var(--np-text)] leading-tight">
                  {preset.name}
                </div>
                <div className="text-[9.5px] text-[var(--np-text-subtle)] mt-0.5 line-clamp-1">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Brand Identity */}
      <section className="space-y-2.5 pt-3 border-t border-[var(--np-border)]">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
          <Type className="w-3 h-3" />
          Marka & Metinler
        </div>

        <div className="grid grid-cols-[1fr_68px] gap-2">
          <label className="space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">Marka Adı</span>
            <input
              type="text"
              value={config.brandName}
              onChange={(e) => onUpdate({ brandName: e.target.value })}
              className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">Monogram</span>
            <input
              type="text"
              maxLength={2}
              value={config.brandMonogram}
              onChange={(e) => onUpdate({ brandMonogram: e.target.value.toUpperCase() })}
              className="w-full h-8 px-2 text-center font-mono font-semibold rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-[10.5px] text-[var(--np-text-muted)]">Karşılama Başlığı</span>
          <input
            type="text"
            value={config.heading}
            onChange={(e) => onUpdate({ heading: e.target.value })}
            className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[10.5px] text-[var(--np-text-muted)]">Alt Açıklama</span>
          <textarea
            rows={2}
            value={config.subtitle}
            onChange={(e) => onUpdate({ subtitle: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)] resize-none"
          />
        </label>
      </section>

      {/* Background Gallery */}
      <section className="space-y-2.5 pt-3 border-t border-[var(--np-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
            <ImagePlus className="w-3 h-3" />
            Arka Plan Görseli
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--np-text)] hover:opacity-75 cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            Yükle
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {BACKGROUND_ASSETS.map((asset) => {
            const active =
              !config.customBackgroundUrl && config.backgroundId === asset.id;
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() =>
                  onUpdate({
                    backgroundId: asset.id,
                    customBackgroundUrl: '',
                  })
                }
                className={`group relative h-14 rounded-md overflow-hidden border transition cursor-pointer ${
                  active
                    ? 'border-[var(--np-primary-bg)] ring-1 ring-[var(--np-primary-bg)]'
                    : 'border-[var(--np-border)] hover:border-[var(--np-border-strong)]'
                }`}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: asset.url
                      ? `url("${asset.url}")`
                      : asset.previewGradient,
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <span className="absolute bottom-1 left-1.5 right-1 text-left text-[9px] font-medium text-white truncate">
                  {asset.label}
                </span>
              </button>
            );
          })}
        </div>

        <input
          type="url"
          value={config.customBackgroundUrl}
          onChange={(e) => onUpdate({ customBackgroundUrl: e.target.value })}
          placeholder="Özel görsel URL..."
          className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
        />

        <div className="grid grid-cols-2 gap-3 pt-0.5">
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px]">
              <span className="text-[var(--np-text-muted)]">Karartma</span>
              <span className="font-mono text-[var(--np-text)] tabular-nums">
                %{config.overlayOpacity}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={85}
              value={config.overlayOpacity}
              onChange={(e) => onUpdate({ overlayOpacity: Number(e.target.value) })}
              className="np-slider w-full"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px]">
              <span className="text-[var(--np-text-muted)]">Bulanıklık</span>
              <span className="font-mono text-[var(--np-text)] tabular-nums">
                {config.backgroundBlur}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={16}
              value={config.backgroundBlur}
              onChange={(e) => onUpdate({ backgroundBlur: Number(e.target.value) })}
              className="np-slider w-full"
            />
          </div>
        </div>
      </section>

      {/* Accent Color & Contrast */}
      <section className="space-y-2.5 pt-3 border-t border-[var(--np-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
            <Palette className="w-3 h-3" />
            Vurgu Rengi
          </div>
          <span className="font-mono text-[10px] text-[var(--np-text-muted)] uppercase">
            {config.accentColor}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {ACCENT_SWATCHES.map((hex) => {
            const active = config.accentColor.toLowerCase() === hex.toLowerCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => onUpdate({ accentColor: hex })}
                aria-label={`Renk ${hex}`}
                className={`w-6 h-6 rounded-full border transition cursor-pointer ${
                  active
                    ? 'scale-110 ring-2 ring-offset-2 ring-[var(--np-primary-bg)] ring-offset-[var(--np-surface)] border-white/50'
                    : 'border-black/20 dark:border-white/20 hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
          <input
            type="color"
            value={config.accentColor}
            onChange={(e) => onUpdate({ accentColor: e.target.value })}
            aria-label="Özel renk"
            className="w-6 h-6 rounded-md border border-[var(--np-border)] bg-transparent cursor-pointer"
          />
        </div>

        <div
          className={`px-2.5 py-2 rounded-md border flex items-center justify-between text-[10.5px] ${
            contrast.grade === 'FAIL'
              ? 'border-amber-500/35 bg-amber-500/[0.07] text-amber-500'
              : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[var(--np-text-muted)]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {contrast.grade === 'FAIL' ? (
              <AlertTriangle className="w-3 h-3" />
            ) : (
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            )}
            WCAG {contrast.label}
          </span>
          <span className="font-mono font-semibold tabular-nums text-[var(--np-text)]">
            {contrast.ratio}:1
          </span>
        </div>
      </section>

      {/* Surface, Tone, Radius & Font */}
      <section className="space-y-3 pt-3 border-t border-[var(--np-border)]">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
          <Layers className="w-3 h-3" />
          Yüzey & Tipografi
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {([
            { id: 'solid', label: 'Katı' },
            { id: 'elevated', label: 'Yükseltilmiş' },
            { id: 'glass', label: 'Cam' },
          ] as Array<{ id: CardSurfaceStyle; label: string }>).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onUpdate({ cardSurface: s.id })}
              className={`h-8 rounded-md border text-[11px] font-medium transition cursor-pointer ${
                config.cardSurface === s.id
                  ? 'border-[var(--np-primary-bg)] bg-[var(--np-soft-active)] text-[var(--np-text)]'
                  : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[var(--np-text-muted)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {([
            { id: 'dark', label: 'Koyu Yüzey' },
            { id: 'light', label: 'Açık Yüzey' },
          ] as Array<{ id: CardTone; label: string }>).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onUpdate({ cardTone: t.id })}
              className={`h-8 rounded-md border text-[11px] font-medium transition cursor-pointer ${
                config.cardTone === t.id
                  ? 'border-[var(--np-primary-bg)] bg-[var(--np-soft-active)] text-[var(--np-text)]'
                  : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[var(--np-text-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px]">
            <span className="text-[var(--np-text-muted)]">Köşe Yuvarlaklığı</span>
            <span className="font-mono text-[var(--np-text)] tabular-nums">
              {config.cardRadius}px
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={28}
            value={config.cardRadius}
            onChange={(e) => onUpdate({ cardRadius: Number(e.target.value) })}
            className="np-slider w-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(FONT_FAMILY_MAP) as PortalFontFamily[]).map((fontKey) => {
            const meta = FONT_FAMILY_MAP[fontKey];
            return (
              <button
                key={fontKey}
                type="button"
                onClick={() => onUpdate({ fontFamily: fontKey })}
                className={`p-2 rounded-md border text-left transition cursor-pointer ${
                  config.fontFamily === fontKey
                    ? 'border-[var(--np-primary-bg)] bg-[var(--np-soft-active)]'
                    : 'border-[var(--np-border)] bg-[var(--np-surface-elevated)]'
                }`}
              >
                <div
                  className="text-[11px] font-semibold text-[var(--np-text)] truncate"
                  style={{ fontFamily: meta.css }}
                >
                  {meta.label}
                </div>
                <div className="text-[9.5px] text-[var(--np-text-subtle)] mt-0.5">
                  {meta.sample}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Switches */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--np-border)]">
          <div className="flex items-center justify-between text-[11.5px] text-[var(--np-text)]">
            <span>Dil değiştirici (TR / EN)</span>
            <StudioSwitch
              size="sm"
              checked={config.showLanguageToggle}
              onChange={(v) => onUpdate({ showLanguageToggle: v })}
              ariaLabel="Dil değiştirici"
            />
          </div>
          <div className="flex items-center justify-between text-[11.5px] text-[var(--np-text)]">
            <span>5651 güvenlik alt bilgisi</span>
            <StudioSwitch
              size="sm"
              checked={config.showNetworkBadge}
              onChange={(v) => onUpdate({ showNetworkBadge: v })}
              ariaLabel="5651 alt bilgi"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
