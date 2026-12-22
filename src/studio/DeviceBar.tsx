import { Lock, RotateCw } from 'lucide-react';
import type { GuestPlatform } from '../components/portal/guest/useGuestFlow';
import type { PreviewDevice } from '../types/portal';

export const DEVICE_PLATFORM: Record<PreviewDevice, GuestPlatform> = { 'iphone-cna': 'ios', android: 'android', desktop: 'desktop' };

interface DeviceBarProps {
  device: PreviewDevice;
  domain: string;
  /** Sayfa Wi-Fi giriş penceresinde değil, telefonun kendi tarayıcısında açık */
  browser: boolean;
  /** İnternet açıldı; iPhone bu anda "İptal" yerine "Bitti" gösterir */
  online: boolean;
}

/** Önizlemedeki cihazın üst çubuğu */
export function DeviceBar({ device, domain, browser, online }: DeviceBarProps) {
  if (device === 'desktop') return <div className="ks-device-bar"><span className="ks-device-dots"><span /><span /><span /></span><b>{domain}</b><span /></div>;
  const top = device === 'iphone-cna' ? { paddingTop: 16 } : undefined;
  if (browser) return <div className="ks-device-bar ks-device-bar--browser" style={top}><span><Lock size={11} /><b>{domain}</b><RotateCw size={12} /></span><small>{device === 'iphone-cna' ? 'Safari' : 'Chrome'}</small></div>;
  if (device === 'android') return <div className="ks-device-bar"><b>Wi-Fi ağında oturum açın</b><span>⋮</span></div>;
  return <div className="ks-device-bar" style={top}>{online ? <span /> : <i>İptal</i>}<b>{domain}</b><i>{online ? 'Bitti' : 'Oturum aç'}</i></div>;
}
