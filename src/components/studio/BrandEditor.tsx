import { useRef, useState } from 'react';
import { Crop, ImagePlus, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { DEFAULT_BRAND_TEXT_STYLE, MAX_BRAND_LINES } from '../../data/presets';
import type { BrandLine, BrandTextStyle, PortalConfig } from '../../types/portal';
import { ColorField, FontSelect, PercentSlider } from '../ui/Controls';
import { useImageCropper } from './ImageCropper';

interface BrandEditorProps {
  config: PortalConfig;
  onUpdate: (patch: Partial<PortalConfig>) => void;
}

const iconButton = 'ks-ib ks-ib--line';

function StyledTextRow({
  label, text, style, autoFocus, onText, onStyle, onRemove,
}: {
  label: string;
  text: string;
  style: BrandTextStyle;
  autoFocus?: boolean;
  onText: (text: string) => void;
  onStyle: (style: BrandTextStyle) => void;
  onRemove?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const toggleClass = (active: boolean) =>
    `${iconButton} ${active ? '!border-[var(--np-primary-bg)] !bg-[var(--np-primary-soft)] !text-[var(--np-text)]' : ''}`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          aria-label={label}
          placeholder={label}
          maxLength={80}
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => onText(e.target.value)}
          className="ks-input flex-1"
        />
        <button type="button" title="Renk ve yazı tipi" aria-label={`${label}: renk ve yazı tipi`} aria-expanded={open} onClick={() => setOpen((v) => !v)} className={toggleClass(open)}>
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>
        {onRemove && (
          <button type="button" title="Sil" aria-label={`${label}: sil`} onClick={onRemove} className={iconButton}>
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {open && (
        <div className="p-3.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-elevated)] space-y-3">
          <ColorField label="Renk" value={style.color} fallback="#1D2433" onChange={(color) => onStyle({ ...style, color })} />
          <div className="flex items-center gap-1.5">
            <FontSelect label={`${label}: yazı tipi`} value={style.font} allowTheme onChange={(font) => onStyle({ ...style, font })} />
            <button type="button" aria-label="Kalın" aria-pressed={style.bold} onClick={() => onStyle({ ...style, bold: !style.bold })} className={`${toggleClass(style.bold)} font-bold`}>B</button>
            <button type="button" aria-label="İtalik" aria-pressed={style.italic} onClick={() => onStyle({ ...style, italic: !style.italic })} className={`${toggleClass(style.italic)} italic font-serif`}>I</button>
          </div>
          <PercentSlider label="Boyut" min={60} max={220} value={style.size} onChange={(size) => onStyle({ ...style, size })} />
        </div>
      )}
    </div>
  );
}

export function BrandEditor({ config, onUpdate }: BrandEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const logo = useImageCropper('logo', (brandLogoUrl) => onUpdate({ brandLogoUrl }));
  const [addedId, setAddedId] = useState<string | null>(null);
  const lines = config.brandLines;

  const updateLine = (id: string, patch: Partial<BrandLine>) =>
    onUpdate({ brandLines: lines.map((line) => (line.id === id ? { ...line, ...patch } : line)) });

  const addLine = () => {
    const id = Math.random().toString(36).slice(2);
    setAddedId(id);
    onUpdate({ brandLines: [...lines, { id, text: '', style: { ...DEFAULT_BRAND_TEXT_STYLE } }] });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <span className="ks-label">Logo</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={config.brandLogoUrl ? 'Logoyu değiştir' : 'Logo seç'}
            onClick={() => fileRef.current?.click()}
            className="flex-1 h-[88px] rounded-lg border border-dashed border-[var(--np-border-strong)] bg-zinc-400/20 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[var(--np-text)] cursor-pointer overflow-hidden p-2"
          >
            {config.brandLogoUrl ? (
              <img src={config.brandLogoUrl} alt="Seçili logo" className="max-w-full max-h-full object-contain" />
            ) : (
              <>
                <ImagePlus className="w-3.5 h-3.5" />
                Logo seç
              </>
            )}
          </button>
          {config.brandLogoUrl && (
            <div className="flex flex-col gap-1">
              <button type="button" title="Logoyu kırp" aria-label="Logoyu kırp" onClick={() => void logo.openCurrent(config.brandLogoUrl)} className={iconButton}>
                <Crop className="w-3.5 h-3.5" />
              </button>
              <button type="button" title="Logoyu kaldır" aria-label="Logoyu kaldır" onClick={() => onUpdate({ brandLogoUrl: '' })} className={iconButton}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void logo.openFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {logo.error && <p role="alert" className="ks-hint">{logo.error}</p>}
        {logo.cropper}
        {config.brandLogoUrl && (
          <PercentSlider label="Logo boyutu" min={40} max={180} value={config.brandLogoSize} onChange={(brandLogoSize) => onUpdate({ brandLogoSize })} />
        )}
      </div>

      <div className="space-y-1.5">
        <span className="ks-label">Marka adı</span>
        <StyledTextRow
          label="Marka adı"
          text={config.brandName}
          style={config.brandNameStyle}
          onText={(brandName) => onUpdate({ brandName })}
          onStyle={(brandNameStyle) => onUpdate({ brandNameStyle })}
        />
      </div>

      <div className="space-y-1.5">
        <div className="ks-label">
          <span>Marka altı yazılar</span>
          <span className="ml-auto tabular-nums">{lines.length}/{MAX_BRAND_LINES}</span>
        </div>
        {lines.map((line, index) => (
          <StyledTextRow
            key={line.id}
            label={`${index + 1}. yazı`}
            text={line.text}
            style={line.style}
            autoFocus={line.id === addedId}
            onText={(text) => updateLine(line.id, { text })}
            onStyle={(style) => updateLine(line.id, { style })}
            onRemove={() => onUpdate({ brandLines: lines.filter((l) => l.id !== line.id) })}
          />
        ))}
        {lines.length < MAX_BRAND_LINES && (
          <button type="button" onClick={addLine} className="ks-btn ks-btn--dashed">
            <Plus className="w-3.5 h-3.5" />
            Yazı ekle
          </button>
        )}
      </div>
    </div>
  );
}
