const test = require('node:test');
const assert = require('node:assert');
const { validateAppearance, validateSocials } = require('./appearance');

test('un objeto vacío recibe los valores por defecto', () => {
  const result = validateAppearance({});
  assert.strictEqual(result.buttons.color, '#43e660');
  assert.strictEqual(result.text.font, 'Inter');
});

test('rechaza colores, fuentes y enums fuera de la allowlist', () => {
  assert.throws(() => validateAppearance({ buttons: { color: 'red' } }));
  assert.throws(() => validateAppearance({ buttons: { color: '#12345' } }));
  assert.throws(() => validateAppearance({ text: { font: 'Comic Sans; }</style>' } }));
  assert.throws(() => validateAppearance({ buttons: { radius: 9 } }));
  assert.throws(() => validateAppearance({ background: { image: 'javascript:alert(1)' } }));
  assert.throws(() => validateAppearance(null));
});

test('socials: solo https y plataformas conocidas, máximo 8', () => {
  assert.deepStrictEqual(validateSocials([{ platform: 'github', url: 'https://github.com/x' }]).length, 1);
  assert.throws(() => validateSocials([{ platform: 'github', url: 'javascript:alert(1)' }]));
  assert.throws(() => validateSocials([{ platform: 'otra', url: 'https://a.com' }]));
  assert.throws(() => validateSocials(Array(9).fill({ platform: 'web', url: 'https://a.com' })));
});

test('socials: icono personalizado opcional, solo https', () => {
  assert.strictEqual(validateSocials([{ platform: 'web', url: 'https://a.com', icon: 'https://img.com/i.png' }])[0].icon, 'https://img.com/i.png');
  assert.strictEqual('icon' in validateSocials([{ platform: 'web', url: 'https://a.com' }])[0], false);
  assert.throws(() => validateSocials([{ platform: 'web', url: 'https://a.com', icon: 'javascript:alert(1)' }]));
});

test('header.bannerImage: vacío o https', () => {
  assert.strictEqual(validateAppearance({ header: { bannerImage: 'https://img.com/b.jpg' } }).header.bannerImage, 'https://img.com/b.jpg');
  assert.strictEqual(validateAppearance({}).header.bannerImage, '');
  assert.throws(() => validateAppearance({ header: { bannerImage: 'http://x.com/b.jpg' } }));
});

test('header.shape: acepta las formas conocidas y rechaza otras', () => {
  assert.equal(validateAppearance({ header: { shape: 'star' } }).header.shape, 'star');
  assert.equal(validateAppearance({}).header.shape, 'hexagon');
  assert.throws(() => validateAppearance({ header: { shape: 'url(x)' } }));
});
