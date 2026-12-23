const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { makeToken, userInfo } = require('../middleware');

const router = express.Router();

router.post('/register', async function (req, res) {
  try {
    const { name, email, password, hospital } = req.body;
    if (!name || !email || !password || !hospital) {
      return res.status(400).json({ error: 'Please fill all the fields' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const mail = email.trim().toLowerCase();

    const used = await pool.query('select id from users where email = $1', [mail]);
    if (used.rows.length > 0) {
      return res.status(400).json({ error: 'This email is already registered' });
    }

    const h = await pool.query('insert into hospitals(name) values($1) returning id', [hospital.trim()]);
    const hash = await bcrypt.hash(password, 10);
    const u = await pool.query(
      "insert into users(name, email, password, role, hospital_id) values($1, $2, $3, 'hospital_admin', $4) returning *",
      [name.trim(), mail, hash, h.rows[0].id]);

    res.json({ token: makeToken(u.rows[0]), user: userInfo(u.rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

router.post('/login', async function (req, res) {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    const result = await pool.query('select * from users where email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Wrong email or password' });
    }
    if (req.body.role && req.body.role !== user.role) {
      return res.status(400).json({ error: 'This login does not belong to the role you selected. Please choose the correct role.' });
    }
    res.json({ token: makeToken(user), user: userInfo(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
