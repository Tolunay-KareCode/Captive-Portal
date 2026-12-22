import { newId } from './localized';
import type { SettingValue, SuccessBlock, SuccessBlockType, SuccessConfig } from './types';

export interface SuccessBlockDefinition {
  type: SuccessBlockType;
  label: string;
  hint: string;
  icon: string;
  single?: boolean; // Ekranda bir kez kullanılır
  /** Stüdyoda gösterilecek düzenleme alanları */
  edits: Array<'title' | 'text' | 'image' | 'url' | 'links'>;
  textLabel?: string;
  urlLabel?: string;
  options: Array<{ key: string; label: string; value: SettingValue; kind: 'switch' | 'text'; placeholder?: string }>;
}

export const SUCCESS_BLOCKS: SuccessBlockDefinition[] = [
  { type: 'hero', label: 'Başlık ve ikon', hint: 'Bağlandınız mesajı', icon: 'check', single: true, edits: ['title', 'text'], options: [] },
  { type: 'button', label: 'İnternete geç düğmesi', hint: 'Yönlendirme adresine gider', icon: 'arrow', single: true, edits: ['title'], options: [] },
  { type: 'session', label: 'Oturum bilgileri', hint: 'Hız, süre, kota, cihaz', icon: 'gauge', single: true, edits: [], options: [
    { key: 'speed', label: 'Hız', value: true, kind: 'switch' }, { key: 'time', label: 'Kalan süre', value: true, kind: 'switch' },
    { key: 'quota', label: 'Kota', value: true, kind: 'switch' }, { key: 'devices', label: 'Cihaz hakkı', value: false, kind: 'switch' },
    { key: 'ip', label: 'IP adresi', value: false, kind: 'switch' }, { key: 'reference', label: '5651 kayıt numarası', value: false, kind: 'switch' },
  ] },
  { type: 'campaign', label: 'Kampanya görselleri', hint: 'Kampanyalar sekmesinden gelir', icon: 'megaphone', single: true, edits: [], options: [
    { key: 'autoplay', label: 'Kendiliğinden geçsin', value: true, kind: 'switch' },
  ] },
  { type: 'survey', label: 'Anket', hint: 'Başarı ekranındaki anketler', icon: 'star', single: true, edits: [], options: [] },
  { type: 'letter', label: 'Karşılama mektubu', hint: 'Başkan, müdür veya genel müdürden', icon: 'letter', edits: ['title', 'text', 'image'], textLabel: 'Mektup', options: [
    { key: 'name', label: 'Ad soyad', value: '', kind: 'text', placeholder: 'Ayşe Yılmaz' }, { key: 'role', label: 'Unvan', value: '', kind: 'text', placeholder: 'Genel Müdür' },
  ] },
  { type: 'coupon', label: 'İndirim kuponu', hint: 'Kopyalanabilir kod', icon: 'ticket', edits: ['title', 'text'], options: [
    { key: 'code', label: 'Kupon kodu', value: 'HOSGELDIN10', kind: 'text' }, { key: 'expires', label: 'Son kullanma', value: '', kind: 'text', placeholder: '31.12.2026' },
  ] },
  { type: 'links', label: 'Bağlantı düğmeleri', hint: 'Menü, oda servisi, web sitesi', icon: 'link', edits: ['title', 'links'], options: [] },
  { type: 'social', label: 'Sosyal medya', hint: 'Instagram, Facebook, YouTube…', icon: 'share', single: true, edits: ['title', 'links'], options: [] },
  { type: 'location', label: 'Şube bilgisi', hint: 'Adres, telefon, harita', icon: 'pin', single: true, edits: ['title', 'text', 'url'], textLabel: 'Adres', urlLabel: 'Harita bağlantısı', options: [
    { key: 'phone', label: 'Telefon', value: '', kind: 'text', placeholder: '0212 000 00 00' }, { key: 'hours', label: 'Çalışma saatleri', value: '', kind: 'text', placeholder: 'Her gün 08:00-23:00' },
  ] },
  { type: 'apps', label: 'Mobil uygulama', hint: 'App Store ve Google Play', icon: 'smartphone', single: true, edits: ['title'], options: [
    { key: 'ios', label: 'App Store bağlantısı', value: '', kind: 'text', placeholder: 'https://apps.apple.com/…' }, { key: 'android', label: 'Google Play bağlantısı', value: '', kind: 'text', placeholder: 'https://play.google.com/…' },
  ] },
  { type: 'image', label: 'Görsel', hint: 'İsterse bağlantılı', icon: 'image', edits: ['image', 'url'], urlLabel: 'Tıklanınca açılacak adres', options: [] },
  { type: 'text', label: 'Serbest yazı', hint: 'Duyuru, kural, not', icon: 'text', edits: ['title', 'text'], options: [] },
];

