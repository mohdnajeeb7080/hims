const express = require('express');
const { pool } = require('../db');
const { checkLogin, onlyRoles } = require('../middleware');

const router = express.Router();

router.patch('/:id/status', checkLogin, onlyRoles('pharmacy', 'hospital_admin'), async function (req, res) {
  try {
    const newStatus = req.body.status;
    if (newStatus !== 'Dispensed' && newStatus !== 'Rejected') {
      return res.status(400).json({ error: 'Wrong status' });
    }

    const found = await pool.query('select * from prescriptions where id = $1 and hospital_id = $2', [req.params.id, req.user.hospital_id]);
    if (found.rows.length === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }
    const prescription = found.rows[0];

    if (newStatus === 'Dispensed') {
      if (prescription.status !== 'Authorized') {
        return res.status(400).json({ error: 'The doctor has not authorized this prescription yet' });
      }
      const med = await pool.query(
        'select id, stock from medicines where hospital_id = $1 and lower(name) = lower($2) limit 1',
        [req.user.hospital_id, prescription.medicine]);
      if (med.rows.length === 0) {
        return res.status(400).json({ error: 'This medicine is not in the store list' });
      }
      if (med.rows[0].stock < prescription.quantity) {
        return res.status(400).json({ error: 'Not enough stock (only ' + med.rows[0].stock + ' left)' });
      }
      await pool.query('update medicines set stock = stock - $1 where id = $2', [prescription.quantity, med.rows[0].id]);
    }

    const updated = await pool.query('update prescriptions set status = $1 where id = $2 returning *', [newStatus, prescription.id]);
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
