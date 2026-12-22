import type {
  BuilderDocument,
  HolidayRule,
  PortalBlock,
  WidgetDefinition,
} from '../types/builder';

export const BACKGROUND_OPTIONS = [
  {
    id: 'travertine',
    label: 'Traverten Lobi',
    url: '/backgrounds/bg-luxury-hotel.jpg',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Cam',
    url: '/backgrounds/bg-sdwan-obsidian.jpg',
  },
  {
    id: 'national',
    label: 'Millî Bayram',
    url: '/backgrounds/bg-national-holiday.jpg',
  },
  {
    id: 'religious',
    label: 'Dinî Bayram',
    url: '/backgrounds/bg-religious-holiday.jpg',
  },
  {
    id: 'nov10',
    label: '10 Kasım',
    url: '/backgrounds/bg-november-10.jpg',
  },
];

export const WIDGET_CATALOG: WidgetDefinition[] = [
  {
    type: 'brand-header',
    label: 'Marka Üstlüğü',
    description: 'Amblem, ad, SSID & dil',
    defaultProps: {
      brandName: 'AURELIA',
      networkName: 'Guest-5G',
      showLangToggle: true,
      align: 'left',
      paddingY: 2,
    },
  },
  {
    type: 'holiday-banner',
    label: 'Özel Gün Şeridi',
    description: 'Tarihe göre duyuru rozeti',
    defaultProps: {
      badgeText: 'Özel Misafir Erişimi',
      bannerTone: 'holiday',
      align: 'left',
      paddingY: 2,
    },
  },
  {
    type: 'heading',
    label: 'Başlık & Alt Metin',
    description: 'Editöryal başlık bloğu',
    defaultProps: {
      eyebrow: 'Misafir Wi-Fi Erişimi',
      title: 'Aurelia’ya Hoş Geldiniz',
      subtitle:
        'Güvenli internet erişimi için kullanıcı bilgilerinizi girin ve SMS ile doğrulayın.',
      titleSize: 31,
      align: 'left',
      paddingY: 4,
    },
  },
  {
    type: 'credentials-form',
    label: 'Giriş Formu',
    description: 'Kullanıcı adı & şifre',
    singleton: true,
    defaultProps: {
      usernameLabel: 'Kullanıcı Adı',
      usernamePlaceholder: 'ad.soyad',
      passwordLabel: 'Şifre',
      passwordPlaceholder: 'Şifrenizi girin',
      showDemoFill: true,
      paddingY: 4,
    },
  },
  {
    type: 'kvkk-consent',
    label: '5651 & KVKK',
    description: 'Yasal onay + opsiyonel İYS',
    singleton: true,
    defaultProps: {
      kvkkTitle: '5651 & KVKK Aydınlatma Metni',
      kvkkSuffix: 'kapsamındaki koşulları okudum, kabul ediyorum.',
      kvkkBody:
        '5651 sayılı Kanun gereğince misafir Wi-Fi erişiminde kimlik doğrulaması ve oturum bilgilerinin (iç IP, MAC adresi, bağlantı başlangıç/bitiş zamanı) zaman damgalı olarak 2 yıl süreyle güvenli biçimde saklanması yasal zorunluluktur.\n\nKişisel verileriniz 6698 sayılı KVKK kapsamında yalnızca yasal yükümlülüklerin yerine getirilmesi ve ağ güvenliği amacıyla işlenir. İYS ticari ileti izni tamamen isteğe bağlıdır.',
      showIys: true,
      iysText: 'Etkinlik ve ayrıcalık duyuruları için İYS kapsamında ileti almayı kabul ediyorum.',
      paddingY: 2,
    },
  },
  {
    type: 'cta-button',
    label: 'Giriş Butonu',
    description: '52px birincil aksiyon',
    defaultProps: {
      buttonText: 'Devam Et ve SMS Gönder',
      buttonRadius: 16,
      customBgColor: '',
      paddingY: 4,
    },
  },
  {
    type: 'promo-card',
    label: 'Duyuru Kartı',
    description: 'Otel / kafe kampanya notu',
    defaultProps: {
      promoLabel: 'Bugüne Özel',
      promoTitle: 'Teras Lounge · 18:00 – 21:00',
      promoBody: 'Misafirlerimize özel gün batımı ikramlarımızı resepsiyondan öğrenebilirsiniz.',
      align: 'left',
      paddingY: 4,
    },
  },
  {
    type: 'divider',
    label: 'Ayırıcı Çizgi',
    description: 'İnce yatay bölüm çizgisi',
    defaultProps: {
      dividerLabel: '',
      paddingY: 6,
    },
  },
  {
    type: 'spacer',
    label: 'Boşluk (Spacer)',
    description: 'Dikey nefes alanı',
    defaultProps: {
      spacerHeight: 16,
      paddingY: 0,
    },
  },
  {
    type: 'trust-footer',
    label: 'Güvenlik Alt Satırı',
    description: '5651 rozeti ve alt not',
    defaultProps: {
      footerText: '5651 Sayılı Kanun uyumlu · İzole misafir ağı',
      align: 'center',
      paddingY: 2,
    },
  },
];

