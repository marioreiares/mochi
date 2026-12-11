import { Globe } from "lucide-react";
import {
  siDiscord, siFacebook, siGithub, siInstagram, siPinterest, siSpotify, siThreads, siTiktok, siTwitch, siX, siYoutube,
} from "simple-icons";
import { brandColors, platformFromUrl } from "../utils/links";

// Logos oficiales (Simple Icons). LinkedIn no está en la colección: se dibuja su "in".
const logos = {
  instagram: siInstagram, youtube: siYoutube, tiktok: siTiktok, x: siX, github: siGithub, twitch: siTwitch,
  spotify: siSpotify, facebook: siFacebook, threads: siThreads, pinterest: siPinterest, discord: siDiscord,
};

// `icon`: imagen personalizada (URL); si no hay, se usa el logo oficial de la red
export default function SocialIcon({ platform, icon, size = 20, className = "" }) {
  if (icon) {
    return <img src={icon} alt="" width={size} height={size} loading="lazy" className={`rounded-md object-cover ${className}`} style={{ width: size, height: size }} />;
  }
  if (logos[platform]) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d={logos[platform].path} />
      </svg>
    );
  }
  if (platform === "linkedin") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
        <text x="12" y="18" textAnchor="middle" fontSize="17" fontWeight="700" fill="currentColor" fontFamily="inherit">in</text>
      </svg>
    );
  }
  return <Globe size={size} className={className} aria-hidden="true" />;
}

// Cuadro con el color de la marca y su logo en blanco (o la imagen personalizada)
export function SocialTile({ platform, icon, size = 40 }) {
  if (icon) return <SocialIcon platform={platform} icon={icon} size={size} className="shrink-0 rounded-xl" />;
  return (
    <span className="flex shrink-0 items-center justify-center rounded-xl text-white" style={{ width: size, height: size, background: brandColors[platform] || brandColors.web }}>
      <SocialIcon platform={platform} size={size * 0.52} />
    </span>
  );
}

// Miniatura de un enlace: su imagen, o el logo de la red si la URL es de una red conocida (si no, nada).
// Rellena la caja que le des con `className` (tamaño y esquinas).
export function LinkThumb({ link, className = "" }) {
  if (link.image) return <img src={link.image} alt="" loading="lazy" className={`bg-white object-cover ${className}`} />;
  const platform = platformFromUrl(link.url || "")?.id;
  if (!platform) return null;
  return (
    <span className={`flex items-center justify-center text-white ${className}`} style={{ background: brandColors[platform] }}>
      <SocialIcon platform={platform} size="55%" />
    </span>
  );
}
