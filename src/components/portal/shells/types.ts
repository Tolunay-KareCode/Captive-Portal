import type { ReactNode } from 'react';
import type { EffectivePortalState, PortalSkin } from '../../../types/portal';
import type { GuestFlow } from '../guest/useGuestFlow';

/** Kabuk yalnızca çerçeveyi çizer: zemin, marka, kart. Akışın kendisi children içindedir. */
export interface ShellProps {
  flow: GuestFlow;
  effective: EffectivePortalState;
  skin: PortalSkin;
  actions: ReactNode;
  children: ReactNode;
}
