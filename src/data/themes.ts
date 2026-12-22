import type { BackgroundAsset, PortalColors, PortalConfig, PortalLayout, ThemePreset } from '../types/portal';

/** Kendi fotoğrafı ve kendi renk geçişi, hazır görsellerle aynı listeden seçilir. */
export const PHOTO_BACKGROUND = 'custom';
export const GRADIENT_BACKGROUND = 'gradient';

const image = (id: string, label: string, file: string): BackgroundAsset => ({ id, label, url: `/backgrounds/${file}` });

export const BACKGROUND_ASSETS: BackgroundAsset[] = [
  image('luxury-hotel', 'Otel lobisi', 'bg-luxury-hotel.jpg'),
  image('obsidian-lobby', 'Cam bina', 'bg-sdwan-obsidian.jpg'),
  image('gun-batimi', 'Gün batımı', 'gun-batimi.svg'),
  image('sisli-orman', 'Sisli orman', 'sisli-orman.svg'),
  image('gece-sehri', 'Gece şehri', 'gece-sehri.svg'),
  image('kutup-isigi', 'Kutup ışığı', 'kutup-isigi.svg'),
  image('deniz', 'Deniz', 'deniz.svg'),
  image('topografya', 'Topografya', 'topografya.svg'),
  image('selcuklu', 'Selçuklu deseni', 'selcuklu.svg'),
  image('national-holiday', 'Millî bayram', 'bg-national-holiday.jpg'),
  image('religious-holiday', 'Dinî bayram', 'bg-religious-holiday.jpg'),
  image('november-10', '10 Kasım', 'bg-november-10.jpg'),
];

/** Hazır renk geçişleri; seçince iki renk de sonradan değiştirilebilir */
export const GRADIENTS: Array<{ label: string; colors: [string, string]; angle: number }> = [
  { label: 'Okyanus', colors: ['#0B486B', '#3AA6A0'], angle: 150 },
  { label: 'Şafak', colors: ['#F7B267', '#D9506B'], angle: 160 },
  { label: 'Orman', colors: ['#0F3D33', '#7FA66B'], angle: 145 },
  { label: 'Gece', colors: ['#0B1020', '#2B4066'], angle: 165 },
  { label: 'Kum', colors: ['#F6EBDC', '#D9BD97'], angle: 150 },
  { label: 'Karbon', colors: ['#0C0D10', '#2A2D34'], angle: 160 },
  { label: 'Kar', colors: ['#FFFFFF', '#E6EBF0'], angle: 180 },
];

const colors = (card: string, cardOpacity = 100): PortalColors => ({ card, cardOpacity, text: '', buttonText: '' });

