const express = require('express');
const { pool } = require('../db');
const { checkLogin } = require('../middleware');

const router = express.Router();

async function getNumber(sql, values) {
  const result = await pool.query(sql, values);
  return Number(result.rows[0].total);
}

function lastSixMonths() {
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    months.push({ label: names[d.getMonth()], key: d.getFullYear() + '-' + month, value: 0 });
  }
  return months;
}

function addToMonths(months, rows, dateField, amountField) {
  for (const row of rows) {
    const key = String(row[dateField]).slice(0, 7);
    for (const month of months) {
      if (month.key === key) {
        month.value += amountField ? Number(row[amountField]) : 1;
      }
    }
  }
  return months;
}

async function getDoctorMoney(hospitalId, doctorName) {
  const appts = await pool.query(
    'select count(*) as total from appointments where hospital_id = $1 and doctor = $2', [hospitalId, doctorName]);
  const done = await pool.query(
    "select count(*) as total, coalesce(sum(fee), 0) as money from appointments where hospital_id = $1 and doctor = $2 and status = 'Completed'",
    [hospitalId, doctorName]);
  const opd = await pool.query(
    'select count(*) as total, coalesce(sum(fee), 0) as money from opd where hospital_id = $1 and doctor = $2', [hospitalId, doctorName]);
  return {
    appointments: Number(appts.rows[0].total),
    completed: Number(done.rows[0].total),
    opd_visits: Number(opd.rows[0].total),
    earned: Number(done.rows[0].money) + Number(opd.rows[0].money),
  };
}

async function superAdminDashboard() {
  const result = await pool.query('select id, name, created_at from hospitals order by id');
  const hospitals = result.rows;
  for (const h of hospitals) {
    h.patients = await getNumber('select count(*) as total from patients where hospital_id = $1', [h.id]);
    h.revenue = await getNumber("select coalesce(sum(amount), 0) as total from bills where hospital_id = $1 and status = 'Paid'", [h.id]);
  }
  return { hospitals: hospitals };
}

async function adminDashboard(h) {
  const status = { Outpatient: 0, Admitted: 0, Cured: 0 };
  const grouped = await pool.query('select status, count(*) as total from patients where hospital_id = $1 group by status', [h]);
  for (const row of grouped.rows) status[row.status] = row.total;

  const paidBills = await pool.query("select bill_date, amount from bills where hospital_id = $1 and status = 'Paid'", [h]);
  const allPatients = await pool.query('select reg_date from patients where hospital_id = $1', [h]);
  const curedPatients = await pool.query("select reg_date from patients where hospital_id = $1 and status = 'Cured'", [h]);

  const recent = await pool.query('select id, name, age, status, reg_date from patients where hospital_id = $1 order by id desc limit 6', [h]);

  return {
    cards: {
      patients: await getNumber('select count(*) as total from patients where hospital_id = $1', [h]),
      cured: status.Cured,
      admitted: status.Admitted,
      appointments: await getNumber("select count(*) as total from appointments where hospital_id = $1 and appt_date >= current_date and status = 'Booked'", [h]),
      revenue: await getNumber("select coalesce(sum(amount), 0) as total from bills where hospital_id = $1 and status = 'Paid'", [h]),
      pending: await getNumber("select coalesce(sum(amount), 0) as total from bills where hospital_id = $1 and status = 'Pending'", [h]),
      lowStock: await getNumber('select count(*) as total from medicines where hospital_id = $1 and stock < 20', [h]),
    },
    revenueByMonth: addToMonths(lastSixMonths(), paidBills.rows, 'bill_date', 'amount'),
    patientsByMonth: addToMonths(lastSixMonths(), allPatients.rows, 'reg_date'),
    curedByMonth: addToMonths(lastSixMonths(), curedPatients.rows, 'reg_date'),
    status: status,
    recent: recent.rows,
  };
}

async function managerDashboard(h) {
  const doctorList = await pool.query("select name, coalesce(specialty, '') as specialty, coalesce(fee, 0) as fee from users where hospital_id = $1 and role = 'doctor'", [h]);
  const doctors = doctorList.rows;
  let totalEarned = 0;
  for (const d of doctors) {
    const money = await getDoctorMoney(h, d.name);
    d.appointments = money.appointments;
    d.completed = money.completed;
    d.opd_visits = money.opd_visits;
    d.earned = money.earned;
    totalEarned += money.earned;
  }
  doctors.sort(function (a, b) { return b.earned - a.earned; });

  const paidBills = await pool.query("select bill_date, amount from bills where hospital_id = $1 and status = 'Paid'", [h]);
  const upcoming = await pool.query(
    "select patient_name, doctor, appt_date, appt_time, fee from appointments where hospital_id = $1 and appt_date >= current_date and status = 'Booked' order by appt_date, appt_time limit 8", [h]);

  return {
    cards: {
      revenue: await getNumber("select coalesce(sum(amount), 0) as total from bills where hospital_id = $1 and status = 'Paid'", [h]),
      pending: await getNumber("select coalesce(sum(amount), 0) as total from bills where hospital_id = $1 and status = 'Pending'", [h]),
      today: await getNumber('select count(*) as total from appointments where hospital_id = $1 and appt_date = current_date', [h]),
      doctors: doctors.length,
      paidToDoctors: totalEarned,
    },
    doctors: doctors,
    revenueByMonth: addToMonths(lastSixMonths(), paidBills.rows, 'bill_date', 'amount'),
    upcoming: upcoming.rows,
  };
}

