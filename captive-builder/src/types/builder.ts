export type BlockType =
  | 'brand-header'
  | 'holiday-banner'
  | 'heading'
  | 'credentials-form'
  | 'kvkk-consent'
  | 'cta-button'
  | 'promo-card'
  | 'divider'
  | 'spacer'
  | 'trust-footer';

export type TextAlign = 'left' | 'center' | 'right';
export type Atmosphere = 'day' | 'night';
export type FontPair = 'editorial' | 'modern' | 'geometric';
export type PreviewDevice = 'desktop' | 'mobile';
export type AuthStep = 'credentials' | 'otp' | 'connected';
export type EditorMode = 'edit' | 'preview';
export type SidebarTab = 'widgets' | 'inspector' | 'page';

export interface BlockProps {
  // Common styling
  align?: TextAlign;
  paddingY?: number;
  // brand-header
  brandName?: string;
  networkName?: string;
  showLangToggle?: boolean;
  // holiday-banner
  badgeText?: string;
  bannerTone?: 'accent' | 'subtle' | 'holiday';
  // heading
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  titleSize?: number;
  // credentials-form
  usernameLabel?: string;
  usernamePlaceholder?: string;
  passwordLabel?: string;
  passwordPlaceholder?: string;
  showDemoFill?: boolean;
  // kvkk-consent
  kvkkTitle?: string;
  kvkkSuffix?: string;
  kvkkBody?: string;
  showIys?: boolean;
  iysText?: string;
  // cta-button
  buttonText?: string;
  buttonRadius?: number;
  customBgColor?: string;
  // promo-card
  promoLabel?: string;
  promoTitle?: string;
  promoBody?: string;
  // divider
  dividerLabel?: string;
  // spacer
  spacerHeight?: number;
  // trust-footer
  footerText?: string;
}

export interface PortalBlock {
  id: string;
  type: BlockType;
  visible: boolean;
  props: BlockProps;
}

export interface HolidayRule {
  id: string;
  name: string;
  shortName: string;
  category: 'national' | 'religious' | 'memorial';
  startDate: string;
  endDate: string;
  enabled: boolean;
  priority: number;
  backgroundUrl: string;
  accentColor: string;
  badgeText: string;
  greetingTitle: string;
  greetingSubtitle: string;
  monochromeMode: boolean;
}

export interface PageStyle {
  atmosphere: Atmosphere;
  backgroundUrl: string;
  customBackgroundUrl: string;
  overlayOpacity: number;
  backgroundBlur: number;
  cardWidth: number;
  cardRadius: number;
  cardPadding: number;
  fontPair: FontPair;
  accentColor: string;
  calendarEnabled: boolean;
  holidayRules: HolidayRule[];
}

export interface BuilderDocument {
  blocks: PortalBlock[];
  page: PageStyle;
}

export interface WidgetDefinition {
  type: BlockType;
  label: string;
  description: string;
  singleton?: boolean;
  defaultProps: BlockProps;
}
