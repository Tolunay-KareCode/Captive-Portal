import type { MethodDefinition } from './types';

const nviCheck = {
  kind: 'switch', key: 'nviCheck', label: 'Nüfus kaydıyla karşılaştır', value: false,
  hint: 'Ad, soyad ve doğum yılı NVİ servisinden doğrulanır',
} as const;

export const IDENTITY_METHODS: MethodDefinition[] = [
  {
    id: 'member-tckn', label: 'Üyelikli T.C. Kimlik', hint: 'Kimlik numarasıyla kayıt ve şifreli giriş', group: 'Kimlik', icon: 'idUser',
    member: true, loginFields: ['identity', 'password'], coreFields: ['identity'], defaultFields: ['firstName', 'lastName', 'identity', 'birth'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true, settings: [nviCheck],
    legacy: ['uyelikli-tckn', 'uyelikli-tckn_sms', 'uyelikli-tckn-sponsorlu'],
  },
  {
    id: 'guest-tckn', label: 'Üyeliksiz T.C. Kimlik', hint: 'Ad, soyad, kimlik no ve doğum yılı', group: 'Kimlik', icon: 'id',
    member: false, loginFields: [], coreFields: ['identity'], defaultFields: ['firstName', 'lastName', 'identity', 'birth'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true, settings: [nviCheck],
    legacy: ['uyeliksiz-tckn', 'uyeliksiz-sms-tckn', 'uyeliksiz-tckn-sponsorlu', 'yasam'],
  },
  {
    id: 'passport', label: 'Pasaport', hint: 'Yabancı misafirler için, kamerayla okutma', group: 'Kimlik', icon: 'passport',
    member: false, loginFields: [], coreFields: ['passport'], defaultFields: ['firstName', 'lastName', 'passport', 'nationality', 'birth'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true,
    settings: [
      { kind: 'switch', key: 'scan', label: 'Kamerayla okut', value: true, hint: 'Pasaportun alt satırları okunur, form kendiliğinden dolar' },
      { kind: 'switch', key: 'manual', label: 'Elle girişe izin ver', value: true, showIf: (s) => Boolean(s.scan) },
    ],
    legacy: ['yotel', 'atlas'],
  },
];
