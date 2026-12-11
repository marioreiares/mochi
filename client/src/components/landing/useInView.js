import { useEffect, useRef, useState } from "react";

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Avisa cuando el elemento entra o sale de la pantalla y por qué lado salió (para animar según se haga scroll arriba o abajo)
export function useInView() {
  const ref = useRef(null);
  const [state, setState] = useState({ inView: reduced(), side: "below" });

  useEffect(() => {
    if (reduced()) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setState({ inView: entry.isIntersecting, side: entry.boundingClientRect.top < 0 ? "above" : "below" }),
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, state.inView, state.side];
}

