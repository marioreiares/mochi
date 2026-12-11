const db = require('../db/connection');

// Raíz ordenada: links sueltos + colecciones (con sus links dentro, ordenados)
async function loadItems(userId) {
  const [links] = await db.query(
    "SELECT *, 'link' AS type FROM links WHERE user_id = ? ORDER BY position ASC",
    [userId]
  );
  const [collections] = await db.query(
    "SELECT id, name, layout, position, created_at, 'collection' AS type FROM separators WHERE user_id = ? ORDER BY position ASC",
    [userId]
  );

  const byCollection = new Map(collections.map((c) => [c.id, { ...c, links: [] }]));
  const root = [];
  for (const link of links) {
    const parent = link.separator_id && byCollection.get(link.separator_id);
    (parent ? parent.links : root).push(link);
  }

  return [...root, ...byCollection.values()]
    .sort((a, b) => a.position - b.position)
    .map((item, position) => ({ ...item, position }));
}

// Siguiente posición libre: dentro de una colección o en la raíz (links sueltos + colecciones)
async function nextPosition(userId, separatorId = null) {
  if (separatorId) {
    const [[row]] = await db.query('SELECT MAX(position) AS maxPos FROM links WHERE user_id = ? AND separator_id = ?', [userId, separatorId]);
    return (row.maxPos ?? -1) + 1;
  }
  const [[l]] = await db.query('SELECT MAX(position) AS maxPos FROM links WHERE user_id = ? AND separator_id IS NULL', [userId]);
  const [[s]] = await db.query('SELECT MAX(position) AS maxPos FROM separators WHERE user_id = ?', [userId]);
  return Math.max(l.maxPos ?? -1, s.maxPos ?? -1) + 1;
}

// true si la colección existe y es del usuario
async function ownsCollection(userId, separatorId) {
  const [rows] = await db.query('SELECT id FROM separators WHERE id = ? AND user_id = ?', [separatorId, userId]);
  return rows.length > 0;
}

module.exports = { loadItems, nextPosition, ownsCollection };
