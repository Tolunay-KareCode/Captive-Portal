import {
  ArrowRight, BadgeCheck, BedDouble, Building2, CalendarHeart, Car, CheckCircle2, CircleHelp, Gauge, Handshake, IdCard, Image, KeyRound, Link, Mail, MailOpen, MapPin,
  Megaphone, MousePointerClick, Network, Phone, Plane, Share2, Smartphone, SmartphoneNfc, Star, Ticket, Type, UserCheck, UserRound, Contact, BookUser, VenusAndMars,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Çekirdekteki ikon adları → çizimler. Çekirdek görünüm kütüphanesini tanımaz. */
const ICONS: Record<string, LucideIcon> = {
  // Yöntemler
  userPhone: SmartphoneNfc, phone: Phone, idUser: Contact, id: IdCard, passport: BookUser, key: KeyRound, network: Network, badge: BadgeCheck, ticket: Ticket,
  bed: BedDouble, plane: Plane, handshake: Handshake, userCheck: UserCheck, mail: Mail, share: Share2, pointer: MousePointerClick,
  // Başarı ekranı blokları
  check: CheckCircle2, arrow: ArrowRight, gauge: Gauge, megaphone: Megaphone, star: Star, letter: MailOpen, link: Link, pin: MapPin, smartphone: Smartphone, image: Image, text: Type,
  // Alanlar
  user: UserRound, birth: CalendarHeart, gender: VenusAndMars, building: Building2, car: Car,
};

export function MethodIcon({ name, size = 16 }: { name: string; size?: number }) {
  const Icon = ICONS[name] ?? CircleHelp;
  return <Icon size={size} aria-hidden="true" />;
}
