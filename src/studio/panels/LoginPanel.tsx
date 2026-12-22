import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { stockText } from '../../captive/i18n';
import { changeSetting, createMethod, METHOD_CATALOG, METHOD_GROUPS, methodDefinition, syncCoreFields } from '../../captive/methods';
import type { ApprovalMode, MethodConfig, MethodId } from '../../captive/types';
import { StudioSwitch } from '../../components/ui/Controls';
import { MethodIcon } from '../../components/ui/icons';
import { useStudio } from '../StudioContext';
import { Card, ContentLangSelect, Dialog, Empty, Group, IconBox, LocalizedField, Note, orderBy, SelectField, Sides, SortableList, SwitchItem, Tiles } from '../ui';
import { FieldsEditor } from './FieldsEditor';
import { MethodSettings } from './MethodSettings';

function MethodCatalogDialog({ used, onPick, onClose }: { used: MethodId[]; onPick: (id: MethodId) => void; onClose: () => void }) {
  return (
    <Dialog title="Giriş yöntemi ekle" hint="Birden fazla yöntem eklenirse misafir sekmelerden seçer" width={860} onClose={onClose}>
      {METHOD_GROUPS.map((group) => (
        <Group key={group} label={group}>
          <div className="ks-tiles" style={{ ['--ks-tile' as string]: '220px' }}>
            {METHOD_CATALOG.filter((m) => m.group === group).map((m) => {
              const added = used.includes(m.id);
              return (
                <button key={m.id} type="button" className="ks-tile" aria-pressed={added} onClick={() => onPick(m.id)}>
                  <span className="ks-icon"><MethodIcon name={m.icon} /></span>
                  <strong>{m.label} {added ? <span className="ks-badge ks-badge--indigo">Ekli</span> : m.isNew && <span className="ks-badge">Yeni</span>}</strong>
                  <small>{m.hint}</small>
                </button>
              );
            })}
          </div>
        </Group>
      ))}
    </Dialog>
  );
}

const APPROVALS: Array<{ value: ApprovalMode; label: string; hint: string }> = [
  { value: 'none', label: 'Onay yok', hint: 'Hemen bağlanır' },
  { value: 'admin', label: 'Yönetici', hint: 'Panelden onaylanır' },
  { value: 'sponsor', label: 'Sponsor', hint: 'Personel e-postayla onaylar' },
];

interface EditorProps {
  method: MethodConfig;
  onChange: (method: MethodConfig) => void;
}

const patcher = ({ method, onChange }: EditorProps) => (change: Partial<MethodConfig>) => onChange(syncCoreFields({ ...method, ...change }));

function FormCards({ method, onChange }: EditorProps) {
  const definition = methodDefinition(method.id);
  return (
    <>
      <Card title={`${definition.label}: ${definition.member ? 'kayıt formu' : 'form'}`} hint={definition.member ? 'Kayıtlı misafir sonra telefon veya kimlik ve şifresiyle girer' : 'Sürükleyip sıralayın, açıp düzenleyin'} aside={<ContentLangSelect />}>
        <FieldsEditor method={method} onChange={(fields) => patcher({ method, onChange })({ fields })} />
      </Card>
      {definition.settings.length > 0 && (
        <Card title="Yönteme özel ayarlar" hint={definition.hint}>
          <MethodSettings definitions={definition.settings} settings={method.settings} onChange={(key, value) => onChange(changeSetting(method, key, value))} />
        </Card>
      )}
    </>
  );
}

