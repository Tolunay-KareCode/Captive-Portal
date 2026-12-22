import { createField } from '../fields';
import type { FieldConfig, FieldType, MethodConfig, MethodId, SettingValue } from '../types';
import { CORPORATE_METHODS } from './corporate';
import { IDENTITY_METHODS } from './identity';
import { PHONE_METHODS } from './phone';
import { QUICK_METHODS } from './quick';
import { TRAVEL_METHODS } from './travel';
import type { MethodDefinition, MethodGroup } from './types';
import { VISITOR_METHODS } from './visitor';

export type { MethodDefinition, MethodGroup, SettingDefinition } from './types';

export const METHOD_CATALOG: MethodDefinition[] = [
  ...PHONE_METHODS, ...IDENTITY_METHODS, ...CORPORATE_METHODS, ...TRAVEL_METHODS, ...VISITOR_METHODS, ...QUICK_METHODS,
];

export const METHOD_GROUPS: MethodGroup[] = ['Telefon', 'Kimlik', 'Kurumsal', 'Konaklama ve seyahat', 'Onaylı ziyaretçi', 'Hızlı'];

const BY_ID = new Map(METHOD_CATALOG.map((method) => [method.id, method]));

export const methodDefinition = (id: MethodId): MethodDefinition => BY_ID.get(id)!;
export const isKnownMethod = (id: string): id is MethodId => BY_ID.has(id as MethodId);

export function defaultSettings(definition: MethodDefinition): Record<string, SettingValue> {
  return Object.fromEntries(
    definition.settings.flatMap((s) => (s.kind === 'secret' ? [] : [[s.key, structuredClone(s.value) as SettingValue]]))
  );
}

export function createMethod(id: MethodId, patch: Partial<MethodConfig> = {}): MethodConfig {
  const definition = methodDefinition(id);
  return syncCoreFields({
    id,
    enabled: true,
    label: {},
    description: {},
    fields: definition.defaultFields.map((type) => createField(type)),
    verify: definition.verify.default,
    approval: definition.approval,
    profileId: '',
    settings: defaultSettings(definition),
    ...patch,
  });
}

/** Kaldırılamayan alanlar: yöntemin kendi alanları, seçtiği ek bilgi, doğrulamanın telefonu ve onayın sponsoru. */
export function coreFieldTypes(method: MethodConfig): FieldType[] {
  const definition = methodDefinition(method.id);
  return [
    ...definition.coreFields,
    ...(definition.extraCore?.(method) ?? []),
    ...(method.verify ? [definition.verify.via] : []),
    ...(method.approval === 'sponsor' ? (['sponsorEmail'] as const) : []),
  ];
}

export const isCoreField = (method: MethodConfig, field: FieldConfig): boolean => coreFieldTypes(method).includes(field.type);

/** Bir ayar yeni bir zorunlu alan gerektirdiğinde alanı ekler; sistem alanı artık gerekmiyorsa çıkarır. */
export function syncCoreFields(method: MethodConfig): MethodConfig {
  const core = coreFieldTypes(method);
  const kept = method.fields.map((field) => (core.includes(field.type) && !field.required ? { ...field, required: true } : field));
  const missing = core.filter((type, index) => core.indexOf(type) === index && !kept.some((field) => field.type === type));
  return missing.length || kept.some((field, i) => field !== method.fields[i])
    ? { ...method, fields: [...kept, ...missing.map((type) => createField(type, { required: true }))] }
    : method;
}

/** İkinci bilgi (soyad, doğum…) değişince eskisini çıkarıp yenisini koyar. */
export function changeSetting(method: MethodConfig, key: string, value: SettingValue): MethodConfig {
  const next = { ...method, settings: { ...method.settings, [key]: value } };
  const definition = methodDefinition(method.id);
  const before = definition.extraCore?.(method) ?? [];
  const after = coreFieldTypes(next);
  const dropped = before.filter((type) => !after.includes(type));
  return syncCoreFields({ ...next, fields: next.fields.filter((field) => !dropped.includes(field.type)) });
}
