import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Misafir sayfasının kökü. Pencereler kartın içinde sıkışmasın diye buraya çizilir. */
export const OverlayRoot = createContext<HTMLElement | null>(null);

export function Overlay({ children }: { children: ReactNode }) {
  const root = useContext(OverlayRoot);
  return root ? createPortal(children, root) : null;
}
