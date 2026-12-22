import type { MethodDefinition } from './types';

export const PHONE_METHODS: MethodDefinition[] = [
  {
    id: 'member-sms', label: 'Üyelikli SMS', hint: 'Telefonla kayıt olur, sonra şifresiyle girer', group: 'Telefon', icon: 'userPhone',
    member: true, loginFields: ['phone', 'password'], coreFields: ['phone'], defaultFields: ['firstName', 'lastName', 'phone'],
    verify: { default: true, canChange: true, via: 'phone' }, approval: 'none', identifies: true, settings: [],
    legacy: ['uyelikli-sms', 'uyelikli-sms-yeni', 'uyelikli_sms_meb', 'uyelikli_sms_bursabel', 'uyelikli-sms-sponsorlu', 'a101', 'lcw', 'yunus'],
  },
  {
    id: 'guest-sms', label: 'Üyeliksiz SMS', hint: 'Telefona gelen kodla girer, şifre yok', group: 'Telefon', icon: 'phone',
    member: false, loginFields: [], coreFields: ['phone'], defaultFields: ['phone'],
    verify: { default: true, canChange: false, via: 'phone' }, approval: 'none', identifies: true, settings: [],
    legacy: ['uyeliksiz-sms', 'uyeliksiz-dogus', 'doguswp', 'otel_uyeliksiz_sms', 'turknet', 'coca-cola', 'sms-tckn-ayri'],
  },
];