export const DEFAULT_HOLIDAYS: HolidayRule[] = [
  {
    id: 'tr-ramazan-2026',
    name: 'Ramazan Bayramı 2026',
    shortName: 'Ramazan B.',
    category: 'religious',
    startDate: '2026-03-19',
    endDate: '2026-03-22',
    enabled: true,
    priority: 10,
    backgroundUrl: '/backgrounds/bg-religious-holiday.jpg',
    accentColor: '#C99A49',
    badgeText: 'Ramazan Bayramı',
    greetingTitle: 'Bayramınız Mübarek Olsun',
    greetingSubtitle: 'Sevdiklerinizle huzurlu ve mutlu bir bayram dileriz.',
    monochromeMode: false,
  },
  {
    id: 'tr-23nisan-2026',
    name: '23 Nisan Ulusal Egemenlik Bayramı',
    shortName: '23 Nisan',
    category: 'national',
    startDate: '2026-04-23',
    endDate: '2026-04-23',
    enabled: true,
    priority: 10,
    backgroundUrl: '/backgrounds/bg-national-holiday.jpg',
    accentColor: '#C81E1E',
    badgeText: '23 Nisan',
    greetingTitle: '23 Nisan Kutlu Olsun',
    greetingSubtitle: 'Ulusal Egemenlik ve Çocuk Bayramı coşkusunu paylaşıyoruz.',
    monochromeMode: false,
  },
  {
    id: 'tr-kurban-2026',
    name: 'Kurban Bayramı 2026',
    shortName: 'Kurban B.',
    category: 'religious',
    startDate: '2026-05-26',
    endDate: '2026-05-30',
    enabled: true,
    priority: 10,
    backgroundUrl: '/backgrounds/bg-religious-holiday.jpg',
    accentColor: '#C99A49',
    badgeText: 'Kurban Bayramı',
    greetingTitle: 'Kurban Bayramınız Mübarek Olsun',
    greetingSubtitle: 'Paylaşmanın ve birlikteliğin bereketi sizinle olsun.',
    monochromeMode: false,
  },
  {
    id: 'tr-30agustos-2026',
    name: '30 Ağustos Zafer Bayramı',
    shortName: '30 Ağustos',
    category: 'national',
    startDate: '2026-08-30',
    endDate: '2026-08-30',
    enabled: true,
    priority: 10,
    backgroundUrl: '/backgrounds/bg-national-holiday.jpg',
    accentColor: '#C81E1E',
    badgeText: '30 Ağustos',
    greetingTitle: '30 Ağustos Zafer Bayramı Kutlu Olsun',
    greetingSubtitle: 'Büyük Zafer’in gururunu saygı ve minnetle paylaşıyoruz.',
    monochromeMode: false,
  },
  {
    id: 'tr-29ekim-2026',
    name: '29 Ekim Cumhuriyet Bayramı',
    shortName: '29 Ekim',
    category: 'national',
    startDate: '2026-10-28',
    endDate: '2026-10-29',
    enabled: true,
    priority: 5,
    backgroundUrl: '/backgrounds/bg-national-holiday.jpg',
    accentColor: '#C81E1E',
    badgeText: '29 Ekim · Cumhuriyet',
    greetingTitle: 'Cumhuriyet Bayramımız Kutlu Olsun',
    greetingSubtitle: 'Cumhuriyetimizin aydınlık ışığıyla nice yıllara.',
    monochromeMode: false,
  },
  {
    id: 'tr-10kasim-2026',
    name: '10 Kasım Atatürk’ü Anma Günü',
    shortName: '10 Kasım',
    category: 'memorial',
    startDate: '2026-11-10',
    endDate: '2026-11-10',
    enabled: true,
    priority: 1,
    backgroundUrl: '/backgrounds/bg-november-10.jpg',
    accentColor: '#D4D4D8',
    badgeText: '10 Kasım · Saygıyla',
    greetingTitle: 'Saygı ve Özlemle Anıyoruz',
    greetingSubtitle: 'Gazi Mustafa Kemal Atatürk · 1881 – 193∞',
    monochromeMode: true,
  },
  {
    id: 'tr-kurban-2027',
    name: 'Kurban Bayramı 2027',
    shortName: 'Kurban B. 27',
    category: 'religious',
    startDate: '2027-05-15',
    endDate: '2027-05-19',
    enabled: true,
    priority: 10,
    backgroundUrl: '/backgrounds/bg-religious-holiday.jpg',
    accentColor: '#C99A49',
    badgeText: 'Kurban Bayramı',
    greetingTitle: 'Kurban Bayramınız Mübarek Olsun',
    greetingSubtitle: 'Huzurlu ve bereketli bir bayram dileriz.',
    monochromeMode: false,
  },
  {
    id: 'tr-19mayis-2027',
    name: '19 Mayıs Gençlik Bayramı 2027',
    shortName: '19 Mayıs 27',
    category: 'national',
    startDate: '2027-05-19',
    endDate: '2027-05-19',
    enabled: true,
    priority: 4,
    backgroundUrl: '/backgrounds/bg-national-holiday.jpg',
    accentColor: '#C81E1E',
    badgeText: '19 Mayıs · Çifte Bayram',
    greetingTitle: '19 Mayıs ve Kurban Bayramımız Kutlu Olsun',
    greetingSubtitle: 'Millî ve dinî bayramımızın coşkusunu birlikte paylaşıyoruz.',
    monochromeMode: false,
  },
];

