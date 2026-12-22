import type { CSSProperties } from 'react';
import { FONT_FAMILY_MAP } from '../../data/presets';
import type { EffectivePortalState, PortalConfig, PortalFontFamily } from '../../types/portal';
import { getContrastRatio, getReadableTextColor } from '../../utils/contrast';

/** Yalnızca başlıkta okunur kalan yazı tipleri; gövde metni düz yazı tipine geçer */
const DISPLAY_FONTS: PortalFontFamily[] = ['playfair', 'oswald', 'dancing'];

export const isDarkColor = (hex: string): boolean => getReadableTextColor(hex) === '#FFFFFF';

/** Vurgu rengi zeminle aynıysa düğme görünmez olur; okunur karşıt renge geçilir. */
export const visibleAccent = (accent: string, surface: string): string =>
  getContrastRatio(accent, surface) < 1.35 ? (isDarkColor(surface) ? '#FAFAFA' : '#111113') : accent;

/** Sayfanın bütün renkleri buradan gelir; ekranların hiçbirinde temaya özel kod yoktur. */
export function portalTheme(config: PortalConfig, effective: EffectivePortalState): CSSProperties {
  const { colors, fontFamily, cardRadius } = config;
  const dark = isDarkColor(colors.card);
  const accent = visibleAccent(effective.accentColor, colors.card);
  const radius = { theme: Math.min(14, Math.max(6, cardRadius)), pill: 999, square: 4 }[config.form.buttonShape];
  const variables: Record<`--${string}`, string | number> = {
    '--ac-primary': accent,
    '--ac-primary-text': colors.buttonText || getReadableTextColor(accent),
    '--ac-text': colors.text || (dark ? '#F7F8FA' : '#1D2433'),
    '--mc-card': colors.card,
    '--mc-card-opacity': `${colors.cardOpacity}%`,
    '--mc-radius': `${cardRadius}px`,
    '--mc-button-radius': `${radius}px`,
    '--mc-field-radius': `${Math.min(radius, 16)}px`,
    '--mc-logo-scale': config.brandLogoSize / 100,
    '--mc-heading': FONT_FAMILY_MAP[fontFamily].css,
    ...(dark && {
      '--mc-field': 'color-mix(in srgb, var(--mc-card) 91%, #fff)', '--mc-raised': 'color-mix(in srgb, var(--mc-card) 88%, #fff)', '--mc-chip': 'rgba(255,255,255,.06)',
      '--ac-ink': '#F7F8FA', '--ac-ink-muted': '#A9B1BD', '--ac-border': 'rgba(255,255,255,.16)',
      '--ac-danger': '#FCA5A5', '--mc-alert-bg': 'rgba(244,63,94,.14)', '--mc-alert-line': 'rgba(244,63,94,.35)',
    }),
  };
  return { ...variables, colorScheme: dark ? 'dark' : 'light', fontFamily: FONT_FAMILY_MAP[DISPLAY_FONTS.includes(fontFamily) ? 'jakarta' : fontFamily].css };
}
