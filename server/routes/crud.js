const express = require('express');
const { pool } = require('../db');
const { checkLogin } = require('../middleware');
const { getAccess } = require('../permissions');

const tablesWithDoctor = ['opd', 'admissions', 'appointments', 'records', 'reports', 'prescriptions'];

function makeCrudRoutes(table, columns) {
  const router = express.Router();

  function needView(req, res, next) {
    if (getAccess(req.user.role, table)) next();
    else res.status(403).json({ error: 'You do not have access to this page' });
  }

  function needEdit(req, res, next) {
    if (getAccess(req.user.role, table) === 'edit') next();
    else res.status(403).json({ error: 'This page is view only for you' });
  }

  function myRowsFilter(user) {
    let text = 'hospital_id = $1';
    const values = [user.hospital_id];

    if (user.role === 'doctor' && tablesWithDoctor.includes(table)) {
      values.push(user.name);
      text += ' AND doctor = $' + values.length;
    }
    if (user.role === 'patient') {
      if (table === 'patients') {
        values.push(user.patient_id);
        text += ' AND id = $' + values.length;
      } else {
        values.push(user.patient_name);
        text += ' AND patient_name = $' + values.length;
      }
    }
    return { text: text, values: values };
  }

  function emptyToNull(value) {
    if (value === '' || value === undefined) return null;
    return value;
  }

  router.get('/', checkLogin, needView, async function (req, res) {
    try {
      const filter = myRowsFilter(req.user);
      const result = await pool.query(
        'SELECT * FROM ' + table + ' WHERE ' + filter.text + ' ORDER BY id DESC', filter.values);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.post('/', checkLogin, needView, needEdit, async function (req, res) {
    try {
      const data = req.body;

      if (req.user.role === 'doctor' && tablesWithDoctor.includes(table)) {
        data.doctor = req.user.name;
      }
      if (table === 'appointments' && !data.fee && data.doctor) {
        const f = await pool.query(
          "select fee from users where hospital_id = $1 and name = $2 and role = 'doctor'", [req.user.hospital_id, data.doctor]);
        data.fee = f.rows.length > 0 ? f.rows[0].fee : 0;
      }

      const values = [req.user.hospital_id];
      const marks = [];
      for (let i = 0; i < columns.length; i++) {
        values.push(emptyToNull(data[columns[i]]));
        marks.push('$' + (i + 2));
      }
      const sql = 'INSERT INTO ' + table + ' (hospital_id, ' + columns.join(', ') + ') VALUES ($1, ' + marks.join(', ') + ') RETURNING *';
      const result = await pool.query(sql, values);
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.put('/:id', checkLogin, needView, needEdit, async function (req, res) {
    try {
      const data = req.body;
      if (req.user.role === 'doctor' && tablesWithDoctor.includes(table)) {
        data.doctor = req.user.name;
      }

      const filter = myRowsFilter(req.user);
      const idPosition = filter.values.length + 1;
      const check = await pool.query(
        'SELECT id FROM ' + table + ' WHERE ' + filter.text + ' AND id = $' + idPosition,
        filter.values.concat([req.params.id]));
      if (check.rows.length === 0) {
        return res.status(404).json({ error: 'Record not found' });
      }

      const sets = [];
      const values = [];
      for (let i = 0; i < columns.length; i++) {
        sets.push(columns[i] + ' = $' + (i + 1));
        values.push(emptyToNull(data[columns[i]]));
      }
      values.push(req.params.id);
      const sql = 'UPDATE ' + table + ' SET ' + sets.join(', ') + ' WHERE id = $' + values.length + ' RETURNING *';
      const result = await pool.query(sql, values);
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Something went wrong' });
    }
  });

  router.delete('/:id', checkLogin, needView, needEdit, async function (req, res) {
    try {
      const filter = myRowsFilter(req.user);
      const idPosition = filter.values.length + 1;
      await pool.query(
        'DELETE FROM ' + table + ' WHERE ' + filter.text + ' AND id = $' + idPosition,
        filter.values.concat([req.params.id]));
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Something went wrong' });
    }
  });

  return router;
}

module.exports = makeCrudRoutes;