export const QUICK_DATES = [
  { label: 'Normal Gün', date: '2026-12-22' },
  { label: '29 Ekim', date: '2026-10-29' },
  { label: 'Ramazan B.', date: '2026-03-20' },
  { label: '10 Kasım', date: '2026-11-10' },
  { label: '19 Mayıs 27', date: '2027-05-19' },
];

export function createBlock(type: PortalBlock['type']): PortalBlock {
  const def = WIDGET_CATALOG.find((w) => w.type === type)!;
  return {
    id: `${type}-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    type,
    visible: true,
    props: { ...def.defaultProps },
  };
}

export const INITIAL_DOCUMENT: BuilderDocument = {
  blocks: [
    {
      id: 'blk-brand',
      type: 'brand-header',
      visible: true,
      props: { ...WIDGET_CATALOG[0].defaultProps },
    },
    {
      id: 'blk-heading',
      type: 'heading',
      visible: true,
      props: { ...WIDGET_CATALOG[2].defaultProps },
    },
    {
      id: 'blk-form',
      type: 'credentials-form',
      visible: true,
      props: { ...WIDGET_CATALOG[3].defaultProps },
    },
    {
      id: 'blk-kvkk',
      type: 'kvkk-consent',
      visible: true,
      props: { ...WIDGET_CATALOG[4].defaultProps },
    },
    {
      id: 'blk-cta',
      type: 'cta-button',
      visible: true,
      props: { ...WIDGET_CATALOG[5].defaultProps },
    },
    {
      id: 'blk-footer',
      type: 'trust-footer',
      visible: true,
      props: { ...WIDGET_CATALOG[9].defaultProps },
    },
  ],
  page: {
    atmosphere: 'day',
    backgroundUrl: '/backgrounds/bg-luxury-hotel.jpg',
    customBackgroundUrl: '',
    overlayOpacity: 28,
    backgroundBlur: 0,
    cardWidth: 444,
    cardRadius: 28,
    cardPadding: 34,
    fontPair: 'editorial',
    accentColor: '#141311',
    calendarEnabled: true,
    holidayRules: DEFAULT_HOLIDAYS.map((r) => ({ ...r })),
  },
};

export function resolveHoliday(dateStr: string, rules: HolidayRule[]): HolidayRule | null {
  const matches = rules
    .filter((r) => r.enabled && dateStr >= r.startDate && dateStr <= r.endDate)
    .sort((a, b) => a.priority - b.priority);
  return matches[0] ?? null;
}

export function getFonts(pair: BuilderDocument['page']['fontPair']) {
  if (pair === 'geometric') {
    return {
      heading: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
      body: '"Plus Jakarta Sans", -apple-system, sans-serif',
    };
  }
  if (pair === 'modern') {
    return {
      heading: '"Plus Jakarta Sans", -apple-system, sans-serif',
      body: '"Plus Jakarta Sans", -apple-system, sans-serif',
    };
  }
  return {
    heading: '"Playfair Display", Georgia, serif',
    body: '"Plus Jakarta Sans", -apple-system, sans-serif',
  };
}

export function getContrastText(hex: string): '#FFFFFF' | '#141311' {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#141311' : '#FFFFFF';
}
