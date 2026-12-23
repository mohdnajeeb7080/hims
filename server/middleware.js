const jwt = require('jsonwebtoken');
const { pool } = require('./db');

const SECRET = process.env.JWT_SECRET || 'hims-secret';

function makeToken(user) {
  const info = { id: user.id, role: user.role, hospital_id: user.hospital_id, name: user.name };
  return jwt.sign(info, SECRET, { expiresIn: '12h' });
}

function userInfo(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, hospital_id: user.hospital_id, specialty: user.specialty };
}

async function checkLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Please login again' });
  }

  try {
    if (req.user.role === 'patient') {
      const result = await pool.query(
        'select p.id, p.name from users u join patients p on p.id = u.patient_id where u.id = $1', [req.user.id]);
      if (result.rows.length > 0) {
        req.user.patient_id = result.rows[0].id;
        req.user.patient_name = result.rows[0].name;
      }
    }
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
}

function onlyRoles(...roles) {
  return function (req, res, next) {
    if (roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ error: 'You do not have access to this' });
    }
  };
}

module.exports = { makeToken, userInfo, checkLogin, onlyRoles };
