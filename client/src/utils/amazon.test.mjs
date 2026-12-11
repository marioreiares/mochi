import assert from "node:assert";
import test from "node:test";
import { amazonAsin, isAmazonShortLink, isAmazonUrl } from "./amazon.js";

test("extrae el ASIN de las URLs habituales", () => {
  assert.strictEqual(amazonAsin("https://www.amazon.es/Producto-nombre/dp/b08n5wrwnw/ref=sr_1_1?tag=x"), "B08N5WRWNW");
  assert.strictEqual(amazonAsin("https://www.amazon.com/gp/product/B07FZ8S74R"), "B07FZ8S74R");
  assert.strictEqual(amazonAsin("https://www.amazon.es/dp/B07XJ8C8F5"), "B07XJ8C8F5");
  assert.strictEqual(amazonAsin("https://www.amazon.es/s?k=camara"), null);
});

test("reconoce dominios de Amazon y enlaces cortos, y no otros", () => {
  assert.ok(isAmazonUrl("amazon.co.uk/dp/B08N5WRWNW"));
  assert.ok(isAmazonUrl("https://amzn.to/3abc"));
  assert.ok(isAmazonShortLink("https://a.co/d/xyz"));
  assert.ok(!isAmazonUrl("https://notamazon.com/dp/B08N5WRWNW"));
  assert.ok(!isAmazonUrl("https://amazon.evil.com/dp/B08N5WRWNW"));
});

test("dominios con varios sufijos y falsos parecidos", () => {
  assert.ok(isAmazonUrl("https://www.amazon.co.uk/dp/B08N5WRWNW"));
  assert.ok(isAmazonUrl("https://www.amazon.com.mx/dp/B08N5WRWNW"));
  assert.ok(!isAmazonUrl("https://amazon.a.bc/dp/B08N5WRWNW"));
  assert.ok(!isAmazonUrl("https://amazon.co.uk.evil.com/dp/B08N5WRWNW"));
});

test("solo acepta imágenes https de dominios de imágenes de Amazon", async () => {
  const { isAmazonImageUrl } = await import("./amazon.js");
  assert.ok(isAmazonImageUrl("https://m.media-amazon.com/images/I/61Xi+szqmbL._AC_SL500_.jpg"));
  assert.ok(!isAmazonImageUrl("http://m.media-amazon.com/images/I/a.jpg"));
  assert.ok(!isAmazonImageUrl("https://m.media-amazon.com.evil.com/images/I/a.jpg"));
  assert.ok(!isAmazonImageUrl(null));
});
