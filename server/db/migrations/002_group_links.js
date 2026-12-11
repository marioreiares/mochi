// Una sola vez, tras 001: los links que siguen a un separador (hasta el siguiente)
// pasan a ser hijos de esa colección. Uso: node db/migrations/002_group_links.js
require('dotenv').config();
const db = require('../connection');

(async () => {
  const [users] = await db.query('SELECT id FROM users');
  for (const { id } of users) {
    const [links] = await db.query("SELECT id, position, 'link' AS type FROM links WHERE user_id = ? AND separator_id IS NULL", [id]);
    const [seps] = await db.query("SELECT id, position, 'separator' AS type FROM separators WHERE user_id = ?", [id]);
    const ordered = [...links, ...seps].sort((a, b) => a.position - b.position);
    let current = null;
    let rootPos = 0;
    const inside = {};
    for (const item of ordered) {
      if (item.type === 'separator') {
        current = item.id;
        await db.query('UPDATE separators SET position = ? WHERE id = ?', [rootPos++, item.id]);
      } else if (current === null) {
        await db.query('UPDATE links SET position = ? WHERE id = ?', [rootPos++, item.id]);
      } else {
        inside[current] = (inside[current] ?? -1) + 1;
        await db.query('UPDATE links SET separator_id = ?, position = ? WHERE id = ?', [current, inside[current], item.id]);
      }
    }
  }
  console.log('Listo');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
