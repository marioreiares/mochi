const test = require('node:test');
const assert = require('node:assert');
const { extractAmazonImage } = require('./amazonImage');

test('extrae hiRes y reduce el tamaño', () => {
  const html = '..."hiRes":"https://m.media-amazon.com/images/I/61Xi+szqmbL._AC_SL1500_.jpg","x":1';
  assert.strictEqual(extractAmazonImage(html), 'https://m.media-amazon.com/images/I/61Xi+szqmbL._AC_SL500_.jpg');
});

test('cae a og:image y rechaza dominios ajenos o http', () => {
  assert.strictEqual(
    extractAmazonImage('<meta property="og:image" content="https://m.media-amazon.com/images/I/71abc.jpg">'),
    'https://m.media-amazon.com/images/I/71abc.jpg');
  assert.strictEqual(extractAmazonImage('"hiRes":"https://evil.com/images/I/a.jpg"'), null);
  assert.strictEqual(extractAmazonImage('"hiRes":"http://m.media-amazon.com/images/I/a.jpg"'), null);
  assert.strictEqual(extractAmazonImage('captcha'), null);
});
