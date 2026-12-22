import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { Check, FlipHorizontal2, RotateCcw, RotateCw, Scan, X } from 'lucide-react';
import { dragRect, fitRatio } from '../../utils/cropGeometry';
import type { CropHandle } from '../../utils/cropGeometry';
import { findCrop, saveCrop } from '../../utils/cropStore';
import { FULL_RECT, findContentRect, loadImage, orientImage, readImageFile, renderCrop } from '../../utils/image';
import type { CropRect, CropState, ImageKind } from '../../utils/image';

const ASPECTS: Record<ImageKind, Array<{ id: string; label: string; ratio: number | null }>> = {
  logo: [
    { id: 'free', label: 'Serbest', ratio: null },
    { id: 'square', label: 'Kare', ratio: 1 },
    { id: 'circle', label: 'Daire', ratio: 1 },
    { id: '3:1', label: 'Yatay 3:1', ratio: 3 },
  ],
  background: [
    { id: 'free', label: 'Serbest', ratio: null },
    { id: '16:9', label: 'Yatay 16:9', ratio: 16 / 9 },
    { id: '4:3', label: '4:3', ratio: 4 / 3 },
    { id: 'square', label: 'Kare', ratio: 1 },
    { id: '9:16', label: 'Dikey 9:16', ratio: 9 / 16 },
  ],
  content: [
    { id: 'free', label: 'Serbest', ratio: null },
    { id: '16:9', label: 'Yatay 16:9', ratio: 16 / 9 },
    { id: '4:5', label: 'Dikey 4:5', ratio: 4 / 5 },
    { id: 'square', label: 'Kare', ratio: 1 },
    { id: '9:16', label: 'Tam ekran 9:16', ratio: 9 / 16 },
  ],
};

const TITLES: Record<ImageKind, string> = { logo: 'Logoyu kırp', background: 'Arka planı kırp', content: 'Görseli kırp' };

const HANDLES: Array<{ id: CropHandle; x: number; y: number; cursor: string }> = [
  { id: 'nw', x: 0, y: 0, cursor: 'nwse-resize' },
  { id: 'ne', x: 100, y: 0, cursor: 'nesw-resize' },
  { id: 'se', x: 100, y: 100, cursor: 'nwse-resize' },
  { id: 'sw', x: 0, y: 100, cursor: 'nesw-resize' },
  { id: 'n', x: 50, y: 0, cursor: 'ns-resize' },
  { id: 'e', x: 100, y: 50, cursor: 'ew-resize' },
  { id: 's', x: 50, y: 100, cursor: 'ns-resize' },
  { id: 'w', x: 0, y: 50, cursor: 'ew-resize' },
];

const INITIAL_STATE: CropState = { rotation: 0, flipped: false, aspectId: 'free', rect: FULL_RECT };

const toolButton =
  'h-8 px-2.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--np-text)] transition cursor-pointer disabled:opacity-40 disabled:cursor-default';

interface ImageCropperProps {
  kind: ImageKind;
  source: string;
  image: HTMLImageElement;
  initial: CropState;
  onCancel: () => void;
  onApply: (result: string, state: CropState) => void;
}

