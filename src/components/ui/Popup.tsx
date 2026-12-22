import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

interface PopupProps {
  label: string;
  trigger: ReactNode;
  className?: string;
  style?: CSSProperties;
  align?: 'start' | 'end' | 'center';
  width?: number;
  title?: string;
  children: (close: () => void) => ReactNode;
}

const GAP = 6;
const EDGE = 8;

/**
 * Düğmenin yanında açılan kutu. Tarayıcının kendi popover katmanını kullanır: kaydırılan bölmeler ve pencereler kesmez,
 * dışarı tıklayınca ve Esc ile kapanır.
 */
export function Popup({ label, trigger, className, style, align = 'start', width = 300, title, children }: PopupProps) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<CSSProperties>({ opacity: 0 });

  useLayoutEffect(() => {
    if (!open) return setPlace({ opacity: 0 });
    const move = () => {
      const button = buttonRef.current!.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = boxRef.current!;
      const start = align === 'start' ? button.left : align === 'end' ? button.right - w : button.left + (button.width - w) / 2;
      const below = button.bottom + GAP;
      const top = below + h > window.innerHeight - EDGE && button.top - GAP - h >= EDGE ? button.top - GAP - h : below;
      setPlace({ left: Math.max(EDGE, Math.min(start, window.innerWidth - w - EDGE)), top: Math.max(EDGE, Math.min(top, window.innerHeight - h - EDGE)) });
    };
    move();
    const observer = new ResizeObserver(move);
    observer.observe(boxRef.current!);
    window.addEventListener('scroll', move, true);
    window.addEventListener('resize', move);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', move, true);
      window.removeEventListener('resize', move);
    };
  }, [open, align]);

  return (
    <>
      <button ref={buttonRef} type="button" className={className} style={style} title={title} aria-label={label} aria-haspopup="dialog" aria-expanded={open} popoverTarget={id}>{trigger}</button>
      <div ref={boxRef} id={id} popover="auto" role="dialog" aria-label={label} className="ks-popup" style={{ width, ...place }} onToggle={(e) => setOpen(e.newState === 'open')}>
        {open && children(() => boxRef.current?.hidePopover())}
      </div>
    </>
  );
}
