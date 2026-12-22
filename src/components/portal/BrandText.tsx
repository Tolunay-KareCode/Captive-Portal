import type { CSSProperties } from 'react';
import { FONT_FAMILY_MAP } from '../../data/presets';
import type { BrandLine, BrandTextStyle } from '../../types/portal';

/** Boş renk ve yazı tipi temadan gelir; boyut, temanın kendi boyutunun yüzdesidir. */
export function brandTextCss(style: BrandTextStyle, basePx: number): CSSProperties {
  return {
    color: style.color || undefined,
    fontFamily: style.font ? FONT_FAMILY_MAP[style.font].css : undefined,
    fontSize: (basePx * style.size) / 100,
    fontWeight: style.bold ? 700 : 400,
    fontStyle: style.italic ? 'italic' : undefined,
    lineHeight: 1.35,
    overflowWrap: 'anywhere',
  };
}

export function BrandLines({ lines, basePx }: { lines: BrandLine[]; basePx: number }) {
  return (
    <>
      {lines.filter((line) => line.text.trim()).map((line) => (
        <div key={line.id} style={brandTextCss(line.style, basePx)}>{line.text}</div>
      ))}
    </>
  );
}
