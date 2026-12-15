const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateUserInput, validateStoreInput } = require('../validators');

const router = express.Router();
router.use(authenticate, requireRole('admin'));

const USER_SORT = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role' };
const STORE_SORT = { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' };

function sortClause(map, sortBy, order, fallback) {
  const col = map[sortBy] || map[fallback];
  const dir = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `${col} ${dir}`;
}

const like = (v) => `%${v}%`;

router.get('/stats', async (req, res) => {
  try {
    const [[users]] = await db.query('SELECT COUNT(*) AS total FROM users');
    const [[stores]] = await db.query('SELECT COUNT(*) AS total FROM stores');
    const [[ratings]] = await db.query('SELECT COUNT(*) AS total FROM ratings');
    res.json({ users: users.total, stores: stores.total, ratings: ratings.total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load stats' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { name = '', email = '', address = '', role = '', sortBy, order } = req.query;
    const where = ['u.name LIKE ?', 'u.email LIKE ?', 'u.address LIKE ?'];
    const params = [like(name), like(email), like(address)];
    if (['admin', 'user', 'owner'].includes(role)) {
      where.push('u.role = ?');
      params.push(role);
    }

    const [rows] = await db.query(
      `SELECT u.id, u.name, u.email, u.address, u.role FROM users u
       WHERE ${where.join(' AND ')} ORDER BY ${sortClause(USER_SORT, sortBy, order, 'name')}`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load users' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [
      req.params.id,
    ]);
    const user = rows[0];
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.role === 'owner') {
      const [[r]] = await db.query(
        `SELECT ROUND(AVG(r.rating), 1) AS rating FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id = ?`,
        [user.id]
      );
      user.rating = r.rating;
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load user' });
  }
});

router.post('/users', async (req, res) => {
  try {
    const errors = validateUserInput(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Invalid data', errors });

    const { name, email, address, password, role } = req.body;
    if (!['admin', 'user', 'owner'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim()]);
    if (existing.length) return res.status(409).json({ message: 'Email is already registered' });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), hash, address.trim(), role]
    );
    res.status(201).json({ id: result.insertId, message: 'User created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create user' });
  }
});

router.get('/stores', async (req, res) => {
  try {
    const { name = '', email = '', address = '', sortBy, order } = req.query;
    const [rows] = await db.query(
      `SELECT s.id, s.name, s.email, s.address, ROUND(AVG(r.rating), 1) AS rating
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.name LIKE ? AND s.email LIKE ? AND s.address LIKE ?
       GROUP BY s.id ORDER BY ${sortClause(STORE_SORT, sortBy, order, 'name')}`,
      [like(name), like(email), like(address)]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load stores' });
  }
});

// owners that can still be assigned to a store (used by the "add store" form)
router.get('/owners', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.email FROM users u
       WHERE u.role = 'owner' AND NOT EXISTS (SELECT 1 FROM stores s WHERE s.owner_id = u.id)
       ORDER BY u.name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load owners' });
  }
});

router.post('/stores', async (req, res) => {
  try {
    const errors = validateStoreInput(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Invalid data', errors });

    const { name, email, address, ownerId } = req.body;

    if (ownerId) {
      const [owner] = await db.query('SELECT id FROM users WHERE id = ? AND role = "owner"', [ownerId]);
      if (!owner.length) return res.status(400).json({ message: 'Selected owner does not exist' });
    }

    const [existing] = await db.query('SELECT id FROM stores WHERE email = ?', [email.trim()]);
    if (existing.length) return res.status(409).json({ message: 'A store with this email already exists' });

    const [result] = await db.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim(), address.trim(), ownerId || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Store created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create store' });
  }
});

module.exports = router;
