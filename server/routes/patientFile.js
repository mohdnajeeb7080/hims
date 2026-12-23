const express = require('express');
const { pool } = require('../db');
const { checkLogin, onlyRoles } = require('../middleware');

const router = express.Router();

router.get('/', checkLogin, onlyRoles('hospital_admin', 'doctor', 'patient'), async function (req, res) {
  try {
    const hospitalId = req.user.hospital_id;

    let name = req.query.name;
    if (req.user.role === 'patient') name = req.user.patient_name;
    if (!name) return res.json({ patient: null });

    const p = await pool.query('select * from patients where hospital_id = $1 and name = $2 order by id limit 1', [hospitalId, name]);
    if (p.rows.length === 0) return res.json({ patient: null });

    async function readTable(table, orderBy) {
      const r = await pool.query(
        'select * from ' + table + ' where hospital_id = $1 and patient_name = $2 order by ' + orderBy + ' desc', [hospitalId, name]);
      return r.rows;
    }

    res.json({
      patient: p.rows[0],
      records: await readTable('records', 'visit_date'),
      reports: await readTable('reports', 'report_date'),
      prescriptions: await readTable('prescriptions', 'presc_date'),
      lab_tests: await readTable('lab_tests', 'test_date'),
      appointments: await readTable('appointments', 'appt_date'),
      bills: await readTable('bills', 'bill_date'),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
