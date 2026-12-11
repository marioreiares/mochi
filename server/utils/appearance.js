// Frontera de confianza: todo diseño pasa por estas allowlists antes de guardarse.
// Los valores por defecto viven también en client/src/utils/appearance.js (mantener sincronizados).
const FONTS = ['Inter', 'Poppins', 'DM Sans', 'Playfair Display', 'Space Grotesk', 'Lora', 'Montserrat', 'JetBrains Mono'];
const PLATFORMS = ['instagram', 'youtube', 'tiktok', 'x', 'github', 'linkedin', 'twitch', 'spotify', 'facebook', 'threads', 'pinterest', 'discord', 'web'];

const HEX = /^#[0-9a-fA-F]{6}$/;
const HTTPS = /^https:\/\/[^\s]{1,250}$/;

const DEFAULTS = {
  header: { layout: 'classic', shape: 'hexagon', titleColor: '#ffffff', bannerImage: '' },
  background: { type: 'gradient', color: '#0b1f10', color2: '#1a8a33', angle: 160, image: '', blur: 0 },
  buttons: { style: 'solid', radius: 2, shadow: 'soft', color: '#43e660', textColor: '#0b1f10' },
  text: { font: 'Inter', color: '#ffffff' },
};

const fail = (field) => { throw new Error(`Valor no válido: ${field}`); };
const pick = (value, allowed, field) => (allowed.includes(value) ? value : fail(field));
const color = (value, field) => (typeof value === 'string' && HEX.test(value) ? value.toLowerCase() : fail(field));
const int = (value, min, max, field) => (Number.isInteger(value) && value >= min && value <= max ? value : fail(field));
const image = (value, field) => (value === '' || (typeof value === 'string' && HTTPS.test(value)) ? value : fail(field));

function validateAppearance(input) {
  if (!input || typeof input !== 'object') fail('appearance');
  const { header = {}, background = {}, buttons = {}, text = {} } = input;
  const d = DEFAULTS;
  return {
    header: {
      layout: pick(header.layout ?? d.header.layout, ['classic', 'hero', 'banner', 'shape'], 'header.layout'),
      shape: pick(header.shape ?? d.header.shape, ['hexagon', 'squircle', 'circle', 'octagon', 'diamond', 'star', 'arch', 'blob'], 'header.shape'),
      titleColor: color(header.titleColor ?? d.header.titleColor, 'header.titleColor'),
      bannerImage: image(header.bannerImage ?? d.header.bannerImage, 'header.bannerImage'),
    },
    background: {
      type: pick(background.type ?? d.background.type, ['solid', 'gradient', 'image'], 'background.type'),
      color: color(background.color ?? d.background.color, 'background.color'),
      color2: color(background.color2 ?? d.background.color2, 'background.color2'),
      angle: int(background.angle ?? d.background.angle, 0, 360, 'background.angle'),
      image: image(background.image ?? d.background.image, 'background.image'),
      blur: int(background.blur ?? d.background.blur, 0, 20, 'background.blur'),
    },
    buttons: {
      style: pick(buttons.style ?? d.buttons.style, ['solid', 'glass', 'outline'], 'buttons.style'),
      radius: int(buttons.radius ?? d.buttons.radius, 0, 3, 'buttons.radius'),
      shadow: pick(buttons.shadow ?? d.buttons.shadow, ['none', 'soft', 'strong', 'hard'], 'buttons.shadow'),
      color: color(buttons.color ?? d.buttons.color, 'buttons.color'),
      textColor: color(buttons.textColor ?? d.buttons.textColor, 'buttons.textColor'),
    },
    text: {
      font: pick(text.font ?? d.text.font, FONTS, 'text.font'),
      color: color(text.color ?? d.text.color, 'text.color'),
    },
  };
}

function validateSocials(input) {
  if (!Array.isArray(input) || input.length > 8) fail('socials');
  return input.map((item) => {
    const social = {
      platform: pick(item?.platform, PLATFORMS, 'socials.platform'),
      url: typeof item.url === 'string' && HTTPS.test(item.url) ? item.url : fail('socials.url'),
    };
    // Imagen personalizada opcional; sin ella el cliente muestra el logo oficial
    if (item.icon) social.icon = image(item.icon, 'socials.icon');
    return social;
  });
}

module.exports = { validateAppearance, validateSocials, FONTS, PLATFORMS, DEFAULTS };