export const successBlock = (type: SuccessBlockType): SuccessBlockDefinition => SUCCESS_BLOCKS.find((b) => b.type === type)!;

export function createBlock(type: SuccessBlockType, patch: Partial<SuccessBlock> = {}): SuccessBlock {
  return {
    id: newId(), type, enabled: true, title: {}, text: {}, imageUrl: '', url: '', links: [],
    options: Object.fromEntries(successBlock(type).options.map((o) => [o.key, o.value])),
    ...patch,
  };
}

/** Yeni bölüm "İnternete geç" düğmesinin üstüne girer; düğme sonda kalır. */
export function insertBlock(blocks: SuccessBlock[], block: SuccessBlock): SuccessBlock[] {
  const button = blocks.findIndex((b) => b.type === 'button');
  const index = button < 0 ? blocks.length : button;
  return [...blocks.slice(0, index), block, ...blocks.slice(index)];
}

/** Başarı ekranına anket veya kampanya koyulunca onu gösterecek bölüm de ekranda olsun. */
export function withBlock(success: SuccessConfig, type: SuccessBlockType): SuccessConfig {
  const { blocks } = success;
  if (blocks.some((b) => b.type === type)) return { ...success, blocks: blocks.map((b) => (b.type === type ? { ...b, enabled: true } : b)) };
  return { ...success, blocks: insertBlock(blocks, createBlock(type)) };
}

export interface SuccessTemplate {
  id: string;
  label: string;
  hint: string;
  blocks: () => SuccessBlock[];
}

export const SUCCESS_TEMPLATES: SuccessTemplate[] = [
  { id: 'simple', label: 'Sade', hint: 'Mesaj ve düğme', blocks: () => [createBlock('hero'), createBlock('button')] },
  { id: 'details', label: 'Bilgili', hint: 'Hız, süre ve kota ile', blocks: () => [createBlock('hero'), createBlock('session'), createBlock('button')] },
  { id: 'campaign', label: 'Kampanya', hint: 'Mağaza ve AVM', blocks: () => [
    createBlock('hero'), createBlock('campaign'),
    createBlock('coupon', { title: { tr: 'Size özel %10 indirim', en: '10% off just for you' }, text: { tr: 'Kasada bu kodu gösterin.', en: 'Show this code at checkout.' } }),
    createBlock('button'),
  ] },
  { id: 'hotel', label: 'Otel', hint: 'Oda servisi, menü, konum', blocks: () => [
    createBlock('hero'),
    createBlock('links', { title: { tr: 'Otelimizi keşfedin', en: 'Explore the hotel' }, links: [
      { id: newId(), label: { tr: 'Oda servisi', en: 'Room service' }, url: 'https://' }, { id: newId(), label: { tr: 'Restoran menüsü', en: 'Restaurant menu' }, url: 'https://' }, { id: newId(), label: { tr: 'Spa randevusu', en: 'Book the spa' }, url: 'https://' },
    ] }),
    createBlock('location', { title: { tr: 'Bize ulaşın', en: 'Contact us' } }), createBlock('session'), createBlock('button'),
  ] },
  { id: 'letter', label: 'Karşılama mektubu', hint: 'Belediye ve kurumlar', blocks: () => [
    createBlock('hero'),
    createBlock('letter', { title: { tr: 'Değerli misafirimiz,', en: 'Dear guest,' }, text: { tr: 'Sizi ağırlamaktan mutluluk duyuyoruz. Ücretsiz internetimizin keyfini çıkarın.', en: 'We are delighted to welcome you. Enjoy our free internet.' } }),
    createBlock('social'), createBlock('button'),
  ] },
  { id: 'feedback', label: 'Memnuniyet', hint: 'Anket önde', blocks: () => [createBlock('hero'), createBlock('survey'), createBlock('button')] },
];

export const SOCIAL_NETWORKS = [
  { host: 'instagram.com', label: 'Instagram' }, { host: 'facebook.com', label: 'Facebook' }, { host: 'x.com', label: 'X' },
  { host: 'youtube.com', label: 'YouTube' }, { host: 'linkedin.com', label: 'LinkedIn' }, { host: 'tiktok.com', label: 'TikTok' },
];