function ImageCropper({ kind, source, image, initial, onCancel, onApply }: ImageCropperProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ handle: CropHandle; x: number; y: number; rect: CropRect } | null>(null);
  const [state, setState] = useState<CropState>(initial);
  const { rotation, flipped, aspectId, rect } = state;

  const canvas = useMemo(() => orientImage(image, rotation, flipped, kind), [image, rotation, flipped, kind]);
  const imageRatio = canvas.width / canvas.height;
  const aspects = ASPECTS[kind];
  /** Seçili oranın 0..1 birimlerindeki karşılığı */
  const unitRatio = (id: string, ratioOfImage: number) => {
    const ratio = aspects.find((a) => a.id === id)?.ratio;
    return ratio ? ratio / ratioOfImage : null;
  };
  const ratio = unitRatio(aspectId, imageRatio);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    canvas.className = 'block w-full h-full';
    canvasHostRef.current?.replaceChildren(canvas);
  }, [canvas]);

  const setRect = (next: CropRect) => setState((prev) => ({ ...prev, rect: next }));

  const startDrag = (handle: CropHandle) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { handle, x: e.clientX, y: e.clientY, rect };
  };
  const onDrag = (e: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const stage = stageRef.current?.getBoundingClientRect();
    if (!drag || !stage) return;
    e.stopPropagation();
    setRect(dragRect(drag.rect, drag.handle, (e.clientX - drag.x) / stage.width, (e.clientY - drag.y) / stage.height, ratio));
  };
  const endDrag = () => {
    dragRef.current = null;
  };
  const dragHandlers = (handle: CropHandle) => ({
    onPointerDown: startDrag(handle),
    onPointerMove: onDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  });

  const onKeyDown = (e: KeyboardEvent) => {
    const step = 0.01;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    setRect(dragRect(rect, e.shiftKey ? 'se' : 'move', move[0], move[1], ratio));
  };

  const selectAspect = (id: string) => {
    const next = unitRatio(id, imageRatio);
    setState({ ...state, aspectId: id, rect: next ? fitRatio(FULL_RECT, next) : rect });
  };

  const rotate = () => {
    // 90° saat yönünde: alan da görselle birlikte döner
    const turned = { x: 1 - rect.y - rect.h, y: rect.x, w: rect.h, h: rect.w };
    const next = unitRatio(aspectId, 1 / imageRatio);
    setState({
      ...state,
      // Aynalama döndürmeden sonra uygulandığından, aynalıyken yön tersine döner
      rotation: (rotation + (flipped ? 270 : 90)) % 360,
      rect: next ? fitRatio(FULL_RECT, next) : turned,
    });
  };

  const trim = () => {
    const content = findContentRect(canvas);
    setState({ ...state, aspectId: 'free', rect: content });
  };

  const outputW = Math.round(rect.w * canvas.width);
  const outputH = Math.round(rect.h * canvas.height);
  const box: CSSProperties = {
    left: `${rect.x * 100}%`,
    top: `${rect.y * 100}%`,
    width: `${rect.w * 100}%`,
    height: `${rect.h * 100}%`,
    borderRadius: aspectId === 'circle' ? '50%' : undefined,
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={TITLES[kind]}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(720px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] rounded-[10px] border border-[var(--np-border-strong)] bg-[var(--np-surface)] text-[var(--np-text)] shadow-2xl p-0 backdrop:bg-black/65 backdrop:backdrop-blur-sm"
    >
      <header className="h-12 px-4 border-b border-[var(--np-border)] flex items-center justify-between">
        <h2 className="text-[13px] font-semibold">{TITLES[kind]}</h2>
        <button type="button" aria-label="Kapat" onClick={onCancel} className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-hover)] cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </header>

      <div className="np-checker p-6 flex justify-center select-none">
        <div ref={stageRef} className="relative" style={{ width: `min(100%, ${imageRatio * 50}dvh)`, aspectRatio: imageRatio }}>
          {/* Karartma görselin dışına taşmasın; tutamaçlar ise kenarda kesilmesin */}
          <div className="absolute inset-0 overflow-hidden">
            <div ref={canvasHostRef} className="absolute inset-0" />
            <div className="absolute" style={{ ...box, boxShadow: '0 0 0 9999px rgba(0, 0, 0, .58)' }} />
          </div>
          <div
            tabIndex={0}
            role="group"
            aria-label="Kırpma alanı. Ok tuşları taşır, Shift ile ok tuşları boyutlandırır."
            onKeyDown={onKeyDown}
            {...dragHandlers('move')}
            className="group absolute cursor-move touch-none border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.45),inset_0_0_0_1px_rgba(0,0,0,.25)] outline-none focus-visible:border-sky-400"
            style={box}
          >
            <span className="np-thirds absolute inset-0 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity pointer-events-none" />
          </div>
          {HANDLES.filter((h) => !ratio || h.id.length === 2).map((h) => (
            <span
              key={h.id}
              data-handle={h.id}
              {...dragHandlers(h.id)}
              className="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center touch-none"
              style={{ left: `${(rect.x + (rect.w * h.x) / 100) * 100}%`, top: `${(rect.y + (rect.h * h.y) / 100) * 100}%`, cursor: h.cursor }}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-white border border-black/40 shadow-md" />
            </span>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3 border-t border-[var(--np-border)]">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Oran">
          {aspects.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={aspectId === a.id}
              onClick={() => selectAspect(a.id)}
              className={`${toolButton} ${aspectId === a.id ? '!bg-[var(--np-primary-solid)] !text-[var(--np-primary-fg)] !border-transparent' : ''}`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={rotate} className={toolButton}>
            <RotateCw className="w-3.5 h-3.5" /> Döndür
          </button>
          <button type="button" onClick={() => setState({ ...state, flipped: !flipped, rect: { ...rect, x: 1 - rect.x - rect.w } })} className={toolButton}>
            <FlipHorizontal2 className="w-3.5 h-3.5" /> Aynala
          </button>
          {kind === 'logo' && (
            <button type="button" onClick={trim} className={toolButton}>
              <Scan className="w-3.5 h-3.5" /> Boşlukları at
            </button>
          )}
          <button type="button" onClick={() => setState(INITIAL_STATE)} className={toolButton}>
            <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
          </button>
          <span className="ml-auto text-[12px] font-mono tabular-nums text-[var(--np-text-subtle)]">
            {outputW} × {outputH} px
          </span>
        </div>
      </div>

      <footer className="px-4 py-3 border-t border-[var(--np-border)] flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={toolButton}>
          Vazgeç
        </button>
        <button
          type="button"
          onClick={() => onApply(renderCrop(source, canvas, state, kind), state)}
          className="h-8 px-4 rounded-lg bg-[var(--np-primary-solid)] hover:bg-[var(--np-primary-hover)] text-[var(--np-primary-fg)] inline-flex items-center gap-1.5 text-[13px] font-semibold transition cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" /> Uygula
        </button>
      </footer>
    </dialog>
  );
}

interface CropperControls {
  openFile: (file: File | undefined) => Promise<void>;
  /** Kullanımdaki görseli, varsa kırpılmamış orijinaliyle açar */
  openCurrent: (url: string) => Promise<void>;
  error: string;
  cropper: ReactNode;
}

export function useImageCropper(kind: ImageKind, onApply: (result: string) => void): CropperControls {
  const [session, setSession] = useState<{ source: string; image: HTMLImageElement; initial: CropState } | null>(null);
  const [error, setError] = useState('');

  const open = async (source: string, initial: CropState) => {
    const image = await loadImage(source);
    setError('');
    setSession({ source, image, initial });
  };

  return {
    error,
    openFile: async (file) => {
      if (!file) return;
      try {
        await open(await readImageFile(file, kind), INITIAL_STATE);
      } catch {
        setError('Bu dosya açılamadı. PNG, JPG, WebP veya SVG seçin.');
      }
    },
    openCurrent: async (url) => {
      try {
        const saved = await findCrop(url);
        await open(saved?.source ?? url, saved?.state ?? INITIAL_STATE);
      } catch {
        setError('Bu adresteki görsel kırpılamıyor. Görseli indirip "Yükle" ile ekleyin.');
      }
    },
    cropper: session && (
      <ImageCropper
        kind={kind}
        {...session}
        onCancel={() => setSession(null)}
        onApply={(result, state) => {
          void saveCrop(result, { source: session.source, state });
          onApply(result);
          setSession(null);
        }}
      />
    ),
  };
}
