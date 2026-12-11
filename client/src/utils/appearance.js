// Única fuente de verdad del look de la página pública (preview y perfil). Mantener sincronizado con server/utils/appearance.js
export const FONTS = ["Inter", "Poppins", "DM Sans", "Playfair Display", "Space Grotesk", "Lora", "Montserrat", "JetBrains Mono"];

// Formas de la foto de perfil (diseño "Forma"). Clases completas para que Tailwind las detecte; mantener ids sincronizados con el servidor
export const SHAPES = {
  hexagon: { label: "Hexágono", css: "[clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]" },
  squircle: { label: "Cuadrado suave", css: "rounded-[30%]" },
  circle: { label: "Círculo", css: "rounded-full" },
  octagon: { label: "Octógono", css: "[clip-path:polygon(30%_0%,70%_0%,100%_30%,100%_70%,70%_100%,30%_100%,0%_70%,0%_30%)]" },
  diamond: { label: "Rombo", css: "[clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]" },
  star: { label: "Estrella", css: "[clip-path:polygon(50%_0%,61%_35%,98%_35%,68%_57%,79%_91%,50%_70%,21%_91%,32%_57%,2%_35%,39%_35%)]" },
  arch: { label: "Arco", css: "rounded-t-full rounded-b-2xl" },
  blob: { label: "Mochi", css: "rounded-[60%_40%_30%_70%/60%_30%_70%_40%]" },
};

export const defaultAppearance = {
  header: { layout: "classic", shape: "hexagon", titleColor: "#ffffff", bannerImage: "" },
  background: { type: "gradient", color: "#0b1f10", color2: "#1a7a2e", angle: 160, image: "", blur: 0 },
  buttons: { style: "solid", radius: 2, shadow: "soft", color: "#43e660", textColor: "#0b1f10" },
  text: { font: "Inter", color: "#ffffff" },
};

// Rellena lo que falte (usuarios antiguos con appearance NULL)
export const withDefaults = (appearance) => ({
  header: { ...defaultAppearance.header, ...appearance?.header },
  background: { ...defaultAppearance.background, ...appearance?.background },
  buttons: { ...defaultAppearance.buttons, ...appearance?.buttons },
  text: { ...defaultAppearance.text, ...appearance?.text },
});

const RADIUS = ["4px", "12px", "20px", "999px"];
const SHADOW = {
  none: "none",
  soft: "0 4px 14px rgb(0 0 0 / 0.18)",
  strong: "0 10px 28px rgb(0 0 0 / 0.38)",
  hard: "4px 4px 0 rgb(0 0 0 / 0.85)",
};

export const backgroundCss = ({ type, color, color2, angle, image }) => {
  if (type === "image" && image) return `center / cover no-repeat url("${image}")`;
  if (type === "gradient") return `linear-gradient(${angle}deg, ${color}, ${color2})`;
  return color;
};

// Variables CSS que consume ProfileView
export const appearanceToStyle = (raw) => {
  const { background, buttons, text, header } = withDefaults(raw);
  return {
    "--p-bg": backgroundCss(background),
    "--p-btn-bg": buttons.style === "solid" ? buttons.color : buttons.style === "glass" ? `${buttons.color}33` : "transparent",
    "--p-btn-fg": buttons.style === "solid" ? buttons.textColor : text.color,
    "--p-btn-border": buttons.style === "outline" ? `2px solid ${buttons.color}` : buttons.style === "glass" ? `1px solid ${buttons.color}66` : "0",
    "--p-btn-blur": buttons.style === "glass" ? "blur(10px)" : "none",
    "--p-btn-radius": RADIUS[buttons.radius],
    "--p-btn-shadow": SHADOW[buttons.shadow],
    "--p-text": text.color,
    "--p-title": header.titleColor,
    fontFamily: `"${text.font}", ui-sans-serif, system-ui, sans-serif`,
  };
};