function SecurityCard({ method, onChange }: EditorProps) {
  const { config, contentLang } = useStudio();
  const definition = methodDefinition(method.id);
  const patch = patcher({ method, onChange });
  return (
      <Card title={`${definition.label}: güvenlik ve bağlantı`}>
        {definition.verify.canChange ? (
          <SwitchItem label="Telefona kod gönder" hint="Forma telefon alanı eklenir, kod girilmeden bağlanılmaz" checked={method.verify} onChange={(verify) => patch({ verify })} />
        ) : (
          <Note>{definition.verify.default ? 'Bu yöntemde kod doğrulaması her zaman açıktır.' : 'Bu yöntemde kod doğrulaması kullanılmaz.'}</Note>
        )}
        <Tiles label="Onay" value={method.approval} choices={APPROVALS} min={120} onChange={(approval) => patch({ approval })} />
        <SelectField
          label="Hız profili" value={method.profileId} hint="Profiller Ağ ve Erişim sekmesinde"
          choices={[{ value: '', label: `Varsayılan (${config.access.profiles[0].name})` }, ...config.access.profiles.slice(1).map((p) => ({ value: p.id, label: p.name }))]}
          onChange={(profileId) => patch({ profileId })}
        />
        <LocalizedField label="Sekmede görünen ad" value={method.label} ready={stockText(contentLang, `method.${method.id}`)} onChange={(label) => patch({ label })} />
        <LocalizedField label="Kısa açıklama" value={method.description} ready="Formun üstünde görünür" onChange={(description) => patch({ description })} />
      </Card>
  );
}

export function LoginPanel() {
  const { config, update, updateSection, updateWithUndo, show, previewMethod } = useStudio();
  const [adding, setAdding] = useState(false);
  const { methods } = config;
  const selected = methods.find((m) => m.id === previewMethod) ?? methods.find((m) => m.enabled) ?? methods[0];
  const change = (next: MethodConfig) => update({ methods: methods.map((m) => (m.id === next.id ? next : m)) });
  const select = (id: MethodId) => show('entry', id);

  return (
    <Sides
      left={<>
        <Card title="Giriş yöntemleri" hint="Sıra, sekmelerin sırasıdır" aside={<button type="button" className="ks-btn ks-btn--small" onClick={() => setAdding(true)}><Plus size={15} /> Ekle</button>}>
          {methods.length ? (
            <SortableList
              onOrder={(ids) => update({ methods: orderBy(methods, ids) })}
              items={methods.map((m) => {
                const definition = methodDefinition(m.id);
                return {
                  id: m.id,
                  icon: <IconBox><MethodIcon name={definition.icon} /></IconBox>,
                  title: definition.label,
                  hint: m.label.tr ? `Misafir "${m.label.tr}" olarak görür` : definition.hint,
                  off: !m.enabled,
                  active: m.id === selected?.id,
                  onClick: () => select(m.id),
                  actions: (
                    <>
                      <StudioSwitch checked={m.enabled} onChange={(enabled) => change({ ...m, enabled })} ariaLabel={`${definition.label} açık`} />
                      <button type="button" className="ks-ib ks-ib--danger" aria-label={`${definition.label} yöntemini kaldır`} title="Kaldır" onClick={() => updateWithUndo({ methods: methods.filter((x) => x.id !== m.id) }, `${definition.label} kaldırıldı`)}><Trash2 size={15} /></button>
                    </>
                  ),
                };
              })}
            />
          ) : <Empty>Henüz giriş yöntemi yok.</Empty>}
        </Card>
        <Card title="Yöntem seçici" hint="Birden fazla yöntem açıkken">
          <Tiles
            label="Görünüm" value={config.form.methodPicker} min={120} onChange={(methodPicker) => updateSection('form', { methodPicker })}
            choices={[{ value: 'tabs', label: 'Sekmeler', hint: '2-3 yöntem için' }, { value: 'list', label: 'Liste', hint: 'Açıklamalı kartlar' }, { value: 'dropdown', label: 'Açılır liste', hint: 'Çok yöntem için' }]}
          />
        </Card>
      </>}
      right={<>
        {selected && <FormCards key={selected.id} method={selected} onChange={change} />}
        {selected && <SecurityCard method={selected} onChange={change} />}
      {adding && (
        <MethodCatalogDialog
          used={methods.map((m) => m.id)} onClose={() => setAdding(false)}
          onPick={(id) => {
            const existing = methods.find((m) => m.id === id);
            update({ methods: existing ? methods.map((m) => (m.id === id ? { ...m, enabled: true } : m)) : [...methods, createMethod(id)] });
            select(id);
            setAdding(false);
          }}
        />
      )}
      </>}
    />
  );
}
