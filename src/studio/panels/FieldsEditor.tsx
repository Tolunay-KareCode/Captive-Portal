import { useState } from 'react';
import { Lock, Plus, Trash2, X } from 'lucide-react';
import { BIRTH_FORMATS, birthInfo, DEFAULT_AGE_RANGES } from '../../captive/birth';
import { createField, FIELD_CATALOG, fieldDefinition, fieldTextKey } from '../../captive/fields';
import type { FieldGroup } from '../../captive/fields';
import { stockText } from '../../captive/i18n';
import { setText } from '../../captive/localized';
import { isCoreField } from '../../captive/methods';
import type { BirthInput, CustomKind, FieldConfig, FieldOptions, FieldType, MethodConfig } from '../../captive/types';
import { StudioSwitch } from '../../components/ui/Controls';
import { MethodIcon } from '../../components/ui/icons';
import { useStudio } from '../StudioContext';
import { CheckGroup, Dialog, Group, IconBox, LocalizedField, Note, NumberField, orderBy, Segmented, SortableList, SwitchItem, TagField, Tiles } from '../ui';

const FIELD_ICONS: Partial<Record<FieldType, string>> = {
  firstName: 'user', lastName: 'user', fullName: 'user', username: 'user', phone: 'phone', email: 'mail', sponsorEmail: 'mail', tckn: 'id', identity: 'id', passport: 'passport', birth: 'birth',
  gender: 'gender', company: 'building', department: 'building', room: 'bed', pnr: 'plane', code: 'ticket', voucher: 'ticket', password: 'key', secretKey: 'key', plate: 'car', memberNo: 'badge', loyaltyNo: 'badge',
  host: 'handshake', reference: 'userCheck', city: 'pin',
};
const CUSTOM_KINDS: Array<{ value: CustomKind; label: string }> = [
  { value: 'text', label: 'Kısa yazı' }, { value: 'textarea', label: 'Uzun yazı' }, { value: 'number', label: 'Sayı' }, { value: 'date', label: 'Tarih' },
  { value: 'select', label: 'Açılır liste' }, { value: 'radio', label: 'Tek seçim' }, { value: 'multi', label: 'Çoklu seçim' }, { value: 'checkbox', label: 'Onay kutusu' },
];
const WITH_CHOICES: CustomKind[] = ['select', 'radio', 'multi'];
const FIELD_GROUPS: FieldGroup[] = ['Kişi', 'İletişim', 'Kimlik', 'Kurum ve ziyaret', 'Kod', 'Diğer'];

export const FieldIcon = ({ type }: { type: FieldType }) => <MethodIcon name={FIELD_ICONS[type] ?? 'text'} size={16} />;

function BirthOptions({ options, onChange }: { options: FieldOptions; onChange: (patch: FieldOptions) => void }) {
  const format = options.birthFormat ?? 'year';
  const inputs: Array<{ value: BirthInput; label: string }> = [
    { value: 'selects', label: 'Listeden seçer' }, { value: 'typed', label: 'Yazar' }, ...(format === 'full' ? [{ value: 'picker' as const, label: 'Takvimden seçer' }] : []),
  ];
  return (
    <>
      <Tiles
        label="Doğum bilgisi nasıl sorulsun?" value={format} min={120}
        choices={BIRTH_FORMATS.map((f) => ({ value: f.id, label: f.label, hint: `Örnek: ${f.sample}` }))}
        onChange={(birthFormat) => onChange({ birthFormat, birthInput: birthFormat !== 'full' && options.birthInput === 'picker' ? 'selects' : options.birthInput })}
      />
      {birthInfo(format).parts.length > 0 && (
        <Group label="Misafir nasıl girsin?"><Segmented label="Doğum bilgisi girişi" value={options.birthInput ?? 'selects'} choices={inputs} onChange={(birthInput) => onChange({ birthInput })} fill /></Group>
      )}
      {format === 'ageRange' && <TagField label="Yaş aralıkları" values={options.ageRanges ?? DEFAULT_AGE_RANGES} placeholder="25-34" onChange={(ageRanges) => onChange({ ageRanges })} />}
      {format !== 'dayMonth' && <NumberField label="En küçük yaş" value={options.minAge ?? 0} min={0} max={99} unit="yaş" zeroLabel="sınır yok" onChange={(minAge) => onChange({ minAge })} />}
    </>
  );
}

