const express = require('express');
const db = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, requireRole('owner'));

router.get('/dashboard', async (req, res) => {
  try {
    const [stores] = await db.query('SELECT id, name, address FROM stores WHERE owner_id = ?', [
      req.user.id,
    ]);
    const store = stores[0];
    if (!store) return res.json({ store: null, average: null, raters: [] });

    const [[avg]] = await db.query('SELECT ROUND(AVG(rating), 1) AS average FROM ratings WHERE store_id = ?', [
      store.id,
    ]);
    const [raters] = await db.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at AS ratedAt
       FROM ratings r JOIN users u ON u.id = r.user_id
       WHERE r.store_id = ? ORDER BY r.updated_at DESC`,
      [store.id]
    );
    res.json({ store, average: avg.average, raters });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load dashboard' });
  }
});

module.exports = router;
