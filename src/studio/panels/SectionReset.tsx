import { ResetButton } from '../../components/ui/Controls';
import type { PortalConfig } from '../../types/portal';
import { useStudio } from '../StudioContext';

/** Yalnızca bölümde bir şey değişmişse görünür */
export function SectionReset({ section, keys }: { section: string; keys: Array<keyof PortalConfig> }) {
  const { config, defaults, updateWithUndo } = useStudio();
  if (keys.every((key) => JSON.stringify(config[key]) === JSON.stringify(defaults[key]))) return null;
  return <ResetButton label={`${section}: varsayılana dön`} onClick={() => updateWithUndo(Object.fromEntries(keys.map((key) => [key, defaults[key]])), `${section} varsayılana döndü`)} />;
}
