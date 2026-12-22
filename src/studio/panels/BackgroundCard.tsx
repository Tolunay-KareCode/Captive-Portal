import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Crop, Trash2, Upload } from 'lucide-react';
import { useImageCropper } from '../../components/studio/ImageCropper';
import { ColorField, PercentSlider } from '../../components/ui/Controls';
import { BACKGROUND_ASSETS, findTheme, GRADIENT_BACKGROUND, GRADIENTS, PHOTO_BACKGROUND } from '../../data/themes';
import { useStudio } from '../StudioContext';
import { Card, Group, Note, Segmented } from '../ui';
import { SectionReset } from './SectionReset';

type Source = 'ready' | 'gradient' | 'photo';

const sourceOf = (backgroundId: string): Source => (backgroundId === PHOTO_BACKGROUND ? 'photo' : backgroundId === GRADIENT_BACKGROUND ? 'gradient' : 'ready');

export function BackgroundCard() {
  const { config, update } = useStudio();
  const { backgroundId, customBackgroundUrl, backgroundColors, backgroundAngle } = config;
  const fileRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<Source>(sourceOf(backgroundId));
  const [dragging, setDragging] = useState(false);
  useEffect(() => setSource(sourceOf(backgroundId)), [backgroundId]);
  const image = useImageCropper('background', (url) => update({ customBackgroundUrl: url, backgroundId: PHOTO_BACKGROUND }));

  const choose = (next: Source) => {
    setSource(next);
    if (next === 'gradient') update({ backgroundId: GRADIENT_BACKGROUND });
    if (next === 'photo' && customBackgroundUrl) update({ backgroundId: PHOTO_BACKGROUND });
  };
  const setColor = (index: 0 | 1, color: string) => update({ backgroundId: GRADIENT_BACKGROUND, backgroundColors: index ? [backgroundColors[0], color] : [color, backgroundColors[1]] });
  const swatches = { ['--ks-tile' as string]: '92px' } as CSSProperties;

  return (
    <Card title="Arka plan" aside={<SectionReset section="Arka plan" keys={['backgroundId', 'backgroundColors', 'backgroundAngle', 'overlayOpacity', 'backgroundBlur']} />}>
      <Segmented label="Arka plan türü" fill value={source} choices={[{ value: 'ready', label: 'Hazır görsel' }, { value: 'gradient', label: 'Renk geçişi' }, { value: 'photo', label: 'Kendi fotoğrafım' }]} onChange={choose} />

      {source === 'ready' && (
        <div className="ks-tiles" style={swatches} role="radiogroup" aria-label="Hazır görseller">
          {BACKGROUND_ASSETS.map((asset) => (
            <button key={asset.id} type="button" role="radio" aria-checked={backgroundId === asset.id} className="ks-swatch" onClick={() => update({ backgroundId: asset.id })}>
              <span style={{ backgroundImage: `url("${asset.url}")` }} />{asset.label}
            </button>
          ))}
        </div>
      )}

      {source === 'gradient' && (
        <>
          <div className="ks-tiles" style={swatches} role="radiogroup" aria-label="Hazır renk geçişleri">
            {GRADIENTS.map((g) => (
              <button key={g.label} type="button" role="radio" aria-checked={g.colors.join() === backgroundColors.join()} className="ks-swatch" onClick={() => update({ backgroundId: GRADIENT_BACKGROUND, backgroundColors: [...g.colors], backgroundAngle: g.angle })}>
                <span style={{ backgroundImage: `linear-gradient(${g.angle}deg, ${g.colors.join(', ')})` }} />{g.label}
              </button>
            ))}
          </div>
          <ColorField label="Başlangıç rengi" value={backgroundColors[0]} resetValue={backgroundColors[0]} fallback="#0B486B" onChange={(color) => setColor(0, color)} />
          <ColorField label="Bitiş rengi" value={backgroundColors[1]} resetValue={backgroundColors[1]} fallback="#3AA6A0" onChange={(color) => setColor(1, color)} />
          <PercentSlider label="Yön" unit="°" min={0} max={360} value={backgroundAngle} onChange={(angle) => update({ backgroundAngle: angle })} />
        </>
      )}

      {source === 'photo' && (
        <>
          <button
            type="button" className="ks-image" data-over={dragging || undefined} onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); void image.openFile(e.dataTransfer.files[0]); }}
          >
            {customBackgroundUrl ? <img src={customBackgroundUrl} alt="Yüklediğiniz arka plan" /> : <><Upload size={20} />Fotoğraf seçin veya buraya bırakın</>}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { void image.openFile(e.target.files?.[0]); e.target.value = ''; }} />
          {customBackgroundUrl && (
            <div className="ks-row">
              <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => fileRef.current?.click()}><Upload size={14} /> Değiştir</button>
              <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => void image.openCurrent(customBackgroundUrl)}><Crop size={14} /> Kırp</button>
              <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => update({ customBackgroundUrl: '', backgroundId: findTheme(config.presetId).values.backgroundId })}><Trash2 size={14} /> Kaldır</button>
            </div>
          )}
          {!customBackgroundUrl.startsWith('data:') && (
            <Group label="veya görsel adresi">
              <input className="ks-input" type="url" aria-label="Görsel adresi" placeholder="https://firma.com/lobi.jpg" value={customBackgroundUrl} onChange={(e) => update({ customBackgroundUrl: e.target.value, backgroundId: PHOTO_BACKGROUND })} />
            </Group>
          )}
          {image.error && <Note level="warning">{image.error}</Note>}
          {image.cropper}
        </>
      )}

      <div className="ks-two">
        <PercentSlider label="Karartma" min={0} max={85} value={config.overlayOpacity} onChange={(overlayOpacity) => update({ overlayOpacity })} />
        <PercentSlider label="Bulanıklık" unit="px" min={0} max={16} value={config.backgroundBlur} onChange={(backgroundBlur) => update({ backgroundBlur })} />
      </div>
    </Card>
  );
}
