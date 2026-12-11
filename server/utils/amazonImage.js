// Extrae la foto principal de una página de producto de Amazon (hiRes, data-old-hires u og:image).
const IMAGE_URL = /^https:\/\/(m\.media-amazon\.com|images-[a-z]+\.ssl-images-amazon\.com)\/images\/I\/[\w%+.,-]+\.jpg$/;
const CANDIDATES = [/"hiRes":"([^"]+)"/, /data-old-hires="([^"]+)"/, /<meta property="og:image" content="([^"]+)"/];

function extractAmazonImage(html) {
  for (const pattern of CANDIDATES) {
    const src = html.match(pattern)?.[1]?.replace(/\._[\w,]+_\.jpg$/, '._AC_SL500_.jpg'); // 500 px bastan y pesan ~20 KB
    if (src && src.length <= 255 && IMAGE_URL.test(src)) return src;
  }
  return null;
}

module.exports = { extractAmazonImage };
