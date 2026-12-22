import type { MethodDefinition } from './types';

export const QUICK_METHODS: MethodDefinition[] = [
  {
    id: 'email', label: 'E-posta Kodu', hint: 'Kod e-postaya gider, SMS ücreti yok', group: 'Hızlı', icon: 'mail', isNew: true,
    member: false, loginFields: [], coreFields: ['email'], defaultFields: ['email'],
    verify: { default: true, canChange: false, via: 'email' }, approval: 'none', identifies: false,
    settings: [
      { kind: 'number', key: 'graceMinutes', label: 'E-postayı açabilmesi için ön erişim', value: 5, min: 0, max: 30, unit: 'dk' },
    ],
    legacy: [],
  },
  {
    id: 'social', label: 'Sosyal Hesap', hint: 'Geçici internet açılır, giriş telefonun tarayıcısında biter', group: 'Hızlı', icon: 'share', isNew: true,
    member: false, loginFields: [], coreFields: [], defaultFields: [],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: false,
    settings: [
      { kind: 'many', key: 'providers', label: 'Hesaplar', value: ['google', 'apple'], choices: [
        { value: 'google', label: 'Google' }, { value: 'apple', label: 'Apple' }, { value: 'facebook', label: 'Facebook' }, { value: 'microsoft', label: 'Microsoft' }, { value: 'linkedin', label: 'LinkedIn' },
      ] },
      { kind: 'number', key: 'graceMinutes', label: 'Geçici internet süresi', value: 5, min: 2, max: 15, unit: 'dk', hint: 'Giriş bu sürede bitmezse bağlantı kesilir' },
      { kind: 'number', key: 'graceMbps', label: 'Geçici internet hızı', value: 2, min: 1, max: 20, unit: 'Mbps', hint: 'Giriş tamamlanınca seçili hız profili başlar' },
      { kind: 'number', key: 'graceDaily', label: 'Aynı cihaza günlük hak', value: 3, min: 1, max: 20, unit: 'kez', hint: 'Giriş yapmadan sürekli geçici internet kullanılmasını önler' },
      { kind: 'text', key: 'shortLink', label: 'Kısa giriş adresi', value: '', placeholder: 'giris.isletmeniz.com', mono: true, hint: 'iPhone’da misafir bu adresi Safari’de açar, sonuna tek kullanımlık kod eklenir' },
      { kind: 'secret', key: 'oauthSecret', label: 'Hesap sağlayıcı anahtarları' },
    ],
    legacy: [],
  },
  {
    id: 'one-click', label: 'Tek Tıkla Bağlan', hint: 'Sadece sözleşme onayı', group: 'Hızlı', icon: 'pointer', isNew: true,
    member: false, loginFields: [], coreFields: [], defaultFields: [],
    verify: { default: false, canChange: false, via: 'phone' }, approval: 'none', identifies: false, settings: [],
    legacy: [],
  },
];
