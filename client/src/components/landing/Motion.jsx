import { useEffect, useRef } from "react";
import { reduced, useInView } from "./useInView";

const nf = new Intl.NumberFormat("es-ES", { useGrouping: "always" });

// Aparece deslizando desde abajo (o desde arriba si vuelves hacia arriba) y se repite cada vez que entra en pantalla
export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, shown, side] = useInView();
  const hidden = side === "above" ? "-translate-y-8" : "translate-y-8";
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
      className={`transition duration-700 ease-out motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100" : `${hidden} opacity-0`} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Número que sube de 0 al valor cada vez que `active` pasa a verdadero
export function CountUp({ to, active, duration = 1400 }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!active || reduced()) {
      node.textContent = nf.format(active || reduced() ? to : 0);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      node.textContent = nf.format(Math.round(to * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, to, duration]);

  return <span ref={ref}>{nf.format(reduced() ? to : 0)}</span>;
}

// Barra que se llena hasta `percent` cuando `active`
export function GrowBar({ percent, active, delay = 0 }) {
  return (
    <div
      className="h-full rounded-full bg-brand-gradient transition-[width] duration-1000 ease-out motion-reduce:transition-none"
      style={{ width: active ? `${percent}%` : "0%", transitionDelay: active ? `${delay}ms` : "0ms" }}
    />
  );
}
