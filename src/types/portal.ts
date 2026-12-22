import type { CaptiveSettings } from '../captive/types';

export type PreviewDevice = 'iphone-cna' | 'android' | 'desktop';
export type StudioTab =
  | 'overview' | 'sites' | 'login' | 'verification' | 'design' | 'surveys' | 'campaigns' | 'success' | 'consent' | 'network' | 'calendar';
export type PortalLayout = 'card' | 'split';
export type PortalSkin = 'glass' | 'cover' | 'aurora' | 'ticket' | 'panel' | 'edge' | 'arch' | 'inset' | 'slant' | 'poster';
export type PortalFontFamily =
  | 'jakarta'
  | 'space'
  | 'playfair'
  | 'system'
  | 'inter'
  | 'poppins'
  | 'montserrat'
  | 'roboto'
  | 'nunito'
  | 'lora'
  | 'oswald'
  | 'dancing';
export type HolidayCategory = 'national' | 'religious' | 'memorial' | 'campaign';
export type AmbianceEffect = 'none' | 'subtle-glow' | 'soft-particles';

export interface BackgroundAsset {
  id: string;
  label: string;
  url: string;
}

export interface HolidayRule {
  id: string;
  name: string;
  shortName: string;
  category: HolidayCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  enabled: boolean;
  priority: number;  // Lower number = higher priority
  backgroundUrl: string | null;
  accentColor: string;
  badgeText: string;
  greetingTitle: string;
  greetingSubtitle: string;
  monochromeMode: boolean;
  ambiance: AmbianceEffect;
  overlayOpacity: number;
  isCustom?: boolean;
}

/** Boş renk "otomatik" demektir: okunur olan seçilir */
export interface PortalColors {
  card: string; // Kartın veya formun zemini; koyuysa kutular da koyu olur
  cardOpacity: number; // 20..100, yalnızca ortada kart
  text: string;
  buttonText: string;
}

export interface BrandTextStyle {
  color: string; // Boşsa temanın rengi
  font: PortalFontFamily | ''; // Boşsa temanın yazı tipi
  size: number; // Temanın boyutuna göre yüzde
  bold: boolean;
  italic: boolean;
}

export interface BrandLine {
  id: string;
  text: string;
  style: BrandTextStyle;
}

/** Görünüm ayarları burada, çalışma ayarları CaptiveSettings içindedir. */
export interface PortalConfig extends CaptiveSettings {
  presetId: string; // data/themes.ts; yerleşim de temadan gelir
  brandName: string;
  brandNameStyle: BrandTextStyle;
  brandLogoUrl: string;
  brandLogoSize: number; // Temanın logo boyutuna göre yüzde
  brandLines: BrandLine[]; // En fazla MAX_BRAND_LINES
  heading: string;
  subtitle: string;
  backgroundId: string; // Hazır görsel, 'custom' (yüklenen fotoğraf) veya 'gradient'
  customBackgroundUrl: string;
  backgroundColors: [string, string];
  backgroundAngle: number;
  overlayOpacity: number; // 0..90
  backgroundBlur: number; // 0..20
  accentColor: string;
  colors: PortalColors;
  cardRadius: number; // 0..28
  fontFamily: PortalFontFamily;
  showLanguageToggle: boolean;
  showNetworkBadge: boolean;
  showAccessibility: boolean;
  calendarAutomationEnabled: boolean;
  holidayRules: HolidayRule[];
}

/** Bir kez hazırlanan, istenen sayıda lokasyona atanan sayfa */
export interface Captive {
  id: string;
  name: string;
  config: PortalConfig;
}

export interface SiteProfile {
  id: string;
  code: string;
  name: string;
  location: string;
  ssid: string;
  vlan: number;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  layout: PortalLayout;
  skin: PortalSkin;
  values: Pick<PortalConfig, 'backgroundId' | 'overlayOpacity' | 'backgroundBlur' | 'accentColor' | 'colors' | 'cardRadius' | 'fontFamily'>;
}

/** Tasarım + o günün özel gün kuralı */
export interface EffectivePortalState {
  background: string; // CSS background-image
  accentColor: string;
  overlayOpacity: number;
  monochromeMode: boolean;
  ambiance: AmbianceEffect;
  holidayBadge: string | null;
  holidayTitle: string | null;
  holidaySubtitle: string | null;
}

export interface HolidayResolution {
  active: HolidayRule | null;
  matches: HolidayRule[];
  conflicts: HolidayRule[];
}
