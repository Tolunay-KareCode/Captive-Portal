import { newId } from './localized';
import type { Campaign, CampaignMedia, CampaignPlacement } from './types';

export const PLACEMENTS: Array<{ value: CampaignPlacement; label: string; hint: string }> = [
  { value: 'popup', label: 'Açılış penceresi', hint: 'Sayfa açılınca formun önünde' },
  { value: 'banner', label: 'Form altı banner', hint: 'Giriş formunun altında' },
  { value: 'fullscreen', label: 'Tam ekran', hint: 'İnternet açılmadan önce, geri sayımlı' },
  { value: 'success', label: 'Başarı ekranı', hint: 'Bağlandıktan sonra, sırayla döner' },
];

export const MEDIA_TYPES: Array<{ value: CampaignMedia; label: string }> = [
  { value: 'image', label: 'Görsel' }, { value: 'video', label: 'Video' }, { value: 'text', label: 'Yazı' },
];

export function createCampaign(patch: Partial<Campaign> = {}): Campaign {
  return {
    id: newId(), name: 'Yeni kampanya', siteIds: null, enabled: true, placement: 'popup', media: 'image', mediaUrl: '', title: {}, text: {}, buttonLabel: {}, link: '',
    couponCode: '', skipAfterSeconds: 5, startDate: '', endDate: '', days: [1, 2, 3, 4, 5, 6, 7], from: '00:00', to: '23:59', repeat: 'always', priority: 1, hideOnMemorial: true,
    ...patch,
  };
}

/** YouTube ve Vimeo bağlantısını gömülebilir adrese çevirir; dosya bağlantısına dokunmaz. */
export function embedUrl(url: string): string | null {
  const youtube = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&mute=1&playsinline=1`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1&muted=1` : null;
}

/** Yalnızca web, telefon ve e-posta bağlantıları açılır. */
export function safeLink(url: string): string | undefined {
  const value = url.trim();
  if (/^(https?:\/\/[^\s/]+|mailto:|tel:)/i.test(value)) return value;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value) ? `https://${value}` : undefined;
}
