import { CalendarDays, FileCheck2, Gauge, LayoutDashboard, ListChecks, LogIn, MapPin, Megaphone, MessageSquareText, Palette, PartyPopper } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { StudioTab } from '../types/portal';

/** keywords: komut aramasında bu sekmeye götüren sözcükler */
export const TABS: Array<{ id: StudioTab; label: string; icon: LucideIcon; keywords: string }> = [
  { id: 'overview', label: 'Özet', icon: LayoutDashboard, keywords: 'hızlı kurulum denetim' },
  { id: 'sites', label: 'Lokasyonlar', icon: MapPin, keywords: 'şube atama captive grup yeni sil kopyala' },
  { id: 'login', label: 'Giriş', icon: LogIn, keywords: 'yöntem form alan doğum tarihi cinsiyet kayıt özel alan' },
  { id: 'verification', label: 'Doğrulama', icon: MessageSquareText, keywords: 'sms whatsapp kod şifre üyelik beni hatırla' },
  { id: 'design', label: 'Tasarım', icon: Palette, keywords: 'logo marka renk yazı tipi arka plan tema' },
  { id: 'surveys', label: 'Anketler', icon: ListChecks, keywords: 'memnuniyet nps yarışma soru' },
  { id: 'campaigns', label: 'Kampanyalar', icon: Megaphone, keywords: 'reklam banner popup duyuru kupon video' },
  { id: 'success', label: 'Başarı Ekranı', icon: PartyPopper, keywords: 'yönlendirme bağlandınız mektup sosyal medya harita' },
  { id: 'consent', label: 'Sözleşme ve Dil', icon: FileCheck2, keywords: 'kvkk aydınlatma rıza iys çeviri metin' },
  { id: 'network', label: 'Ağ ve Erişim', icon: Gauge, keywords: 'hız kota süre cihaz vip mac engel çalışma saati bakım' },
  { id: 'calendar', label: 'Takvim', icon: CalendarDays, keywords: 'bayram özel gün anma' },
];