function ChoicesEditor({ options, onChange }: { options: FieldOptions; onChange: (patch: FieldOptions) => void }) {
  const { contentLang } = useStudio();
  const choices = options.choices ?? [];
  const change = (index: number, text: string) => onChange({ choices: choices.map((c, i) => (i === index ? setText(c, contentLang, text) : c)) });
  return (
    <Group label="Seçenekler">
      <div className="ks-col" style={{ gap: 8 }}>
        {choices.map((choice, i) => (
          <span key={i} className="ks-row" style={{ flexWrap: 'nowrap' }}>
            <input className="ks-input" aria-label={`${i + 1}. seçenek`} placeholder={choice.tr || `${i + 1}. seçenek`} value={choice[contentLang] ?? ''} onChange={(e) => change(i, e.target.value)} />
            <button type="button" className="ks-ib ks-ib--danger" aria-label={`${i + 1}. seçeneği sil`} onClick={() => onChange({ choices: choices.filter((_, x) => x !== i) })}><X size={15} /></button>
          </span>
        ))}
        <button type="button" className="ks-btn ks-btn--dashed ks-btn--small" onClick={() => onChange({ choices: [...choices, {}] })}><Plus size={14} /> Seçenek ekle</button>
      </div>
    </Group>
  );
}

function TypeOptions({ field, onChange }: { field: FieldConfig; onChange: (patch: FieldOptions) => void }) {
  const { options } = field;
  switch (field.type) {
    case 'birth': return <BirthOptions options={options} onChange={onChange} />;
    case 'gender': return (
      <>
        <CheckGroup label="Seçenekler" values={options.genderChoices ?? []} onChange={(genderChoices) => genderChoices.length && onChange({ genderChoices })}
          choices={[{ value: 'female', label: 'Kadın' }, { value: 'male', label: 'Erkek' }, { value: 'other', label: 'Diğer' }, { value: 'unspecified', label: 'Belirtmek istemiyorum' }]} />
        <Group label="Görünüm"><Segmented label="Cinsiyet görünümü" fill value={options.genderStyle ?? 'select'} choices={[{ value: 'select', label: 'Açılır liste' }, { value: 'buttons', label: 'Düğmeler' }]} onChange={(genderStyle) => onChange({ genderStyle })} /></Group>
      </>
    );
    case 'phone': return (
      <Group label="Kabul edilen numaralar"><Segmented label="Kabul edilen numaralar" fill value={options.phoneCountries ?? 'all'} choices={[{ value: 'all', label: 'Tüm ülkeler' }, { value: 'tr', label: 'Sadece Türkiye' }]} onChange={(phoneCountries) => onChange({ phoneCountries })} /></Group>
    );
    case 'email':
    case 'sponsorEmail': return <TagField label="İzinli alan adları" values={options.allowedDomains ?? []} placeholder="firma.com" hint="Boşsa her e-posta kabul edilir" onChange={(allowedDomains) => onChange({ allowedDomains })} />;
    case 'firstName':
    case 'lastName':
    case 'fullName': return <SwitchItem label="Uydurma adları reddet" hint="asdf, test, aaaa gibi" checked={Boolean(options.rejectFakeNames)} onChange={(rejectFakeNames) => onChange({ rejectFakeNames })} />;
    case 'custom': return (
      <>
        <Tiles label="Alan türü" min={110} value={options.customKind ?? 'text'} choices={CUSTOM_KINDS} onChange={(customKind) => onChange({ customKind, choices: WITH_CHOICES.includes(customKind) && !options.choices?.length ? [{ tr: 'Seçenek 1' }, { tr: 'Seçenek 2' }] : options.choices })} />
        {WITH_CHOICES.includes(options.customKind ?? 'text') && <ChoicesEditor options={options} onChange={onChange} />}
      </>
    );
    default: return null;
  }
}

