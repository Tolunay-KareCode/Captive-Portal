import type { MethodDefinition } from './types';

export const VISITOR_METHODS: MethodDefinition[] = [
  {
    id: 'sponsor', label: 'Sponsorlu Ziyaretçi', hint: 'Ziyaret edilen personel e-postadan onaylar', group: 'Onaylı ziyaretçi', icon: 'handshake',
    member: false, loginFields: [], coreFields: ['sponsorEmail'], defaultFields: ['firstName', 'lastName', 'phone', 'company', 'sponsorEmail'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'sponsor', identifies: true,
    settings: [
      { kind: 'list', key: 'domains', label: 'Onaylayabilecek alan adları', value: [], placeholder: 'firma.com', hint: 'Bu adreslerden olmayan e-posta kabul edilmez' },
      { kind: 'number', key: 'waitMinutes', label: 'Onay bekleme süresi', value: 15, min: 1, max: 120, unit: 'dk' },
      { kind: 'choice', key: 'duration', label: 'Bağlantı süresi', value: 'sponsor', choices: [
        { value: 'sponsor', label: 'Onaylayan seçer' }, { value: '4h', label: '4 saat' }, { value: '1d', label: '1 gün' }, { value: '1w', label: '1 hafta' },
      ] },
      { kind: 'switch', key: 'tempAccess', label: 'Beklerken kısa süreli internet ver', value: false, hint: 'Onay e-postasını açabilmesi için 5 dakika' },
    ],
    legacy: ['sponsor', 'uyelikli-sms-sponsorlu1', 'odeabank'],
  },
  {
    id: 'reference', label: 'Yönetici Onaylı Kayıt', hint: 'Başvuru yöneticinin onayına düşer', group: 'Onaylı ziyaretçi', icon: 'userCheck',
    member: true, loginFields: ['phone', 'password'], coreFields: ['phone'], defaultFields: ['firstName', 'lastName', 'phone', 'reference'],
    verify: { default: true, canChange: true, via: 'phone' }, approval: 'admin', identifies: true,
    settings: [
      { kind: 'list', key: 'approvers', label: 'Onaylayacak e-postalar', value: [], placeholder: 'yonetici@firma.com' },
      { kind: 'switch', key: 'notifyGuest', label: 'Onaylanınca misafire SMS gönder', value: true },
    ],
    legacy: ['referans', 'isRefActive'],
  },
];
