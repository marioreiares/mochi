// Foto automática de productos de Amazon. Amazon bloquea la lectura de sus páginas, pero sirve la imagen
// principal por código de producto (ASIN); si el ASIN no existe devuelve un GIF de 1×1, que se descarta.
const AMAZON_HOST = /(^|\.)amazon\.(com|es|de|fr|it|nl|se|pl|ca|in|ae|sa|sg|eg|co\.uk|co\.jp|com\.mx|com\.br|com\.au|com\.tr|com\.be)$/;
const SHORT_HOSTS = ["amzn.to", "a.co", "amzn.eu"];
const ASIN = /(?:\/dp\/|\/gp\/product\/|\/gp\/aw\/d\/|\/product\/)([A-Z0-9]{10})(?:[/?#]|$)/i;

const hostOf = (url) => {
  try {
    return new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`).hostname.toLowerCase();
  } catch {
    return "";
  }
};

export const isAmazonShortLink = (url) => SHORT_HOSTS.includes(hostOf(url));
export const isAmazonUrl = (url) => AMAZON_HOST.test(hostOf(url)) || isAmazonShortLink(url);
export const amazonAsin = (url) => url.match(ASIN)?.[1]?.toUpperCase() ?? null;

export const isAmazonImageUrl = (src) =>
  typeof src === "string" && src.length <= 255 && /^https:\/\/(m\.media-amazon\.com|images-[a-z]+\.ssl-images-amazon\.com)\//.test(src);

const loadsAsRealImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 1);
    img.onerror = () => resolve(false);
    img.src = src;
  });

// resolveShort(url) → { data: { url } } (enlaces cortos). fetchImage(url) → { data: { image } } (servidor, lee la página de Amazon;
// necesario para productos nuevos, que no están en /images/P/). Devuelve la URL de la foto o null.
export async function findAmazonImage(url, resolveShort, fetchImage) {
  const target = isAmazonShortLink(url) ? (await resolveShort(url)).data.url : url;
  const asin = amazonAsin(target);
  if (!asin) return null;
  const src = `https://m.media-amazon.com/images/P/${asin}.01.LZZZZZZZ.jpg`;
  if (await loadsAsRealImage(src)) return src;
  if (!fetchImage) return null;
  try {
    const image = (await fetchImage(target)).data.image;
    return isAmazonImageUrl(image) && (await loadsAsRealImage(image)) ? image : null;
  } catch {
    return null;
  }
}
