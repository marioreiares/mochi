import { useEffect, useRef, useState } from "react";
import { shareProfile } from "../utils/share";
import ProfileView from "./ProfileView";
import { withDefaults } from "../utils/appearance";

// Mockup de iPhone (proporción 9:19.5). El ancho lo decide quien lo usa; todo escala con cqw.
const button = "absolute w-[3px] bg-zinc-600";
const PHONE_WIDTH = 390; // ancho CSS de un iPhone: el contenido se maqueta a este tamaño y se escala al mockup

// Mide la pantalla del mockup y devuelve la escala y el alto (en px de iPhone) para llenarla
function useScreenScale() {
  const ref = useRef(null);
  const [screen, setScreen] = useState({ scale: 1, height: 844 });

  useEffect(() => {
    const node = ref.current;
    const observer = new ResizeObserver(() => {
      const scale = node.clientWidth / PHONE_WIDTH;
      setScreen({ scale, height: node.clientHeight / scale });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, screen];
}

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Negro sobre fondos claros y blanco sobre oscuros, según lo que haya bajo la barra de estado
function statusInk(profile) {
  const { header, background } = withDefaults(profile?.appearance);
  if (header.layout === "banner") return header.bannerImage ? "white" : "black"; // sin imagen el banner es el degradado verde, claro
  if (header.layout === "hero") return profile?.avatar ? "white" : "black";
  if (background.type === "image") return "white";
  const colors = background.type === "solid" ? [background.color] : [background.color, background.color2];
  return colors.reduce((sum, c) => sum + luminance(c), 0) / colors.length > 0.55 ? "black" : "white";
}

export default function ProfilePreview({ profile, links = [], maxLinks = null, className = "w-[320px]" }) {
  const items = maxLinks === null ? links : links.slice(0, maxLinks);
  const [screenRef, { scale, height }] = useScreenScale();
  const ink = statusInk(profile);

  return (
    <div className={`relative mx-auto aspect-[9/19.5] [container-type:inline-size] ${className}`}>
      {/* Botones laterales: acción, volumen y encendido */}
      <span className={`${button} -left-[3px] top-[12%] h-[3.5%] rounded-l`} />
      <span className={`${button} -left-[3px] top-[18%] h-[7%] rounded-l`} />
      <span className={`${button} -left-[3px] top-[27%] h-[7%] rounded-l`} />
      <span className={`${button} -right-[3px] top-[22%] h-[11%] rounded-r`} />

      {/* Marco de titanio */}
      <div className="absolute inset-0 rounded-[14%/6.5%] bg-linear-to-b from-zinc-500 via-zinc-700 to-zinc-500 p-[1.1cqw] shadow-2xl shadow-ink/40">
        <div className="relative h-full w-full overflow-hidden rounded-[13%/6%] bg-black p-[1.6cqw]">
          <div ref={screenRef} className="relative h-full w-full overflow-hidden rounded-[11.5%/5.3%] bg-black">
            {/* Barra de estado + Dynamic Island */}
            <div className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[10cqw] items-center justify-between px-[8cqw] pt-[2cqw] text-[4cqw] font-semibold ${ink === "black" ? "text-black" : "text-white"}`}>
              <span>9:41</span>
              <span className="flex items-center gap-[1.4cqw]">
                {/* Cobertura: 4 barras redondeadas */}
                <svg viewBox="0 0 19 12" className="h-[3.1cqw] w-[4.9cqw]" fill="currentColor" aria-hidden="true">
                  <rect x="0" y="7.5" width="3.2" height="4.5" rx="1" />
                  <rect x="5.3" y="5" width="3.2" height="7" rx="1" />
                  <rect x="10.6" y="2.5" width="3.2" height="9.5" rx="1" />
                  <rect x="15.8" y="0" width="3.2" height="12" rx="1" />
                </svg>
                {/* Wifi: tres sectores concéntricos como en iOS */}
                <svg viewBox="0 0 17 12" className="h-[3.1cqw] w-[4.4cqw]" fill="currentColor" aria-hidden="true">
                  <path d="M0.72 3.72A11 11 0 0 1 16.28 3.72L14.72 5.28A8.8 8.8 0 0 0 2.28 5.28Z" />
                  <path d="M3.13 6.13A7.6 7.6 0 0 1 13.87 6.13L12.32 7.68A5.4 5.4 0 0 0 4.68 7.68Z" />
                  <path d="M8.5 11.5L6.1 9.1A3.4 3.4 0 0 1 10.9 9.1Z" />
                </svg>
                {/* Batería llena con borde translúcido y polo */}
                <svg viewBox="0 0 27 13" className="h-[3.3cqw] w-[6.8cqw]" fill="currentColor" aria-hidden="true">
                  <rect x="0.5" y="0.5" width="22" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.4" />
                  <rect x="2" y="2" width="19" height="9" rx="2.5" />
                  <path d="M24.2 4.4v4.2c.9-.3 1.5-1.2 1.5-2.1s-.6-1.8-1.5-2.1z" fillOpacity="0.45" />
                </svg>
              </span>
            </div>
            <div className="absolute left-1/2 top-[2.6cqw] z-30 h-[7.6cqw] w-[27cqw] -translate-x-1/2 rounded-full bg-black" />

            <div
              className="preview-scroll origin-top-left overflow-y-auto"
              style={{ width: PHONE_WIDTH, height, transform: `scale(${scale})` }}
            >
              <ProfileView
                profile={profile}
                items={items}
                topInset="54px"
                bottomInset="34px"
                onShare={() => shareProfile(profile)}
                emptyText="Aún no tienes enlaces. Pulsa «Agrega» para crear el primero."
              />
            </div>

            {/* Indicador de inicio */}
            <div className={`pointer-events-none absolute bottom-[2cqw] left-1/2 z-20 h-[1.2cqw] w-[34cqw] -translate-x-1/2 rounded-full ${ink === "black" ? "bg-black" : "bg-white"}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
