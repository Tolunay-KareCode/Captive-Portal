import type { CropRect } from './image';

export type CropHandle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const MIN = 0.04;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Oranı koruyarak, verilen alanın ortasına sığan en büyük alan. ratio: 0..1 birimlerinde en/boy */
export function fitRatio(area: CropRect, ratio: number): CropRect {
  const w = Math.min(area.w, area.h * ratio);
  const h = w / ratio;
  return { x: area.x + (area.w - w) / 2, y: area.y + (area.h - h) / 2, w, h };
}

/** Sürükleme sonrası alan; hiçbir zaman görselin dışına taşmaz. ratio null ise serbest. */
export function dragRect(start: CropRect, handle: CropHandle, dx: number, dy: number, ratio: number | null): CropRect {
  if (handle === 'move') {
    return { ...start, x: clamp(start.x + dx, 0, 1 - start.w), y: clamp(start.y + dy, 0, 1 - start.h) };
  }

  const right = start.x + start.w;
  const bottom = start.y + start.h;

  if (ratio) {
    const toEast = handle.includes('e');
    const toSouth = handle.includes('s');
    const spaceX = toEast ? 1 - start.x : right;
    const spaceY = toSouth ? 1 - start.y : bottom;
    const wanted = Math.max(start.w + (toEast ? dx : -dx), (start.h + (toSouth ? dy : -dy)) * ratio);
    const max = Math.min(spaceX, spaceY * ratio);
    const w = clamp(wanted, Math.min(max, MIN * Math.max(1, ratio)), max);
    const h = w / ratio;
    return { x: toEast ? start.x : right - w, y: toSouth ? start.y : bottom - h, w, h };
  }

  const x1 = handle.includes('w') ? clamp(start.x + dx, 0, right - MIN) : start.x;
  const x2 = handle.includes('e') ? clamp(right + dx, start.x + MIN, 1) : right;
  const y1 = handle.includes('n') ? clamp(start.y + dy, 0, bottom - MIN) : start.y;
  const y2 = handle.includes('s') ? clamp(bottom + dy, start.y + MIN, 1) : bottom;
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
