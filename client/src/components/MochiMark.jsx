import { useId } from "react";

// Marca de Mochi: un mochi blando y asimétrico con sonrisa en espacio negativo, apoyado sobre su hoja. Un solo color (hereda currentColor).
export default function MochiMark({ size = 24, className = "" }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width="32" height="32" fill="#fff" />
          <path d="M11.500 15c1.500 2.500 6.500 2.500 8 0" fill="none" stroke="#000" strokeWidth="2.600" strokeLinecap="round" />
        </mask>
      </defs>
      <path mask={`url(#${id})`} d="M2 19C2 11.500 7.500 6 14.500 6c3.500 0 5 2 8 2 4.500 0 7.500 4.500 7.500 11 0 2.800-1.500 4.500-4 4.500H6c-2.500 0-4-1.700-4-4.500Z" />
      <path d="M5 27c7-1.800 15-1.800 22 0-1.500 3-5 3.800-11 3.800S6.500 30 5 27Z" />
    </svg>
  );
}
