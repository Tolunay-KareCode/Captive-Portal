export interface ContrastResult {
  ratio: number;
  grade: 'AAA' | 'AA' | 'AA-Large' | 'FAIL';
  label: string;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
  }
  return null;
}

function getRelativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return 1;
  const lumA = getRelativeLuminance(rgbA);
  const lumB = getRelativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getReadableTextColor(backgroundHex: string): '#FFFFFF' | '#0B0C0F' {
  const whiteRatio = getContrastRatio(backgroundHex, '#FFFFFF');
  const darkRatio = getContrastRatio(backgroundHex, '#0B0C0F');
  return whiteRatio >= darkRatio ? '#FFFFFF' : '#0B0C0F';
}

export function evaluateContrast(hexA: string, hexB: string): ContrastResult {
  const ratio = getContrastRatio(hexA, hexB);
  if (ratio >= 7) return { ratio, grade: 'AAA', label: 'Mükemmel (AAA)' };
  if (ratio >= 4.5) return { ratio, grade: 'AA', label: 'Uygun (AA)' };
  if (ratio >= 3) return { ratio, grade: 'AA-Large', label: 'Büyük Metin (AA)' };
  return { ratio, grade: 'FAIL', label: 'Düşük Kontrast' };
}
