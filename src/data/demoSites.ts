import type { SiteProfile } from '../types/portal';

/** Arka uç bağlanınca lokasyonlar sistemdeki `locations` tablosundan gelecek; bunlar yalnızca örnektir. */
const BRANCHES: Array<[city: string, districts: string[]]> = [
  ['İstanbul', ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Ataşehir', 'Maltepe', 'Kartal', 'Pendik', 'Bakırköy', 'Beylikdüzü', 'Sarıyer', 'Ümraniye']],
  ['Ankara', ['Çankaya', 'Yenimahalle', 'Keçiören', 'Etimesgut']],
  ['İzmir', ['Konak', 'Karşıyaka', 'Bornova', 'Çeşme']],
  ['Antalya', ['Muratpaşa', 'Konyaaltı', 'Alanya', 'Manavgat']],
  ['Bursa', ['Nilüfer', 'Osmangazi', 'İnegöl']],
  ['Kocaeli', ['İzmit', 'Gebze']],
  ['Konya', ['Selçuklu', 'Meram']],
  ['Adana', ['Seyhan', 'Çukurova']],
  ['Gaziantep', ['Şahinbey', 'Şehitkamil']],
  ['Mersin', ['Yenişehir', 'Tarsus']],
  ['Kayseri', ['Melikgazi', 'Talas']],
  ['Eskişehir', ['Odunpazarı', 'Tepebaşı']],
  ['Trabzon', ['Ortahisar', 'Akçaabat']],
  ['Samsun', ['İlkadım', 'Atakum']],
  ['Denizli', ['Pamukkale', 'Merkezefendi']],
];

const branches = BRANCHES.flatMap(([city, districts]) => districts.map((district) => ({ city, district }))).map(({ city, district }, i): SiteProfile => ({
  id: `sube-${i + 1}`, code: `SB-${String(i + 1).padStart(3, '0')}`, name: `${district} Şubesi`, location: `${district}, ${city}`, ssid: 'Corporate-Guest', vlan: 40,
}));

export const DEMO_SITES: SiteProfile[] = [
  { id: 'ist-hq', code: 'IST-HQ', name: 'İstanbul Genel Merkez', location: 'Levent, İstanbul', ssid: 'Corporate-Guest', vlan: 40 },
  { id: 'bdr-htl', code: 'BDR-HTL', name: 'Bodrum Butik Otel', location: 'Yalıkavak, Muğla', ssid: 'Grand-Lobby-5G', vlan: 55 },
  { id: 'ank-br', code: 'ANK-BR', name: 'Ankara Teknoloji Ofisi', location: 'Söğütözü, Ankara', ssid: 'Branch-WiFi', vlan: 30 },
  ...branches,
];
