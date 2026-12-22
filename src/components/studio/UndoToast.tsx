import { useEffect } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ message, onUndo, onDismiss }: UndoToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 10000);
    return () => window.clearTimeout(timer);
    // Süre yalnızca bildirim açılınca başlar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div role="status" className="fixed z-50 bottom-6 left-1/2 -translate-x-1/2 h-11 pl-4 pr-1.5 rounded-lg bg-[#20252b] shadow-2xl flex items-center gap-3 text-[13px] text-white whitespace-nowrap">
      <RotateCcw className="w-3.5 h-3.5 text-white/60" />
      {message}
      <button type="button" onClick={onUndo} className="h-8 px-3 rounded-md bg-[var(--np-primary-solid)] hover:bg-[var(--np-primary-hover)] text-[var(--np-primary-fg)] inline-flex items-center gap-1.5 text-[12.5px] font-semibold transition cursor-pointer">
        <Undo2 className="w-3.5 h-3.5" /> Geri al
      </button>
    </div>
  );
}
