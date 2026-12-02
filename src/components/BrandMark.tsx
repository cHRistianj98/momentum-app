// Znak Momentum („Rozpęd”): trzy bloki czasu przesunięte w prawo i w górę,
// każdy dłuższy i mocniejszy od poprzedniego. Geometria jak w scripts/brand-icons.mjs (wersja LARGE),
// viewBox przycięty do samych bloków, żeby znak stał blisko napisu.
// Kolory bloków: --brand-bar-1…3 (jasny i ciemny motyw w styles-v06.css).
const BARS = [
  { x: 9, y: 42, w: 14 },
  { x: 15, y: 28, w: 22 },
  { x: 21, y: 14, w: 34 },
] as const;

interface BrandMarkProps {
  className?: string;
  /** Tekst alternatywny; bez niego znak jest dekoracją obok napisu „momentum”. */
  title?: string;
}

export function BrandMark({ className = '', title }: BrandMarkProps) {
  return (
    <svg
      className={`brand-glyph ${className}`.trim()}
      viewBox="9 14 46 37"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {BARS.map((bar, i) => (
        <rect key={i} className={`brand-bar brand-bar--${i + 1}`} x={bar.x} y={bar.y} width={bar.w} height={9} rx={4.5} />
      ))}
    </svg>
  );
}
