// Plataformas conocidas: detectan el título al pegar una URL y alimentan el modal "Agrega"
export const platforms = [
  { id: "instagram", title: "Instagram", domains: ["instagram.com", "instagr.am"], category: "social", description: "Muestra tus publicaciones y reels" },
  { id: "tiktok", title: "TikTok", domains: ["tiktok.com"], category: "social", description: "Comparte tu perfil de TikTok" },
  { id: "x", title: "X", domains: ["x.com", "twitter.com"], category: "social", description: "Enlaza tu cuenta de X" },
  { id: "threads", title: "Threads", domains: ["threads.net"], category: "social", description: "Enlaza tu perfil de Threads" },
  { id: "facebook", title: "Facebook", domains: ["facebook.com", "fb.watch"], category: "social", description: "Enlaza tu página o perfil" },
  { id: "linkedin", title: "LinkedIn", domains: ["linkedin.com", "lnkd.in"], category: "contact", description: "Conecta con tu red profesional" },
  { id: "github", title: "GitHub", domains: ["github.com"], category: "contact", description: "Muestra tus repositorios" },
  { id: "discord", title: "Discord", domains: ["discord.com", "discord.gg"], category: "social", description: "Invita a tu comunidad" },
  { id: "pinterest", title: "Pinterest", domains: ["pinterest.com", "pin.it"], category: "social", description: "Comparte tus tableros" },
  { id: "youtube", title: "YouTube", domains: ["youtube.com", "youtu.be"], category: "media", description: "Lleva a tu canal o a un vídeo" },
  { id: "twitch", title: "Twitch", domains: ["twitch.tv"], category: "media", description: "Avisa de tus directos" },
  { id: "spotify", title: "Spotify", domains: ["spotify.com", "open.spotify.com"], category: "media", description: "Comparte música o tu podcast" },
];

export const platformFromUrl = (rawUrl) => {
  const value = rawUrl.trim();
  if (!value) return null;

  try {
    const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const hostname = new URL(url).hostname.toLowerCase();
    return (
      platforms.find(({ domains }) =>
        domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
      ) || null
    );
  } catch {
    return null;
  }
};

// Un enlace tiene miniatura si el usuario subió una imagen o si su URL es de una red conocida
export const hasThumb = (link) => Boolean(link.image || platformFromUrl(link.url || ""));

export const detectPlatformTitle = (rawUrl) => platformFromUrl(rawUrl)?.title || "";

// ¿Parece una URL lo que se ha pegado en el buscador?
export const looksLikeUrl = (value) =>
  /^https?:\/\//i.test(value.trim()) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value.trim());

export function normaliseUrl(raw) {
  if (typeof raw !== "string") {
    throw new Error("La URL debe ser un string");
  }

  const url = raw.trim();
  if (!url) {
    throw new Error("La URL está vacía");
  }

  const withProtocol = /^https?:\/\//i.test(url) ? url : `https://${url}`;

  let parsed;
  try {
    parsed = new URL(withProtocol);
  } catch (error) {
    throw new Error("La URL no es válida", { cause: error });
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Solo se permiten URLs http o https");
  }

  if (!parsed.hostname) {
    throw new Error("La URL debe tener un dominio");
  }

  return parsed.toString();
}

export const hostnameOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export const brandColors = {
  instagram: "#e1306c",
  youtube: "#ff0033",
  tiktok: "#111111",
  x: "#111111",
  github: "#24292f",
  linkedin: "#0a66c2",
  twitch: "#9146ff",
  spotify: "#1db954",
  facebook: "#1877f2",
  threads: "#111111",
  pinterest: "#e60023",
  discord: "#5865f2",
  web: "#0b1f10",
};
