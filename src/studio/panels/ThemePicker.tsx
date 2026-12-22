import { memo, useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Columns2, Square } from 'lucide-react';
import { enabledMethods } from '../../captive/flow';
import { PortalView } from '../../components/portal/PortalView';
import { findTheme, LAYOUTS, themePatch, THEMES } from '../../data/themes';
import type { PortalConfig, PortalLayout, SiteProfile, ThemePreset } from '../../types/portal';
import { resolveEffectivePortal } from '../../utils/holidays';
import { useStudio } from '../StudioContext';
import { Card, Group } from '../ui';

const LAYOUT_ICONS = { card: Square, split: Columns2 };
/** Küçük resimdeki sanal ekran; bölünmüş temalar yan yana görünecek kadar geniş */
const VIEW = { width: 860, height: 600 };
const ignore = () => undefined;

/** Temanın, sitenin kendi markası ve formuyla çizilmiş küçük hâli. Gerçek sayfanın aynısıdır, resim değildir. */
const ThemeThumb = memo(function ThemeThumb({ site, config, scale }: { site: SiteProfile; config: PortalConfig; scale: number }) {
  const effective = useMemo(() => resolveEffectivePortal(config, null), [config]);
  return (
    <span className="ks-thumb" style={{ height: VIEW.height * scale }} inert>
      <span style={{ ...VIEW, transform: `scale(${scale})` }}>
        <PortalView site={site} config={config} effective={effective} screen="entry" onScreenChange={ignore} methodId={config.methods[0]?.id ?? null} onMethodChange={ignore} moment={{ date: '2026-01-05', time: '12:00' }} />
      </span>
    </span>
  );
});

function ThemeTile({ theme, config, site, active, scale, onPick }: { theme: ThemePreset; config: PortalConfig; site: SiteProfile; active: boolean; scale: number; onPick: () => void }) {
  // Seçili tema, sizin değiştirdiğiniz renklerle görünür
  const shown = useMemo<PortalConfig>(() => ({
    ...config, ...(active ? {} : themePatch(theme)), methods: enabledMethods(config).slice(0, 1), campaigns: [], surveys: [], showLanguageToggle: false, showAccessibility: false,
  }), [config, active, theme]);
  return (
    // Küçük resmin içinde gerçek düğmeler var; seçme düğmesi onları sarmaz, üstlerini kaplar
    <div className="ks-theme">
      <ThemeThumb site={site} config={shown} scale={scale} />
      <button type="button" role="radio" aria-checked={active} onClick={onPick}><strong>{theme.name}</strong><small>{theme.description}</small></button>
    </div>
  );
}

export function ThemePicker() {
  const { site, config, updateWithUndo } = useStudio();
  const current = findTheme(config.presetId);
  const calm = useDeferredValue(config);
  const gridRef = useRef<HTMLDivElement>(null);
  const [tile, setTile] = useState(0);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      const first = gridRef.current?.firstElementChild;
      if (first) setTile(first.clientWidth);
    });
    observer.observe(gridRef.current!);
    return () => observer.disconnect();
  }, []);

  const apply = (theme: ThemePreset) => theme.id !== current.id && updateWithUndo(themePatch(theme), `${theme.name} teması uygulandı`);
  const pickLayout = (layout: PortalLayout) => layout !== current.layout && apply(THEMES.find((t) => t.layout === layout)!);

  return (
    <Card title="Yerleşim ve tema" hint="Önce yerleşimi, sonra temayı seçin">
      <div className="ks-layouts" role="radiogroup" aria-label="Yerleşim">
        {LAYOUTS.map(({ id, label, hint }) => {
          const Icon = LAYOUT_ICONS[id];
          return (
            <button key={id} type="button" role="radio" aria-checked={current.layout === id} onClick={() => pickLayout(id)}>
              <Icon size={20} /><span><strong>{label}</strong><small>{hint}</small></span>
            </button>
          );
        })}
      </div>
      <Group label={`${LAYOUTS.find((l) => l.id === current.layout)!.label} temaları`} hint="Tema; arka planı, renkleri ve yazı tipini birlikte değiştirir. Markanız ve formunuz aynı kalır.">
        <div className="ks-themes" role="radiogroup" aria-label="Tema" ref={gridRef}>
          {THEMES.filter((t) => t.layout === current.layout).map((theme) => (
            <ThemeTile key={theme.id} theme={theme} config={calm} site={site} active={theme.id === current.id} scale={tile / VIEW.width} onPick={() => apply(theme)} />
          ))}
        </div>
      </Group>
    </Card>
  );
}
