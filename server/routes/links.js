require('dotenv').config();
const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const authMiddleware = require('../middleware/auth');
const { loadItems, nextPosition, ownsCollection } = require('../utils/items');
const { extractAmazonImage } = require('../utils/amazonImage');
const MAX_URL_LENGTH = 8192;

// GET /links -- Obtener links sueltos y colecciones (con sus links) del usuario autenticado
router.get('/', authMiddleware, async (req, res) => {
  try {
    res.json(await loadItems(req.user.id));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

// GET /links/stats?days=7|30 -- Clics del periodo, comparación con el anterior, serie diaria y ranking de enlaces
router.get('/stats', authMiddleware, async (req, res) => {
  const days = req.query.days === '30' ? 30 : 7;
  try {
    const [rows] = await db.query(
      `SELECT l.id, l.title, l.url, l.image, DATE_FORMAT(lc.day, '%Y-%m-%d') AS day, lc.clicks
       FROM link_clicks lc JOIN links l ON l.id = lc.link_id
       WHERE l.user_id = ? AND lc.day > UTC_DATE() - INTERVAL ? DAY`,
      [req.user.id, days * 2]
    );

    const dayKey = (offset) => new Date(Date.now() - offset * 864e5).toISOString().slice(0, 10);
    const current = new Map(Array.from({ length: days }, (_, i) => [dayKey(days - 1 - i), 0]));
    const perLink = new Map();
    let previousTotal = 0;
    for (const row of rows) {
      if (current.has(row.day)) {
        current.set(row.day, current.get(row.day) + row.clicks);
        const entry = perLink.get(row.id) || { id: row.id, title: row.title, url: row.url, image: row.image, clicks: 0 };
        entry.clicks += row.clicks;
        perLink.set(row.id, entry);
      } else {
        previousTotal += row.clicks;
      }
    }

    const daily = [...current].map(([date, clicks]) => ({ date, clicks }));
    res.json({
      days,
      total: daily.reduce((sum, d) => sum + d.clicks, 0),
      previousTotal,
      daily,
      top: [...perLink.values()].sort((a, b) => b.clicks - a.clicks).slice(0, 10),
    });
  } catch (error) {
    // Tabla aún sin crear: se muestra vacío en lugar de romper la pantalla
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json({ days, total: 0, previousTotal: 0, daily: [], top: [], missingTable: true });
    res.status(500).json({ message: error.message });
  }
})

// GET /links/resolve?url= -- Sigue enlaces cortos de Amazon (amzn.to, a.co…) hasta la URL final de amazon.*
// Anti-SSRF: solo se hace petición a los dominios cortos de la lista; cada salto se valida antes de seguirlo.
const AMAZON_HOST = /(^|\.)amazon\.(com|es|de|fr|it|nl|se|pl|ca|in|ae|sa|sg|eg|co\.uk|co\.jp|com\.mx|com\.br|com\.au|com\.tr|com\.be)$/;
const AMAZON_SHORT_HOSTS = ['amzn.to', 'a.co', 'amzn.eu'];

router.get('/resolve', authMiddleware, async (req, res) => {
  let current;
  try {
    current = new URL(String(req.query.url || ''));
  } catch {
    return res.status(400).json({ message: 'La URL no es válida.' });
  }

  try {
    for (let hop = 0; hop < 5; hop++) {
      const host = current.hostname.toLowerCase();
      if (!['http:', 'https:'].includes(current.protocol)) break;
      if (AMAZON_HOST.test(host)) return res.json({ url: current.toString() });
      if (!AMAZON_SHORT_HOSTS.includes(host)) break;

      const response = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
      response.body?.cancel();
      const location = response.headers.get('location');
      if (!location) break;
      current = new URL(location, current);
    }
    res.status(400).json({ message: 'Solo se admiten enlaces de Amazon.' });
  } catch (error) {
    res.status(502).json({ message: 'No se pudo resolver el enlace.' });
  }
})

// GET /links/amazon-image?url= -- Foto del producto leyendo la página de Amazon (puede fallar por captcha).
// Anti-SSRF: solo amazon.* (la ruta se reconstruye con el ASIN, sin seguir redirecciones), timeout y tope de 4 MB.
const AMAZON_ASIN = /(?:\/dp\/|\/gp\/product\/|\/gp\/aw\/d\/|\/product\/)([A-Z0-9]{10})(?:[/?#]|$)/i;
const MAX_PAGE_BYTES = 4 * 1024 * 1024;
const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
};

router.get('/amazon-image', authMiddleware, async (req, res) => {
  let target;
  try {
    target = new URL(String(req.query.url || ''));
  } catch {
    return res.status(400).json({ message: 'La URL no es válida.' });
  }
  const asin = target.pathname.match(AMAZON_ASIN)?.[1]?.toUpperCase();
  if (target.protocol !== 'https:' || !AMAZON_HOST.test(target.hostname.toLowerCase()) || !asin) {
    return res.status(400).json({ message: 'Solo se admiten productos de Amazon.' });
  }

  try {
    const response = await fetch(`https://${target.hostname.toLowerCase()}/dp/${asin}`, {
      headers: BROWSER_HEADERS, redirect: 'manual', signal: AbortSignal.timeout(8000),
    });
    if (response.status !== 200) {
      response.body?.cancel();
      return res.status(404).json({ message: 'No se encontró la imagen.' });
    }
    let html = '';
    let bytes = 0;
    const decoder = new TextDecoder();
    for await (const chunk of response.body) {
      bytes += chunk.length;
      html += decoder.decode(chunk, { stream: true });
      if (bytes > MAX_PAGE_BYTES) break;
    }
    const image = extractAmazonImage(html);
    if (!image) return res.status(404).json({ message: 'No se encontró la imagen.' });
    res.json({ image });
  } catch {
    res.status(502).json({ message: 'No se pudo leer la página de Amazon.' });
  }
})

// Valida image (https ≤255 o vacío) y separator_id (entero o null); devuelve el error o null
const validateExtras = ({ image, separator_id }) => {
  if (image && (typeof image !== 'string' || image.length > 255 || !/^https:\/\//.test(image))) {
    return 'La imagen debe ser una URL https de hasta 255 caracteres.';
  }
  if (separator_id != null && !Number.isInteger(separator_id)) {
    return 'La colección indicada no es válida.';
  }
  return null;
};

// POST /links -- Crear link nuevo (suelto o dentro de una colección)
router.post('/', authMiddleware, async (req, res) => {
  const { title, url, image = null, separator_id = null } = req.body;

  if (typeof url !== 'string' || url.length > MAX_URL_LENGTH) {
    return res.status(400).json({ message: 'La URL no puede superar los 8192 caracteres.' });
  }
  const extrasError = validateExtras(req.body);
  if (extrasError) return res.status(400).json({ message: extrasError });

  try {
    if (separator_id && !(await ownsCollection(req.user.id, separator_id))) {
      return res.status(404).json({ message: 'Colección no encontrada' });
    }

    // Verificar si el link ya existe
    const [existing] = await db.query(
      'SELECT id FROM links WHERE url = ? AND user_id = ?',
      [url, req.user.id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Ya tienes un link con esa URL' });
    }

    const position = await nextPosition(req.user.id, separator_id);
    const [result] = await db.query(
      'INSERT INTO links (user_id, title, url, image, separator_id, position) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, title, url, image || null, separator_id, position]
    )

    res.status(201).json({ id: result.insertId, type: 'link', title, url, image: image || null, separator_id, clicks: 0, position });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

// PUT /links/reorder -- Guardar el orden de la raíz y de las colecciones tras arrastrar
// items: [{ id, type: 'link'|'collection', position, separator_id? }]
router.put('/reorder', authMiddleware, async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length > 1000) {
    return res.status(400).json({ message: 'La lista de elementos es obligatoria.' });
  }

  const collectionIds = [...new Set(items.map((item) => item.separator_id).filter((id) => id != null))];
  if (!collectionIds.every(Number.isInteger) || !items.every((item) => Number.isInteger(item.position))) {
    return res.status(400).json({ message: 'La lista de elementos no es válida.' });
  }

  const transaction = await db.getConnection();

  try {
    if (collectionIds.length > 0) {
      const [owned] = await transaction.query(
        'SELECT id FROM separators WHERE id IN (?) AND user_id = ?',
        [collectionIds, req.user.id]
      );
      if (owned.length !== collectionIds.length) {
        return res.status(404).json({ message: 'Colección no encontrada' });
      }
    }

    await transaction.beginTransaction();

    for (const item of items) {
      if (item.type === 'collection') {
        await transaction.query(
          'UPDATE separators SET position = ? WHERE id = ? AND user_id = ?',
          [item.position, item.id, req.user.id]
        );
      } else {
        await transaction.query(
          'UPDATE links SET position = ?, separator_id = ? WHERE id = ? AND user_id = ?',
          [item.position, item.separator_id ?? null, item.id, req.user.id]
        );
      }
    }

    await transaction.commit();
    res.status(200).json({ message: 'Orden actualizado' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: error.message });
  } finally {
    transaction.release();
  }
})

// PUT /links/:id -- Actualizar link (separator_id: null lo saca de su colección)
router.put('/:id', authMiddleware, async (req, res) => {
  const { title, url, image = null } = req.body;
  const { id } = req.params;

  if (typeof url !== 'string' || url.length > MAX_URL_LENGTH) {
    return res.status(400).json({ message: 'La URL no puede superar los 8192 caracteres.' });
  }
  const extrasError = validateExtras(req.body);
  if (extrasError) return res.status(400).json({ message: extrasError });

  try {
    const sets = ['title = ?', 'url = ?', 'image = ?'];
    const values = [title, url, image || null];
    const response = { id: Number(id), title, url, image: image || null };

    if (req.body.separator_id !== undefined) {
      const target = req.body.separator_id;
      if (target && !(await ownsCollection(req.user.id, target))) {
        return res.status(404).json({ message: 'Colección no encontrada' });
      }
      response.separator_id = target;
      response.position = await nextPosition(req.user.id, target);
      sets.push('separator_id = ?', 'position = ?');
      values.push(target, response.position);
    }

    const [result] = await db.query(
      `UPDATE links SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
      [...values, id, req.user.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Link no encontrado' })
    }

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

// DELETE /links/:id -- Eliminar link
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query(
      'DELETE FROM links WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Link no encontrado' })
    }

    res.status(200).json({ message: 'Link eliminado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

// POST /links/:id/click -- Incrementar el click de un link
router.post('/:id/click', async (req, res) => {
  const { id } = req.params;

  try {
    await db.query(
      'UPDATE links SET clicks = clicks + 1 WHERE id = ?',
      [id]
    )
    // Histórico diario para Estadísticas; si falla (p. ej. tabla sin crear) el contador total ya cuenta
    await db.query(
      'INSERT INTO link_clicks (link_id, day, clicks) VALUES (?, UTC_DATE(), 1) ON DUPLICATE KEY UPDATE clicks = clicks + 1',
      [id]
    ).catch(() => {});
    res.status(200).json({ message: 'Click incrementado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

module.exports = router;
