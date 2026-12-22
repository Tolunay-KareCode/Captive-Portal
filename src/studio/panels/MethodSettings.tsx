import { KeyRound } from 'lucide-react';
import type { SettingDefinition } from '../../captive/methods';
import type { SettingValue } from '../../captive/types';
import { StudioSwitch } from '../../components/ui/Controls';
import { CheckGroup, Note, NumberField, SelectField, TagField, TextField, Tiles } from '../ui';

interface SettingFieldProps {
  definition: SettingDefinition;
  value: SettingValue | undefined;
  onChange: (value: SettingValue) => void;
}

function SettingField({ definition: d, value, onChange }: SettingFieldProps) {
  switch (d.kind) {
    case 'text': return <TextField label={d.label} value={String(value ?? '')} placeholder={d.placeholder} mono={d.mono} hint={d.hint} onChange={onChange} />;
    case 'number': return <NumberField label={d.label} value={Number(value ?? d.value)} min={d.min} max={d.max} unit={d.unit} hint={d.hint} onChange={onChange} />;
    case 'list': return <TagField label={d.label} values={value as string[]} placeholder={d.placeholder} hint={d.hint} onChange={onChange} />;
    case 'many': return <CheckGroup label={d.label} values={value as string[]} choices={d.choices} hint={d.hint} onChange={onChange} />;
    case 'choice': return d.choices.length > 4
      ? <SelectField label={d.label} value={String(value)} choices={d.choices} hint={d.hint} onChange={onChange} />
      : <Tiles label={d.label} value={String(value)} choices={d.choices} hint={d.hint} min={130} onChange={onChange} />;
    case 'switch': return (
      <label className="ks-item" style={{ padding: 0 }}>
        <span className="ks-item-text"><strong>{d.label}</strong>{d.hint && <small>{d.hint}</small>}</span>
        <StudioSwitch checked={Boolean(value)} onChange={onChange} ariaLabel={d.label} />
      </label>
    );
    case 'secret': return (
      <Note><KeyRound size={13} style={{ display: 'inline', verticalAlign: -2 }} /> <strong>{d.label}</strong> burada yazılmaz. Sunucu bağlanınca şifreli kasaya girilir.</Note>
    );
  }
}

/** Yöntem tanımındaki ayarları çizer; yeni yöntem için burada kod yazılmaz. */
export function MethodSettings({ definitions, settings, onChange }: { definitions: SettingDefinition[]; settings: Record<string, SettingValue>; onChange: (key: string, value: SettingValue) => void }) {
  return definitions.filter((d) => !d.showIf || d.showIf(settings)).map((d) => (
    <SettingField key={d.key} definition={d} value={settings[d.key]} onChange={(value) => onChange(d.key, value)} />
  ));
}