/** Yerleşim → tema. Temanın `skin` değeri kabuğun çizimini, `values` başlangıç renklerini belirler. */
export const THEMES: ThemePreset[] = [
  {
    id: 'modern-captive', name: 'Modern Captive', description: 'Fotoğraf üstünde buzlu cam', layout: 'card', skin: 'glass',
    values: { backgroundId: 'luxury-hotel', overlayOpacity: 18, backgroundBlur: 0, accentColor: '#014A5D', cardRadius: 20, fontFamily: 'system', colors: colors('#FFFFFF', 62) },
  },
  {
    id: 'vitrin', name: 'Vitrin', description: 'Kartın içinde kapak görseli', layout: 'card', skin: 'cover',
    values: { backgroundId: 'deniz', overlayOpacity: 0, backgroundBlur: 0, accentColor: '#C8401A', cardRadius: 26, fontFamily: 'poppins', colors: colors('#FFFFFF') },
  },
  {
    id: 'monolith-glass', name: 'Kutup Işığı', description: 'Koyu cam, ışıklı kenar', layout: 'card', skin: 'aurora',
    values: { backgroundId: 'kutup-isigi', overlayOpacity: 8, backgroundBlur: 0, accentColor: '#2EE6B0', cardRadius: 24, fontFamily: 'space', colors: colors('#07161F', 62) },
  },
  {
    id: 'bilet', name: 'Biniş Kartı', description: 'Koparılan bilet biçiminde', layout: 'card', skin: 'ticket',
    values: { backgroundId: 'gun-batimi', overlayOpacity: 6, backgroundBlur: 0, accentColor: '#7A2848', cardRadius: 20, fontFamily: 'montserrat', colors: colors('#FFFAF3') },
  },
  {
    id: 'kurumsal', name: 'Kurumsal', description: 'Düz, ciddi ve ferah', layout: 'card', skin: 'panel',
    values: { backgroundId: 'topografya', overlayOpacity: 0, backgroundBlur: 0, accentColor: '#0F4C9A', cardRadius: 12, fontFamily: 'inter', colors: colors('#FFFFFF') },
  },
  {
    id: 'obsidian-enterprise', name: 'Obsidyen', description: 'Tam boy fotoğraf, koyu form', layout: 'split', skin: 'edge',
    values: { backgroundId: 'obsidian-lobby', overlayOpacity: 36, backgroundBlur: 0, accentColor: '#FAFAFA', cardRadius: 12, fontFamily: 'jakarta', colors: colors('#0C0D10') },
  },
  {
    id: 'bosphorus-hospitality', name: 'Kemer', description: 'Kemerli pencere, krem ve bronz', layout: 'split', skin: 'arch',
    values: { backgroundId: 'luxury-hotel', overlayOpacity: 22, backgroundBlur: 0, accentColor: '#9A6B2F', cardRadius: 10, fontFamily: 'playfair', colors: colors('#FAF5EB') },
  },
  {
    id: 'nordic-alabaster', name: 'Nordik', description: 'Yuvarlak çerçeve, bol boşluk', layout: 'split', skin: 'inset',
    values: { backgroundId: 'sisli-orman', overlayOpacity: 10, backgroundBlur: 0, accentColor: '#1F5C4E', cardRadius: 16, fontFamily: 'jakarta', colors: colors('#FFFFFF') },
  },
  {
    id: 'diyagonal', name: 'Diyagonal', description: 'Eğik kesim, canlı şerit', layout: 'split', skin: 'slant',
    values: { backgroundId: 'gece-sehri', overlayOpacity: 14, backgroundBlur: 0, accentColor: '#F2A93B', cardRadius: 8, fontFamily: 'space', colors: colors('#FFFFFF') },
  },
  {
    id: 'afis', name: 'Afiş', description: 'Dev yazı, tek renk zemin', layout: 'split', skin: 'poster',
    values: { backgroundId: 'selcuklu', overlayOpacity: 20, backgroundBlur: 0, accentColor: '#B8321F', cardRadius: 8, fontFamily: 'oswald', colors: colors('#FFFDF9') },
  },
];

export const LAYOUTS: Array<{ id: PortalLayout; label: string; hint: string }> = [
  { id: 'card', label: 'Ortada kart', hint: 'Form, zeminin üstünde bir kartta' },
  { id: 'split', label: 'Bölünmüş', hint: 'Bir yanda görsel, bir yanda form' },
];

export const findTheme = (id: string): ThemePreset => THEMES.find((theme) => theme.id === id) ?? THEMES[0];

/** Uygulanınca değişecek ayarlar. Yüklenen fotoğraf silinmez, arka plan listesinde kalır. */
export const themePatch = (theme: ThemePreset): Partial<PortalConfig> => ({ presetId: theme.id, ...structuredClone(theme.values) });

/** Seçili arka planın CSS karşılığı */
export function backgroundCss({ backgroundId, customBackgroundUrl, backgroundColors, backgroundAngle }: Pick<PortalConfig, 'backgroundId' | 'customBackgroundUrl' | 'backgroundColors' | 'backgroundAngle'>): string {
  if (backgroundId === GRADIENT_BACKGROUND) return `linear-gradient(${backgroundAngle}deg, ${backgroundColors.join(', ')})`;
  const url = backgroundId === PHOTO_BACKGROUND ? customBackgroundUrl.trim() : BACKGROUND_ASSETS.find((b) => b.id === backgroundId)?.url;
  // Tırnak ve ters bölü CSS'i bozar
  return url ? `url("${url.replace(/["\\\n]/g, encodeURIComponent)}")` : `linear-gradient(${backgroundAngle}deg, ${backgroundColors.join(', ')})`;
}
