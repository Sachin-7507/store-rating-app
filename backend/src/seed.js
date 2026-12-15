// Creates a default admin so you can log in the first time.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

(async () => {
  const email = 'admin@storerating.com';
  const [rows] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length) {
    console.log('Admin already exists');
  } else {
    const hash = await bcrypt.hash('Admin@123', 10);
    await db.query(
      'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, "admin")',
      ['System Administrator Account', email, hash, 'Head Office, Pune, Maharashtra']
    );
    console.log('Admin created -> admin@storerating.com / Admin@123');
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
