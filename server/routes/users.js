const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { checkLogin, onlyRoles } = require('../middleware');

const router = express.Router();
router.use(checkLogin, onlyRoles('hospital_admin'));

router.get('/', async function (req, res) {
  try {
    const result = await pool.query(
      `select u.id, u.name, u.email, u.role, u.specialty, u.fee,
              (select name from patients p where p.id = u.patient_id) as patient_name
       from users u where u.hospital_id = $1 order by u.id`, [req.user.hospital_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

router.post('/', async function (req, res) {
  try {
    const { name, email, password, role, specialty, fee, patient_id } = req.body;

    if (!['doctor', 'manager', 'pharmacy', 'patient'].includes(role)) {
      return res.status(400).json({ error: 'Choose a role' });
    }
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (role === 'patient' && !patient_id) {
      return res.status(400).json({ error: 'Choose which patient this login belongs to' });
    }

    const mail = email.trim().toLowerCase();
    const used = await pool.query('select id from users where email = $1', [mail]);
    if (used.rows.length > 0) {
      return res.status(400).json({ error: 'This email is already used' });
    }

    let doctorDepartment = null;
    let doctorFee = 0;
    let patientRecord = null;
    if (role === 'doctor') { doctorDepartment = specialty || null; doctorFee = fee || 0; }
    if (role === 'patient') { patientRecord = patient_id; }

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'insert into users(name, email, password, role, hospital_id, specialty, fee, patient_id) values($1,$2,$3,$4,$5,$6,$7,$8)',
      [name.trim(), mail, hash, role, req.user.hospital_id, doctorDepartment, doctorFee, patientRecord]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

router.delete('/:id', async function (req, res) {
  try {
    await pool.query(
      "delete from users where id = $1 and hospital_id = $2 and role <> 'hospital_admin' and id <> $3",
      [req.params.id, req.user.hospital_id, req.user.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
