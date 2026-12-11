require('dotenv').config();
const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { loadItems } = require('../utils/items');

const RESERVED = ['health', 'auth', 'links', 'dashboard', 'login', 'register', 'account', 'help', 'settings', 'api', 'admin'];

// GET /links/u/:username -- Obtener todos los links de un usuario
router.get('/u/:username', async (req, res) => {
  const { username } = req.params;

  if (RESERVED.includes(username)) {
    return res.status(404).json({ 
      code: 'ROUTE-RESERVED',
      message: 'Esta ruta no está disponible' 
    });
  }

  try {
    const [users] = await db.query(
      'SELECT id, name, username, bio, avatar, socials, appearance FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        code: 'USER-NOT-FOUND',
        message: 'Usuario no encontrado' 
      });
    }

    const user = users[0];

    const items = await loadItems(user.id);

    res.json({ user, links: items });
  } catch (error) {
    res.status(500).json({ code: 'INTERNAL-SERVER-ERROR', message: error.message });
  }
})

module.exports = router;