const express = require('express');
const db = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, requireRole('user'));

const SORT = { name: 's.name', address: 's.address', overall: 'overall', myRating: 'myRating' };

router.get('/', async (req, res) => {
  try {
    const { name = '', address = '', sortBy, order } = req.query;
    const col = SORT[sortBy] || SORT.name;
    const dir = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const [rows] = await db.query(
      `SELECT s.id, s.name, s.address,
              ROUND(AVG(r.rating), 1) AS overall,
              (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = ?) AS myRating
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.name LIKE ? AND s.address LIKE ?
       GROUP BY s.id ORDER BY ${col} ${dir}`,
      [req.user.id, `%${name}%`, `%${address}%`]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load stores' });
  }
});

// submit a new rating or change the old one
router.post('/:id/rating', async (req, res) => {
  try {
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }

    const [store] = await db.query('SELECT id FROM stores WHERE id = ?', [req.params.id]);
    if (!store.length) return res.status(404).json({ message: 'Store not found' });

    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
      [req.user.id, req.params.id, rating]
    );
    res.json({ message: 'Rating saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not save rating' });
  }
});

module.exports = router;
