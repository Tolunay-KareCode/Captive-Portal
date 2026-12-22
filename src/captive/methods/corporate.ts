import type { MethodDefinition } from './types';

export const CORPORATE_METHODS: MethodDefinition[] = [
  {
    id: 'username', label: 'Kullanıcı Adı ve Şifre', hint: 'Sizin açtığınız hesaplarla giriş', group: 'Kurumsal', icon: 'key',
    member: false, loginFields: [], coreFields: ['username', 'password'], defaultFields: ['username', 'password'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true,
    settings: [
      { kind: 'switch', key: 'firstLoginChange', label: 'İlk girişte şifre değiştirt', value: false },
    ],
    legacy: ['usernamepassword', 'dlogin', 'teknoser', 'gibux'],
  },
  {
    id: 'ldap', label: 'LDAP / Active Directory', hint: 'Personel şirket hesabıyla girer', group: 'Kurumsal', icon: 'network',
    member: false, loginFields: [], coreFields: ['username', 'password'], defaultFields: ['username', 'password'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true,
    settings: [
      { kind: 'choice', key: 'directory', label: 'Dizin türü', value: 'ad', choices: [
        { value: 'ad', label: 'Active Directory' }, { value: 'openldap', label: 'OpenLDAP' }, { value: 'entra', label: 'Microsoft Entra ID' }, { value: 'google', label: 'Google Workspace' },
      ] },
      { kind: 'text', key: 'host', label: 'Sunucu', value: '', placeholder: 'dc01.firma.local', mono: true, showIf: (s) => s.directory === 'ad' || s.directory === 'openldap' },
      { kind: 'choice', key: 'security', label: 'Bağlantı güvenliği', value: 'ldaps', showIf: (s) => s.directory === 'ad' || s.directory === 'openldap', choices: [
        { value: 'ldaps', label: 'LDAPS (636)' }, { value: 'starttls', label: 'StartTLS (389)' }, { value: 'plain', label: 'Şifresiz (389)' },
      ] },
      { kind: 'text', key: 'baseDn', label: 'Arama kökü (Base DN)', value: '', placeholder: 'OU=Personel,DC=firma,DC=local', mono: true, showIf: (s) => s.directory === 'ad' || s.directory === 'openldap' },
      { kind: 'text', key: 'tenant', label: 'Alan adı veya kiracı', value: '', placeholder: 'firma.com', mono: true, showIf: (s) => s.directory === 'entra' || s.directory === 'google' },
      { kind: 'choice', key: 'loginName', label: 'Misafirin yazacağı ad', value: 'sam', choices: [
        { value: 'sam', label: 'ad.soyad' }, { value: 'upn', label: 'E-posta (UPN)' }, { value: 'both', label: 'İkisi de' },
      ] },
      { kind: 'list', key: 'groups', label: 'İzinli gruplar', value: [], placeholder: 'WiFi-Personel', hint: 'Boşsa dizindeki herkes girebilir' },
      { kind: 'text', key: 'bindUser', label: 'Servis hesabı', value: '', placeholder: 'svc-wifi@firma.local', mono: true, showIf: (s) => s.directory === 'ad' || s.directory === 'openldap' },
      { kind: 'secret', key: 'bindPassword', label: 'Servis hesabı şifresi' },
    ],
    legacy: ['ldap', 'memorial-ad', 'colins', 'gokceada', 'ggm', 'themarmara'],
  },
  {
    id: 'member-no', label: 'Sicil, Öğrenci veya Üye No', hint: 'Numara ve ikinci bir bilgiyle giriş', group: 'Kurumsal', icon: 'badge', isNew: true,
    member: false, loginFields: [], coreFields: ['memberNo'], defaultFields: ['memberNo'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: true,
    settings: [
      { kind: 'choice', key: 'proof', label: 'İkinci bilgi', value: 'birth', choices: [
        { value: 'birth', label: 'Doğum bilgisi' }, { value: 'lastName', label: 'Soyad' }, { value: 'tckn', label: 'T.C. kimlik no' }, { value: 'password', label: 'Şifre' },
      ] },
      { kind: 'choice', key: 'source', label: 'Liste kaynağı', value: 'upload', choices: [
        { value: 'upload', label: 'Excel ile yüklenen liste' }, { value: 'api', label: 'Kurum servisi (API)' },
      ] },
    ],
    extraCore: (method) => [method.settings.proof as 'birth'],
    legacy: ['gazi', 'classmedical'],
  },
  {
    id: 'access-code', label: 'Erişim Kodu', hint: 'Dağıttığınız kodla giriş', group: 'Kurumsal', icon: 'ticket',
    member: false, loginFields: [], coreFields: ['code'], defaultFields: ['code'],
    verify: { default: false, canChange: true, via: 'phone' }, approval: 'none', identifies: false,
    settings: [
      { kind: 'number', key: 'length', label: 'Kod uzunluğu', value: 8, min: 4, max: 16, unit: 'hane' },
      { kind: 'choice', key: 'charset', label: 'Karakterler', value: 'mixed', choices: [
        { value: 'digits', label: 'Sadece rakam' }, { value: 'mixed', label: 'Harf ve rakam', hint: 'Karışan 0/O ve 1/I kullanılmaz' },
      ] },
      { kind: 'number', key: 'validDays', label: 'Geçerlilik', value: 30, min: 1, max: 365, unit: 'gün' },
      { kind: 'choice', key: 'startsAt', label: 'Süre ne zaman başlar', value: 'first-use', choices: [
        { value: 'created', label: 'Kod üretilince' }, { value: 'first-use', label: 'İlk kullanımda' },
      ] },
      { kind: 'number', key: 'maxUses', label: 'Kaç kişi kullanabilir', value: 1, min: 0, max: 1000, unit: 'kişi', hint: '0 = sınırsız' },
    ],
    legacy: ['secretkey', 'isAccessCodeActive', 'theme62'],
  },
];
