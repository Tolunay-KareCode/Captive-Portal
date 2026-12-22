export type PreviewDevice = 'iphone-cna' | 'android' | 'desktop';
export type AuthStep = 'credentials' | 'otp' | 'connected';
export type StudioTab = 'design' | 'auth' | 'calendar';
export type CardSurfaceStyle = 'glass' | 'solid' | 'elevated';
export type CardTone = 'dark' | 'light';
export type PortalLayoutMode = 'split-editorial' | 'centered-monolith';
export type PortalFontFamily = 'jakarta' | 'space' | 'playfair' | 'system';
export type HolidayCategory = 'national' | 'religious' | 'memorial' | 'campaign';
export type AmbianceEffect = 'none' | 'subtle-glow' | 'soft-particles';

export interface BackgroundAsset {
  id: string;
  label: string;
  description: string;
  url: string | null;
  previewGradient: string;
  suggestedTone: CardTone;
}

export interface AuthSettings {
  usernameLabel: string;
  usernamePlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  submitLabel: string;
  otpHeading: string;
  otpSubtitle: string;
  otpVerifyLabel: string;
  otpMaskedPhone: string;
  otpExpirySeconds: number;
  demoUsername: string;
  demoPassword: string;
  sessionDurationMinutes: number;
  bandwidthLimitMbps: number;
  redirectUrl: string;
  enableMarketingConsent: boolean;
  marketingConsentText: string;
  kvkkTitle: string;
  kvkkSummaryText: string;
  kvkkFullText: string;
  successHeading: string;
  successMessage: string;
  successCtaLabel: string;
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

export interface PortalConfig {
  presetId: string;
  layoutMode: PortalLayoutMode;
  brandName: string;
  brandMonogram: string;
  heading: string;
  subtitle: string;
  backgroundId: string;
  customBackgroundUrl: string;
  overlayOpacity: number; // 0..90
  backgroundBlur: number; // 0..20
  accentColor: string;
  cardSurface: CardSurfaceStyle;
  cardTone: CardTone;
  cardRadius: number; // 0..28
  fontFamily: PortalFontFamily;
  showLanguageToggle: boolean;
  showNetworkBadge: boolean;
  calendarAutomationEnabled: boolean;
  auth: AuthSettings;
  holidayRules: HolidayRule[];
}

export interface SiteProfile {
  id: string;
  code: string;
  name: string;
  location: string;
  ssid: string;
  vlan: number;
  latencyMs: number;
  gatewayIp: string;
  assignedSubnet: string;
  activeClients: number;
  status: 'online' | 'degraded';
  config: PortalConfig;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  swatch: string[];
  values: Partial<
    Pick<
      PortalConfig,
      | 'layoutMode'
      | 'backgroundId'
      | 'overlayOpacity'
      | 'backgroundBlur'
      | 'accentColor'
      | 'cardSurface'
      | 'cardTone'
      | 'cardRadius'
      | 'fontFamily'
    >
  >;
}

export interface EffectivePortalState {
  backgroundUrl: string | null;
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