async function doctorDashboard(h, name) {
  const both = [h, name];
  const money = await getDoctorMoney(h, name);

  const upcoming = await pool.query(
    "select patient_name, appt_date, appt_time, status from appointments where hospital_id = $1 and doctor = $2 and appt_date >= current_date and status = 'Booked' order by appt_date, appt_time limit 6", both);
  const reports = await pool.query(
    'select patient_name, report_type, report_date, status from reports where hospital_id = $1 and doctor = $2 order by report_date desc, id desc limit 6', both);
  const toAuthorize = await pool.query(
    "select patient_name, medicine, quantity, presc_date from prescriptions where hospital_id = $1 and doctor = $2 and status = 'Awaiting Authorization' order by id desc limit 6", both);

  return {
    cards: {
      patients: await getNumber('select count(distinct patient_name) as total from appointments where hospital_id = $1 and doctor = $2', both),
      today: await getNumber('select count(*) as total from appointments where hospital_id = $1 and doctor = $2 and appt_date = current_date', both),
      reports: await getNumber('select count(*) as total from reports where hospital_id = $1 and doctor = $2', both),
      prescriptions: await getNumber('select count(*) as total from prescriptions where hospital_id = $1 and doctor = $2', both),
      toAuthorize: await getNumber("select count(*) as total from prescriptions where hospital_id = $1 and doctor = $2 and status = 'Awaiting Authorization'", both),
      earned: money.earned,
    },
    upcoming: upcoming.rows,
    reports: reports.rows,
    toAuthorize: toAuthorize.rows,
  };
}

async function pharmacyDashboard(h) {
  const low = await pool.query('select name, category, stock from medicines where hospital_id = $1 and stock < 20 order by stock limit 8', [h]);

  const needed = await pool.query(
    "select medicine, sum(quantity) as needed from prescriptions where hospital_id = $1 and status in ('Awaiting Authorization', 'Authorized') group by medicine order by needed desc limit 8", [h]);
  const required = needed.rows;
  for (const row of required) {
    const s = await pool.query('select stock from medicines where hospital_id = $1 and lower(name) = lower($2) limit 1', [h, row.medicine]);
    row.needed = Number(row.needed);
    row.stock = s.rows.length > 0 ? s.rows[0].stock : 0;
  }

  const queue = await pool.query(
    "select patient_name, doctor, medicine, quantity, status from prescriptions where hospital_id = $1 and status in ('Authorized', 'Awaiting Authorization') order by id desc limit 8", [h]);

  return {
    cards: {
      medicines: await getNumber('select count(*) as total from medicines where hospital_id = $1', [h]),
      lowStock: await getNumber('select count(*) as total from medicines where hospital_id = $1 and stock < 20', [h]),
      ready: await getNumber("select count(*) as total from prescriptions where hospital_id = $1 and status = 'Authorized'", [h]),
      waiting: await getNumber("select count(*) as total from prescriptions where hospital_id = $1 and status = 'Awaiting Authorization'", [h]),
      expiring: await getNumber("select count(*) as total from medicines where hospital_id = $1 and expiry is not null and expiry < current_date + interval '90 days'", [h]),
    },
    low: low.rows,
    required: required,
    queue: queue.rows,
  };
}

async function patientDashboard(user) {
  const both = [user.hospital_id, user.patient_name];
  const next = await pool.query(
    "select appt_date from appointments where hospital_id = $1 and patient_name = $2 and appt_date >= current_date and status = 'Booked' order by appt_date limit 1", both);
  const upcoming = await pool.query(
    'select doctor, appt_date, appt_time, status from appointments where hospital_id = $1 and patient_name = $2 and appt_date >= current_date order by appt_date limit 5', both);
  const reports = await pool.query(
    'select report_type, doctor, report_date, status from reports where hospital_id = $1 and patient_name = $2 order by report_date desc limit 5', both);
  const prescriptions = await pool.query(
    'select medicine, dosage, doctor, status from prescriptions where hospital_id = $1 and patient_name = $2 order by id desc limit 5', both);

  return {
    name: user.patient_name,
    cards: {
      nextVisit: next.rows.length > 0 ? next.rows[0].appt_date : null,
      reports: await getNumber('select count(*) as total from reports where hospital_id = $1 and patient_name = $2', both),
      activeMeds: await getNumber("select count(*) as total from prescriptions where hospital_id = $1 and patient_name = $2 and status in ('Awaiting Authorization', 'Authorized')", both),
      due: await getNumber("select coalesce(sum(amount), 0) as total from bills where hospital_id = $1 and patient_name = $2 and status = 'Pending'", both),
    },
    upcoming: upcoming.rows,
    reports: reports.rows,
    prescriptions: prescriptions.rows,
  };
}

router.get('/', checkLogin, async function (req, res) {
  try {
    const user = req.user;
    const h = user.hospital_id;
    let data;

    if (user.role === 'super_admin') data = await superAdminDashboard();
    else if (req.query.view === 'analytics' && (user.role === 'hospital_admin' || user.role === 'manager')) {
      data = await adminDashboard(h);
      data.role = 'hospital_admin';
      return res.json(data);
    }
    else if (user.role === 'manager') data = await managerDashboard(h);
    else if (user.role === 'doctor') data = await doctorDashboard(h, user.name);
    else if (user.role === 'pharmacy') data = await pharmacyDashboard(h);
    else if (user.role === 'patient') data = await patientDashboard(user);
    else data = await adminDashboard(h);

    data.role = user.role;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
