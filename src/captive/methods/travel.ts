import type { FieldType } from '../types';
import type { MethodDefinition } from './types';

export const TRAVEL_METHODS: MethodDefinition[] = [
  {
    id: 'hotel-room', label: 'Otel Odası', hint: 'Oda no ve konuk bilgisi, otel programından', group: 'Konaklama ve seyahat', icon: 'bed',
    member: false, loginFields: [], coreFields: ['room'], defaultFields: ['room'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true,
    settings: [
      { kind: 'choice', key: 'proof', label: 'Oda no ile birlikte', value: 'lastName', choices: [
        { value: 'lastName', label: 'Soyad' }, { value: 'birth', label: 'Doğum bilgisi' }, { value: 'identity', label: 'Kimlik / pasaport no' }, { value: 'identityLast4', label: 'Kimliğin son 4 hanesi' },
      ] },
      { kind: 'choice', key: 'pms', label: 'Otel programı', value: 'elektraweb', choices: [
        { value: 'elektraweb', label: 'ElektraWeb' }, { value: 'opera', label: 'Oracle Opera' }, { value: 'fidelio', label: 'Fidelio' }, { value: 'sedna', label: 'Sedna' }, { value: 'protel', label: 'protel' }, { value: 'other', label: 'Diğer (API)' },
      ] },
      { kind: 'text', key: 'hotelId', label: 'Otel kodu', value: '', placeholder: '12345', mono: true },
      { kind: 'secret', key: 'pmsSecret', label: 'Otel programı erişim anahtarı' },
      { kind: 'switch', key: 'untilCheckout', label: 'Çıkış saatinde bağlantıyı kapat', value: true },
      { kind: 'switch', key: 'premium', label: 'Odaya ücretli hız paketi sun', value: false, hint: 'Ücret oda hesabına yazılır' },
    ],
    extraCore: (method): FieldType[] => {
      const proof = method.settings.proof;
      return [proof === 'lastName' || proof === 'birth' ? proof : 'identity'];
    },
    legacy: ['otel-tckn', 'otel-oda', 'otel-pasaport-room', 'konukevi', 'inventist', 'yesil-marmaris'],
  },
  {
    id: 'pnr', label: 'PNR / Rezervasyon', hint: 'Bilet kodu ve soyad', group: 'Konaklama ve seyahat', icon: 'plane',
    member: false, loginFields: [], coreFields: ['pnr', 'lastName'], defaultFields: ['pnr', 'lastName'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true,
    settings: [
      { kind: 'text', key: 'serviceUrl', label: 'Rezervasyon servisi', value: '', placeholder: 'https://api.firma.com/pnr', mono: true },
      { kind: 'secret', key: 'serviceSecret', label: 'Servis erişim anahtarı' },
      { kind: 'number', key: 'graceHours', label: 'Yolculuktan sonra geçerli', value: 24, min: 0, max: 168, unit: 'saat' },
    ],
    legacy: ['havaist'],
  },
];
