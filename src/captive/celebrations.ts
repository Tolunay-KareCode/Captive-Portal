import type { CelebrationConfig, CelebrationEffect } from './types';

/** Başarı ekranındaki kutlamalar. Çizimleri components/portal/guest/celebrationEngine.ts içindedir. */
export const CELEBRATIONS: Array<{ id: CelebrationEffect; label: string }> = [
  { id: 'none', label: 'Kutlama yok' },
  { id: 'burst', label: 'Konfeti patlaması' },
  { id: 'rain', label: 'Konfeti yağmuru' },
  { id: 'streamers', label: 'Serpantin' },
  { id: 'fireworks', label: 'Havai fişek' },
  { id: 'balloons', label: 'Balonlar' },
  { id: 'lanterns', label: 'Dilek fenerleri' },
  { id: 'stars', label: 'Yıldız tozu' },
  { id: 'hearts', label: 'Kalpler' },
  { id: 'petals', label: 'Gül yaprakları' },
  { id: 'snow', label: 'Kar' },
];

export const DEFAULT_CELEBRATION: CelebrationConfig = { effect: 'none', palette: 'mixed', amount: 'normal', loop: false };

/** Önceden yalnızca açık/kapalı konfeti vardı. */
export const celebrationFromOld = (confetti: boolean | undefined): CelebrationConfig => ({ ...DEFAULT_CELEBRATION, effect: confetti ? 'burst' : 'none' });