function AddFieldDialog({ method, onAdd, onClose }: { method: MethodConfig; onAdd: (type: FieldType) => void; onClose: () => void }) {
  const available = FIELD_CATALOG.filter((f) => !f.system && (f.repeatable || !method.fields.some((x) => x.type === f.type)));
  return (
    <Dialog title="Alan ekle" hint="Forma eklemek istediğiniz bilgiyi seçin" width={760} onClose={onClose}>
      {FIELD_GROUPS.map((group) => {
        const fields = available.filter((f) => f.group === group);
        return fields.length > 0 && (
          <Group key={group} label={group}>
            <div className="ks-tiles">
              {fields.map((f) => (
                <button key={f.type} type="button" className="ks-tile" onClick={() => onAdd(f.type)}>
                  <span className="ks-icon"><FieldIcon type={f.type} /></span><strong>{f.label}</strong>{f.hint && <small>{f.hint}</small>}
                </button>
              ))}
            </div>
          </Group>
        );
      })}
    </Dialog>
  );
}

export function FieldsEditor({ method, onChange }: { method: MethodConfig; onChange: (fields: FieldConfig[]) => void }) {
  const { contentLang } = useStudio();
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const { fields } = method;
  const patch = (id: string, change: Partial<FieldConfig>) => onChange(fields.map((f) => (f.id === id ? { ...f, ...change } : f)));

  return (
    <>
      <SortableList
        onOrder={(ids) => onChange(orderBy(fields, ids))}
        items={fields.map((field) => {
          const definition = fieldDefinition(field.type);
          const core = isCoreField(method, field);
          const title = field.label.tr || definition.label;
          const ready = stockText(contentLang, fieldTextKey(field));
          return {
            id: field.id,
            icon: <IconBox><FieldIcon type={field.type} /></IconBox>,
            title,
            hint: field.type === 'birth' ? birthInfo(field.options.birthFormat).label : field.type === 'custom' ? CUSTOM_KINDS.find((k) => k.value === field.options.customKind)?.label : undefined,
            badge: field.required ? <span className="ks-badge ks-badge--indigo">Zorunlu</span> : <span className="ks-badge ks-badge--slate">İsteğe bağlı</span>,
            open: openId === field.id,
            onClick: () => setOpenId(openId === field.id ? null : field.id),
            actions: core
              ? <span className="ks-ib" title="Bu yöntem bu alan olmadan çalışmaz" style={{ pointerEvents: 'auto', cursor: 'help' }}><Lock size={14} /></span>
              : <button type="button" className="ks-ib ks-ib--danger" aria-label={`${title} alanını kaldır`} title="Kaldır" onClick={() => onChange(fields.filter((f) => f.id !== field.id))}><Trash2 size={15} /></button>,
            body: (
              <>
                <TypeOptions field={field} onChange={(options) => patch(field.id, { options: { ...field.options, ...options } })} />
                {!core && (
                  <label className="ks-item" style={{ padding: 0 }}>
                    <span className="ks-item-text"><strong>Zorunlu</strong><small>Boş bırakılırsa form gönderilmez</small></span>
                    <StudioSwitch checked={field.required} onChange={(required) => patch(field.id, { required })} ariaLabel="Zorunlu" />
                  </label>
                )}
                <Group label="Genişlik"><Segmented label="Alan genişliği" fill value={field.width} choices={[{ value: 'full', label: 'Tam satır' }, { value: 'half', label: 'Yarım satır' }]} onChange={(width) => patch(field.id, { width })} /></Group>
                <LocalizedField label="Etiket" value={field.label} ready={field.type === 'custom' ? 'Alanın adı' : ready} onChange={(label) => patch(field.id, { label })} />
                <LocalizedField label="Kutunun içindeki örnek" value={field.placeholder} ready={definition.placeholderKey ? stockText(contentLang, definition.placeholderKey) : ''} onChange={(placeholder) => patch(field.id, { placeholder })} />
                <LocalizedField label="Yardım yazısı" value={field.help} ready="Alanın altında görünür" onChange={(help) => patch(field.id, { help })} />
              </>
            ),
          };
        })}
      />
      {!fields.length && <Note>Bu yöntem bilgi istemiyor. İsterseniz alan ekleyebilirsiniz.</Note>}
      <button type="button" className="ks-btn ks-btn--dashed" onClick={() => setAdding(true)}><Plus size={15} /> Alan ekle</button>
      {adding && (
        <AddFieldDialog
          method={method} onClose={() => setAdding(false)}
          onAdd={(type) => {
            const field = createField(type);
            onChange([...fields, field]);
            setOpenId(field.id);
            setAdding(false);
          }}
        />
      )}
    </>
  );
}
