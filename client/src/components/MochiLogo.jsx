import MochiMark from "./MochiMark";

// Marca + nombre. El tamaño sigue al texto que lo rodea (text-xl, text-2xl…)
export default function MochiLogo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-[0.35em] font-display font-extrabold tracking-tight ${className}`}>
      <MochiMark size="1.15em" />
      mochi
    </span>
  );
}
