export type ImageKind = 'logo' | 'background' | 'content';

/** Kırpma alanı; yönü düzeltilmiş görselin genişlik ve yüksekliğine oranla 0..1 */
export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CropState {
  rotation: number; // 0, 90, 180, 270
  flipped: boolean;
  aspectId: string;
  rect: CropRect;
}

export const FULL_RECT: CropRect = { x: 0, y: 0, w: 1, h: 1 };

const MAX_SOURCE_SIDE = 2400;
const MAX_OUTPUT_SIDE: Record<ImageKind, number> = { logo: 800, background: 1920, content: 1080 };

const isSvg = (src: string) => src.startsWith('data:image/svg+xml');

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  // Başka adresteki görsel, sunucusu izin veriyorsa kırpılabilir
  if (/^https?:/.test(src)) image.crossOrigin = 'anonymous';
  image.src = src;
  await image.decode();
  return image;
}

function encode(canvas: HTMLCanvasElement, kind: ImageKind): string {
  return kind === 'logo' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.86);
}

function createCanvas(width: number, height: number, kind: ImageKind) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  if (kind !== 'logo') {
    // JPEG saydamlığı siyaha çevirir
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return { canvas, context };
}

/** Seçilen dosyayı kırpma ekranının kullanacağı kaynağa çevirir; çok büyük fotoğrafları küçültür. */
export async function readImageFile(file: File, kind: ImageKind): Promise<string> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const image = await loadImage(source);
  const longest = Math.max(image.naturalWidth, image.naturalHeight);
  if (isSvg(source) || longest <= MAX_SOURCE_SIDE) return source;
  const scale = MAX_SOURCE_SIDE / longest;
  const { canvas, context } = createCanvas(image.naturalWidth * scale, image.naturalHeight * scale, kind);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return encode(canvas, kind);
}

/** Görseli döndürülmüş ve aynalanmış haliyle tuvale çizer. */
export function orientImage(image: HTMLImageElement, rotation: number, flipped: boolean, kind: ImageKind): HTMLCanvasElement {
  const naturalW = image.naturalWidth || 800;
  const naturalH = image.naturalHeight || 800;
  const longest = Math.max(naturalW, naturalH);
  const scale = isSvg(image.src) ? 1600 / longest : Math.min(1, MAX_SOURCE_SIDE / longest);
  const width = naturalW * scale;
  const height = naturalH * scale;
  const sideways = rotation % 180 !== 0;
  const { canvas, context } = createCanvas(sideways ? height : width, sideways ? width : height, kind);
  context.translate(canvas.width / 2, canvas.height / 2);
  if (flipped) context.scale(-1, 1);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  return canvas;
}

export function renderCrop(source: string, oriented: HTMLCanvasElement, state: CropState, kind: ImageKind): string {
  const { rect } = state;
  const circle = state.aspectId === 'circle';
  const untouched = rect.x === 0 && rect.y === 0 && rect.w === 1 && rect.h === 1 && state.rotation === 0 && !state.flipped;
  if (untouched && !circle && isSvg(source)) return source; // Vektör logo net kalsın

  const width = rect.w * oriented.width;
  const height = rect.h * oriented.height;
  const scale = Math.min(1, MAX_OUTPUT_SIDE[kind] / Math.max(width, height));
  const { canvas, context } = createCanvas(width * scale, height * scale, kind);
  if (circle) {
    context.beginPath();
    context.ellipse(canvas.width / 2, canvas.height / 2, canvas.width / 2, canvas.height / 2, 0, 0, Math.PI * 2);
    context.clip();
  }
  context.drawImage(oriented, rect.x * oriented.width, rect.y * oriented.height, width, height, 0, 0, canvas.width, canvas.height);
  return encode(canvas, kind);
}

/** Köşe pikseliyle aynı renkteki (veya saydam) kenar boşluklarını dışarıda bırakan alanı bulur. */
export function findContentRect(oriented: HTMLCanvasElement): CropRect {
  const scale = Math.min(1, 400 / Math.max(oriented.width, oriented.height));
  const { canvas, context } = createCanvas(oriented.width * scale, oriented.height * scale, 'logo');
  context.drawImage(oriented, 0, 0, canvas.width, canvas.height);
  const { width, height } = canvas;
  const { data } = context.getImageData(0, 0, width, height);
  const isEdgeColor = (i: number) =>
    data[i + 3] < 12 ||
    (data[3] >= 12 && [0, 1, 2, 3].every((c) => Math.abs(data[i + c] - data[c]) < 18));

  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (isEdgeColor((y * width + x) * 4)) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return FULL_RECT;
  left = Math.max(0, left - 1);
  top = Math.max(0, top - 1);
  right = Math.min(width, right + 2);
  bottom = Math.min(height, bottom + 2);
  return { x: left / width, y: top / height, w: (right - left) / width, h: (bottom - top) / height };
}
