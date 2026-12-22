import { createField } from './fields';
import { createMethod } from './methods';
import { SUCCESS_TEMPLATES } from './success';
import { SURVEY_TEMPLATES } from './surveys';
import type { CaptiveSettings, SuccessBlock, Survey } from './types';

/** İşletme türüne göre tek dokunuşla kurulum. Tasarıma, sözleşmelere ve ağ ayarlarına dokunmaz. */
export interface Scenario {
  id: string;
  label: string;
  hint: string;
  icon: string;
  build: (current: CaptiveSettings) => Partial<CaptiveSettings>;
}

const blocks = (id: string): SuccessBlock[] => SUCCESS_TEMPLATES.find((t) => t.id === id)!.blocks();
const survey = (id: string): Survey => SURVEY_TEMPLATES.find((t) => t.id === id)!.create();
const success = (current: CaptiveSettings, id: string) => ({ ...current.success, blocks: blocks(id) });

export const SCENARIOS: Scenario[] = [
  {
    id: 'cafe', label: 'Kafe ve restoran', hint: 'Telefon ve kod, memnuniyet anketi', icon: 'phone',
    build: (c) => ({ methods: [createMethod('guest-sms')], surveys: [survey('satisfaction')], success: success(c, 'feedback') }),
  },
  {
    id: 'store', label: 'Mağaza ve AVM', hint: 'Üyelik, doğum günü, ticari ileti izni', icon: 'ticket',
    build: (c) => ({
      methods: [createMethod('member-sms', {
        fields: [createField('firstName'), createField('lastName'), createField('phone'), createField('birth', { required: false, options: { birthFormat: 'dayMonth', birthInput: 'selects', minAge: 0 } }), createField('gender', { required: false })],
      })],
      consent: { ...c.consent, mode: 'separate', marketing: { ...c.consent.marketing, enabled: true } },
      membership: { ...c.membership, returning: 'one-tap' },
      success: success(c, 'campaign'),
    }),
  },
  {
    id: 'hotel', label: 'Otel', hint: 'Oda no ve soyad, ziyaretçiye SMS', icon: 'bed',
    build: (c) => ({
      methods: [createMethod('hotel-room'), createMethod('guest-sms', { label: { tr: 'Ziyaretçi', en: 'Visitor' } })],
      surveys: [survey('hotel')], success: success(c, 'hotel'),
    }),
  },
  {
    id: 'office', label: 'Şirket ofisi', hint: 'Personel LDAP, ziyaretçi sponsorlu', icon: 'network',
    build: (c) => ({
      methods: [createMethod('ldap', { label: { tr: 'Personel', en: 'Employee' } }), createMethod('sponsor', { label: { tr: 'Ziyaretçi', en: 'Visitor' } })],
      surveys: [], success: success(c, 'simple'),
    }),
  },
  {
    id: 'public', label: 'Belediye ve kamu', hint: 'T.C. kimlik, pasaport, karşılama mektubu', icon: 'id',
    build: (c) => ({
      methods: [createMethod('guest-tckn', { verify: true }), createMethod('passport')],
      consent: { ...c.consent, mode: 'separate' }, success: success(c, 'letter'),
    }),
  },
  {
    id: 'campus', label: 'Okul ve hastane', hint: 'Numara ile giriş, misafire SMS', icon: 'badge',
    build: (c) => ({ methods: [createMethod('member-no'), createMethod('guest-sms', { label: { tr: 'Misafir', en: 'Guest' } })], success: success(c, 'details') }),
  },
  {
    id: 'event', label: 'Etkinlik ve fuar', hint: 'Dağıtılan kodla giriş, firma bilgisi', icon: 'userCheck',
    build: (c) => ({
      methods: [createMethod('access-code', { fields: [createField('code'), createField('fullName'), createField('phone'), createField('company')], settings: { ...createMethod('access-code').settings, maxUses: 0 } })],
      surveys: [survey('nps')], success: success(c, 'feedback'),
    }),
  },
  {
    id: 'transport', label: 'Ulaşım', hint: 'PNR ve soyad, yabancıya e-posta', icon: 'plane',
    build: (c) => ({ methods: [createMethod('pnr'), createMethod('email')], success: success(c, 'details') }),
  },
];
