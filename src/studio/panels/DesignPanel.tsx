import { isDarkColor, visibleAccent } from '../../components/portal/theme';
import { BrandEditor } from '../../components/studio/BrandEditor';
import { ColorField, FontSelect, PercentSlider } from '../../components/ui/Controls';
import { findTheme } from '../../data/themes';
import type { PortalColors } from '../../types/portal';
import { evaluateContrast, getReadableTextColor } from '../../utils/contrast';
import { useStudio } from '../StudioContext';
import { Card, Group, Note, Segmented, Sides, SwitchItem, TextField } from '../ui';
import { BackgroundCard } from './BackgroundCard';
import { SectionReset } from './SectionReset';
import { ThemePicker } from './ThemePicker';

const ACCENTS = ['#014A5D', '#0F4C9A', '#1F5C4E', '#10B981', '#2EE6B0', '#F2A93B', '#C8401A', '#B8321F', '#DB2777', '#7A2848', '#9A6B2F', '#111113', '#FAFAFA'];

function ColorsCard() {
  const { config, defaults, update, updateSection } = useStudio();
  const { colors, accentColor } = config;
  const { layout, skin } = findTheme(config.presetId);
  const setColors = (patch: Partial<PortalColors>) => updateSection('colors', patch);
  const accent = visibleAccent(accentColor, colors.card);
  const contrast = evaluateContrast(accent, colors.buttonText || getReadableTextColor(accent));
  return (
    <Card title="Renkler" aside={<SectionReset section="Renkler" keys={['accentColor', 'colors']} />}>
      <Group label="Ana renk" hint="Düğmeler, seçili kutular ve bağlantılar">
        <div className="ks-row">
          {ACCENTS.map((hex) => <button key={hex} type="button" className="ks-dot" aria-label={`Renk ${hex}`} aria-pressed={accentColor.toLowerCase() === hex.toLowerCase()} style={{ backgroundColor: hex }} onClick={() => update({ accentColor: hex })} />)}
          <input type="color" className="ks-color" aria-label="Özel renk" title="Başka renk seç" value={accentColor} onChange={(e) => update({ accentColor: e.target.value })} />
        </div>
      </Group>
      {accent !== accentColor && <Note level="warning">Ana renk zeminle neredeyse aynı, düğme görünmezdi. Yerine {isDarkColor(accent) ? 'koyu' : 'açık'} renk kullanılıyor.</Note>}
      {contrast.grade === 'FAIL' && <Note level="warning">Düğme yazısı zor okunuyor ({contrast.ratio}:1). Daha koyu veya daha açık bir renk seçin.</Note>}
      <ColorField label={layout === 'card' ? 'Kart zemini' : 'Form zemini'} value={colors.card} fallback="#FFFFFF" resetValue={defaults.colors.card} onChange={(card) => setColors({ card })} />
      <ColorField label="Yazılar" value={colors.text} fallback={isDarkColor(colors.card) ? '#F7F8FA' : '#1D2433'} onChange={(text) => setColors({ text })} />
      <ColorField label="Düğme yazısı" value={colors.buttonText} fallback={getReadableTextColor(accent)} onChange={(buttonText) => setColors({ buttonText })} />
      {layout === 'card' && skin !== 'ticket' && <PercentSlider label="Kart opaklığı" min={20} max={100} value={colors.cardOpacity} onChange={(cardOpacity) => setColors({ cardOpacity })} />}
    </Card>
  );
}

export function DesignPanel() {
  const { config, update, updateSection } = useStudio();
  const { form } = config;
  const { layout, skin } = findTheme(config.presetId);
  const setForm = (patch: Partial<typeof form>) => updateSection('form', patch);
  return (
    <Sides
      left={<>
        <ThemePicker />
        <BackgroundCard />
      </>}
      right={<>
        <ColorsCard />
        <Card title="Marka" hint="Logo, marka adı ve altındaki yazılar" aside={<SectionReset section="Marka" keys={['brandName', 'brandNameStyle', 'brandLogoUrl', 'brandLogoSize', 'brandLines', 'heading', 'subtitle']} />}>
          <BrandEditor config={config} onUpdate={update} />
          <Note>{'{lokasyon}'} yazdığınız yerde her lokasyonun kendi adı görünür.</Note>
          {skin !== 'glass' && <TextField label="Karşılama başlığı" value={config.heading} onChange={(heading) => update({ heading })} />}
          {skin !== 'glass' && <TextField label="Alt açıklama" value={config.subtitle} onChange={(subtitle) => update({ subtitle })} />}
        </Card>
        <Card title="Yazı tipi ve form" aside={<SectionReset section="Yazı tipi ve form" keys={['form', 'cardRadius', 'fontFamily']} />}>
          <Group label="Yazı tipi"><FontSelect label="Yazı tipi" value={config.fontFamily} onChange={(fontFamily) => update({ fontFamily })} /></Group>
          <PercentSlider label="Köşe yuvarlaklığı" unit="px" min={0} max={32} value={config.cardRadius} onChange={(cardRadius) => update({ cardRadius })} />
          <Group label="Düğme ve kutu şekli"><Segmented label="Düğme şekli" fill value={form.buttonShape} choices={[{ value: 'theme', label: 'Karta uygun' }, { value: 'pill', label: 'Yuvarlak' }, { value: 'square', label: 'Köşeli' }]} onChange={(buttonShape) => setForm({ buttonShape })} /></Group>
          <Group label="Alan adları"><Segmented label="Alan adları" fill value={form.labels} choices={[{ value: 'top', label: 'Kutunun üstünde' }, { value: 'inside', label: 'Kutunun içinde' }]} onChange={(labels) => setForm({ labels })} /></Group>
          <Group label="Boşluklar"><Segmented label="Boşluklar" fill value={form.density} choices={[{ value: 'comfortable', label: 'Ferah' }, { value: 'compact', label: 'Sıkı' }]} onChange={(density) => setForm({ density })} /></Group>
          {layout === 'card' && <Group label="Kartın yeri" hint="Bilgisayar ve tablette"><Segmented label="Kartın yeri" fill value={form.cardPosition} choices={[{ value: 'left', label: 'Sol' }, { value: 'center', label: 'Orta' }, { value: 'right', label: 'Sağ' }]} onChange={(cardPosition) => setForm({ cardPosition })} /></Group>}
        </Card>
        <Card title="Sayfadaki ekler" list>
          <SwitchItem label="Dil menüsü" hint="Birden fazla dil açıkken görünür" checked={config.showLanguageToggle} onChange={(showLanguageToggle) => update({ showLanguageToggle })} />
          <SwitchItem label="Erişilebilirlik menüsü" hint="Yüksek kontrast, büyük yazı, renk körlüğü" checked={config.showAccessibility} onChange={(showAccessibility) => update({ showAccessibility })} />
          <SwitchItem label="5651 alt bilgisi" hint="Formun altında ağ adı" checked={config.showNetworkBadge} onChange={(showNetworkBadge) => update({ showNetworkBadge })} />
          <SwitchItem label="Özel gün temaları" hint="Bayramlarda görünüm kendiliğinden değişir" checked={config.calendarAutomationEnabled} onChange={(calendarAutomationEnabled) => update({ calendarAutomationEnabled })} />
        </Card>
      </>}
    />
  );
}
