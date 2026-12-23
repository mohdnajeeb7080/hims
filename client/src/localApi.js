const STORAGE_KEY = 'hims_db';

const columns = {
  patients: ['name', 'age', 'gender', 'phone', 'address', 'blood_group', 'status', 'reg_date'],
  opd: ['patient_name', 'doctor', 'complaint', 'visit_date', 'fee'],
  admissions: ['patient_name', 'ward', 'bed', 'doctor', 'admit_date', 'discharge_date', 'status'],
  appointments: ['patient_name', 'doctor', 'appt_date', 'appt_time', 'status', 'fee'],
  bills: ['patient_name', 'description', 'amount', 'status', 'bill_date'],
  lab_tests: ['patient_name', 'test_name', 'charge', 'status', 'result', 'test_date'],
  medicines: ['name', 'category', 'stock', 'price', 'expiry'],
  inventory: ['item', 'quantity', 'unit', 'min_level'],
  records: ['patient_name', 'doctor', 'visit_date', 'diagnosis', 'treatment'],
  reports: ['patient_name', 'doctor', 'report_type', 'report_date', 'findings', 'status'],
  prescriptions: ['patient_name', 'doctor', 'medicine', 'dosage', 'quantity', 'notes', 'presc_date', 'status'],
};

const permissions = {
  hospital_admin: {
    patients: 'edit', opd: 'edit', admissions: 'edit', appointments: 'edit', bills: 'edit',
    lab_tests: 'edit', medicines: 'edit', inventory: 'edit', records: 'edit', reports: 'edit', prescriptions: 'edit',
  },
  manager: { patients: 'view', opd: 'view', admissions: 'view', appointments: 'edit', bills: 'edit', lab_tests: 'view' },
  doctor: {
    patients: 'view', opd: 'edit', admissions: 'edit', appointments: 'edit', lab_tests: 'edit',
    records: 'edit', reports: 'edit', prescriptions: 'edit', medicines: 'view',
  },
  pharmacy: { medicines: 'edit', inventory: 'edit', prescriptions: 'view' },
  patient: { patients: 'view', appointments: 'view', records: 'view', reports: 'view', prescriptions: 'view', bills: 'view', lab_tests: 'view' },
};

const tablesWithDoctor = ['opd', 'admissions', 'appointments', 'records', 'reports', 'prescriptions'];
const numberColumns = ['age', 'fee', 'amount', 'charge', 'stock', 'price', 'quantity', 'min_level'];

function fail(message) {
  throw new Error(message);
}

function scramble(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  }
  return 'x' + h.toString(16);
}

function getAccess(role, table) {
  if (!permissions[role]) return undefined;
  return permissions[role][table];
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
function daysAhead(n) {
  return daysAgo(-n);
}

function userInfo(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, hospital_id: user.hospital_id, specialty: user.specialty };
}

function sumOf(rows, field) {
  let total = 0;
  for (const row of rows) total += Number(row[field] || 0);
  return total;
}

let seedNumber = 7;
function rnd(n) {
  seedNumber = (seedNumber * 9301 + 49297) % 233280;
  return Math.floor((seedNumber / 233280) * n);
}
function pick(list) {
  return list[rnd(list.length)];
}

function addRow(db, table, row) {
  const id = (db.nextId[table] || 0) + 1;
  db.nextId[table] = id;
  row.id = id;
  db[table].push(row);
  return row;
}

function makeSampleDb() {
  seedNumber = 7;
  const db = { nextId: {}, hospitals: [], users: [] };
  for (const table in columns) db[table] = [];

  const hospital = addRow(db, 'hospitals', { name: 'City Care Hospital', created_at: daysAgo(200) });
  const h = hospital.id;

  addRow(db, 'users', { name: 'Super Admin', email: 'superadmin@hims.com', password: scramble('admin123'), role: 'super_admin', hospital_id: null });
  addRow(db, 'users', { name: 'Hospital Admin', email: 'admin@citycare.com', password: scramble('hospital123'), role: 'hospital_admin', hospital_id: h });
  const doctors = [['Dr. Mehta', 'General Medicine', 500, 'mehta'], ['Dr. Iyer', 'Cardiology', 600, 'iyer'], ['Dr. Khan', 'Orthopedics', 400, 'khan'], ['Dr. Sinha', 'Neurology', 700, 'sinha'], ['Dr. Reddy', 'Radiology', 800, 'reddy']];
  for (const d of doctors) {
    addRow(db, 'users', { name: d[0], email: d[3] + '@citycare.com', password: scramble('doctor123'), role: 'doctor', hospital_id: h, specialty: d[1], fee: d[2] });
  }
  addRow(db, 'users', { name: 'Anil Kapoor', email: 'manager@citycare.com', password: scramble('manager123'), role: 'manager', hospital_id: h });
  addRow(db, 'users', { name: 'City Medical Store', email: 'pharmacy@citycare.com', password: scramble('pharmacy123'), role: 'pharmacy', hospital_id: h });

  const names = ['Rahul Sharma', 'Priya Verma', 'Amit Singh', 'Sneha Gupta', 'Mohd Faiz', 'Anjali Yadav', 'Rohit Kumar', 'Pooja Mishra', 'Imran Khan', 'Neha Tiwari', 'Vikas Jain', 'Kavita Rao', 'Sanjay Patel', 'Ritu Saxena', 'Arjun Nair', 'Meena Devi', 'Suresh Pandey', 'Farah Ali', 'Deepak Chauhan', 'Isha Kapoor', 'Manoj Dubey', 'Sana Parveen', 'Karan Malhotra', 'Divya Shah', 'Ramesh Joshi', 'Nisha Bansal', 'Aman Rathore', 'Swati Agarwal', 'Zubair Ahmad', 'Lata Kushwaha'];
  const doctorNames = doctors.map(function (d) { return d[0]; });
  const doctorFee = {};
  for (const d of doctors) doctorFee[d[0]] = d[2];

  for (const n of names) {
    const status = pick(['Outpatient', 'Outpatient', 'Admitted', 'Cured', 'Cured', 'Cured']);
    addRow(db, 'patients', {
      hospital_id: h, name: n, age: 18 + rnd(60), gender: pick(['Male', 'Female']), phone: '98' + (10000000 + rnd(89999999)),
      address: 'Jhansi', blood_group: pick(['A+', 'B+', 'O+', 'AB+', 'O-', 'B-']), status: status, reg_date: daysAgo(rnd(170)),
    });
    addRow(db, 'opd', { hospital_id: h, patient_name: n, doctor: pick(doctorNames), complaint: pick(['Fever', 'Headache', 'Cough', 'Back pain', 'Stomach ache', 'Checkup']), visit_date: daysAgo(rnd(120)), fee: 300 + rnd(5) * 100 });
    addRow(db, 'bills', { hospital_id: h, patient_name: n, description: pick(['Consultation', 'Treatment', 'Room charges', 'Medicines']), amount: 500 + rnd(40) * 100, status: pick(['Paid', 'Paid', 'Paid', 'Pending']), bill_date: daysAgo(rnd(170)) });
    if (status === 'Admitted') {
      addRow(db, 'admissions', { hospital_id: h, patient_name: n, ward: pick(['General', 'ICU', 'Private']), bed: 'B-' + (1 + rnd(30)), doctor: pick(doctorNames), admit_date: daysAgo(rnd(10)), discharge_date: null, status: 'Admitted' });
    }
    if (rnd(3) === 0) {
      addRow(db, 'lab_tests', { hospital_id: h, patient_name: n, test_name: pick(['Blood Test', 'X-Ray', 'Urine Test', 'Sugar Test']), charge: 200 + rnd(8) * 100, status: 'Completed', result: 'Normal', test_date: daysAgo(rnd(60)) });
    }
  }

  for (let i = 0; i < 8; i++) {
    const d = pick(doctorNames);
    addRow(db, 'appointments', { hospital_id: h, patient_name: pick(names), doctor: d, appt_date: daysAhead(rnd(7)), appt_time: pick(['09:30', '10:00', '11:15', '14:00', '16:30']), status: 'Booked', fee: doctorFee[d] });
  }
  for (let i = 0; i < 24; i++) {
    const d = pick(doctorNames);
    addRow(db, 'appointments', { hospital_id: h, patient_name: pick(names), doctor: d, appt_date: daysAgo(1 + rnd(90)), appt_time: pick(['09:30', '10:00', '11:15', '14:00', '16:30']), status: 'Completed', fee: doctorFee[d] });
  }

  const meds = [['Paracetamol 500mg', 'Tablet', 200, 2], ['Amoxicillin 250mg', 'Capsule', 120, 8], ['Cetirizine 10mg', 'Tablet', 15, 3], ['ORS Powder', 'Sachet', 80, 12], ['Cough Syrup', 'Syrup', 40, 65], ['Insulin', 'Injection', 12, 210]];
  for (const m of meds) addRow(db, 'medicines', { hospital_id: h, name: m[0], category: m[1], stock: m[2], price: m[3], expiry: '2027-12-31' });
  const items = [['Surgical Gloves', 'box', 30, 10], ['Syringes', 'box', 8, 10], ['Bandages', 'roll', 60, 20], ['Face Masks', 'box', 45, 15]];
  for (const i of items) addRow(db, 'inventory', { hospital_id: h, item: i[0], unit: i[1], quantity: i[2], min_level: i[3] });

  const diagnoses = ['Viral fever', 'Hypertension', 'Diabetes check', 'Seasonal allergy', 'Lower back pain', 'Migraine', 'Gastritis', 'Routine checkup'];
  const treatments = ['Rest and fluids', 'Medicines for 7 days', 'Diet and exercise advice', 'Physiotherapy', 'Follow up in 2 weeks'];
  const reportTypes = ['CT Scan', 'Ultrasound', 'X-Ray', 'MRI', 'ECG', 'Blood Test'];
  const findings = ['No abnormality detected', 'Mild inflammation noted', 'Within normal limits', 'Follow up scan advised', 'Minor changes, review with doctor'];
  const medNames = meds.map(function (m) { return m[0]; });
  const dosages = ['1 tablet twice a day', '1 tablet after food', '10 ml three times a day', '1 sachet daily', 'Once at night'];

  for (const n of names.slice(0, 22)) {
    addRow(db, 'records', { hospital_id: h, patient_name: n, doctor: pick(doctorNames), visit_date: daysAgo(rnd(100)), diagnosis: pick(diagnoses), treatment: pick(treatments) });
    addRow(db, 'reports', { hospital_id: h, patient_name: n, doctor: pick(doctorNames), report_type: pick(reportTypes), report_date: daysAgo(rnd(60)), findings: pick(findings), status: pick(['Ready', 'Ready', 'Pending']) });
  }
  for (let i = 0; i < 18; i++) {
    addRow(db, 'prescriptions', { hospital_id: h, patient_name: pick(names), doctor: pick(doctorNames), medicine: pick(medNames), dosage: pick(dosages), quantity: 5 + rnd(26), notes: 'After food', presc_date: daysAgo(rnd(20)), status: pick(['Awaiting Authorization', 'Authorized', 'Authorized', 'Dispensed']) });
  }

  const rahul = db.patients.find(function (p) { return p.name === 'Rahul Sharma'; });
  addRow(db, 'users', { name: 'Rahul Sharma', email: 'rahul@citycare.com', password: scramble('patient123'), role: 'patient', hospital_id: h, patient_id: rahul.id });
  addRow(db, 'records', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Mehta', visit_date: daysAgo(40), diagnosis: 'Viral fever', treatment: 'Rest and fluids' });
  addRow(db, 'records', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Iyer', visit_date: daysAgo(8), diagnosis: 'Hypertension', treatment: 'Medicines for 7 days' });
  addRow(db, 'reports', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Reddy', report_type: 'CT Scan', report_date: daysAgo(6), findings: 'No abnormality detected', status: 'Ready' });
  addRow(db, 'reports', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Reddy', report_type: 'Ultrasound', report_date: daysAgo(20), findings: 'Within normal limits', status: 'Ready' });
  addRow(db, 'prescriptions', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Iyer', medicine: 'Paracetamol 500mg', dosage: '1 tablet twice a day', quantity: 10, notes: 'After food', presc_date: daysAgo(8), status: 'Authorized' });
  addRow(db, 'prescriptions', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Mehta', medicine: 'Cetirizine 10mg', dosage: 'Once at night', quantity: 7, notes: 'Avoid dust', presc_date: daysAgo(40), status: 'Dispensed' });
  addRow(db, 'appointments', { hospital_id: h, patient_name: 'Rahul Sharma', doctor: 'Dr. Iyer', appt_date: daysAhead(3), appt_time: '11:15', status: 'Booked', fee: 600 });
  addRow(db, 'bills', { hospital_id: h, patient_name: 'Rahul Sharma', description: 'CT Scan', amount: 2500, status: 'Pending', bill_date: daysAgo(6) });

  return db;
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function loadDb() {
  const text = localStorage.getItem(STORAGE_KEY);
  if (text) {
    try { return JSON.parse(text); } catch (err) { }
  }
  const db = makeSampleDb();
  saveDb(db);
  return db;
}

function getCurrentUser(db) {
  const token = localStorage.getItem('hims_token') || '';
  const id = Number(token.replace('local-', ''));
  const user = db.users.find(function (u) { return u.id === id; });
  if (!user) {
    localStorage.removeItem('hims_token');
    localStorage.removeItem('hims_user');
    window.location.reload();
    fail('Please login again');
  }
  const me = Object.assign({}, user);
  if (me.role === 'patient') {
    const p = db.patients.find(function (x) { return x.id === user.patient_id; });
    me.patient_id = p ? p.id : null;
    me.patient_name = p ? p.name : null;
  }
  return me;
}

function visibleRows(db, me, table) {
  return db[table].filter(function (row) {
    if (row.hospital_id !== me.hospital_id) return false;
    if (me.role === 'doctor' && tablesWithDoctor.includes(table) && row.doctor !== me.name) return false;
    if (me.role === 'patient') {
      if (table === 'patients') return row.id === me.patient_id;
      return row.patient_name === me.patient_name;
    }
    return true;
  });
}

function newestFirst(rows) {
  return rows.slice().sort(function (a, b) { return b.id - a.id; });
}

function cleanRow(table, data) {
  const row = {};
  for (const col of columns[table]) {
    let value = data[col];
    if (value === '' || value === undefined) value = null;
    if (value !== null && numberColumns.includes(col)) value = Number(value);
    row[col] = value;
  }
  return row;
}

function doLogin(db, body) {
  const email = (body.email || '').trim().toLowerCase();
  const user = db.users.find(function (u) { return u.email === email; });
  if (!user || user.password !== scramble(body.password || '')) fail('Wrong email or password');
  if (body.role && body.role !== user.role) fail('This login does not belong to the role you selected. Please choose the correct role.');
  return { token: 'local-' + user.id, user: userInfo(user) };
}

function doRegister(db, body) {
  if (!body.name || !body.email || !body.password || !body.hospital) fail('Please fill all the fields');
  if (body.password.length < 6) fail('Password must be at least 6 characters');
  const email = body.email.trim().toLowerCase();
  if (db.users.find(function (u) { return u.email === email; })) fail('This email is already registered');
  const hospital = addRow(db, 'hospitals', { name: body.hospital.trim(), created_at: daysAgo(0) });
  const user = addRow(db, 'users', { name: body.name.trim(), email: email, password: scramble(body.password), role: 'hospital_admin', hospital_id: hospital.id });
  saveDb(db);
  return { token: 'local-' + user.id, user: userInfo(user) };
}

function doTable(db, me, table, method, id, body) {
  const access = getAccess(me.role, table);
  if (!access) fail('You do not have access to this page');

  if (method === 'GET') return newestFirst(visibleRows(db, me, table));
  if (access !== 'edit') fail('This page is view only for you');

  const data = Object.assign({}, body);
  if (me.role === 'doctor' && tablesWithDoctor.includes(table)) data.doctor = me.name;

  if (method === 'POST') {
    if (table === 'appointments' && !data.fee && data.doctor) {
      const doc = db.users.find(function (u) { return u.hospital_id === me.hospital_id && u.role === 'doctor' && u.name === data.doctor; });
      data.fee = doc ? doc.fee : 0;
    }
    const row = cleanRow(table, data);
    row.hospital_id = me.hospital_id;
    addRow(db, table, row);
    saveDb(db);
    return row;
  }

  const found = visibleRows(db, me, table).find(function (r) { return r.id === Number(id); });
  if (method === 'PUT') {
    if (!found) fail('Record not found');
    Object.assign(found, cleanRow(table, data));
    saveDb(db);
    return found;
  }
  if (method === 'DELETE') {
    if (found) db[table] = db[table].filter(function (r) { return r !== found; });
    saveDb(db);
    return { ok: true };
  }
  fail('Not found');
}

function doPrescriptionStatus(db, me, id, body) {
  if (me.role !== 'pharmacy' && me.role !== 'hospital_admin') fail('You do not have access to this');
  if (body.status !== 'Dispensed' && body.status !== 'Rejected') fail('Wrong status');
  const p = db.prescriptions.find(function (r) { return r.id === Number(id) && r.hospital_id === me.hospital_id; });
  if (!p) fail('Prescription not found');

  if (body.status === 'Dispensed') {
    if (p.status !== 'Authorized') fail('The doctor has not authorized this prescription yet');
    const med = db.medicines.find(function (m) { return m.hospital_id === me.hospital_id && m.name.toLowerCase() === String(p.medicine).toLowerCase(); });
    if (!med) fail('This medicine is not in the store list');
    if (med.stock < p.quantity) fail('Not enough stock (only ' + med.stock + ' left)');
    med.stock = med.stock - p.quantity;
  }
  p.status = body.status;
  saveDb(db);
  return p;
}

function doUsers(db, me, method, id, body) {
  if (me.role !== 'hospital_admin') fail('You do not have access to this');

  if (method === 'GET') {
    return db.users.filter(function (u) { return u.hospital_id === me.hospital_id; }).map(function (u) {
      const patient = db.patients.find(function (p) { return p.id === u.patient_id; });
      return { id: u.id, name: u.name, email: u.email, role: u.role, specialty: u.specialty || null, fee: u.fee || 0, patient_name: patient ? patient.name : null };
    });
  }
  if (method === 'POST') {
    if (!['doctor', 'manager', 'pharmacy', 'patient'].includes(body.role)) fail('Choose a role');
    if (!body.name || !body.email || !body.password) fail('Name, email and password are required');
    if (body.password.length < 6) fail('Password must be at least 6 characters');
    if (body.role === 'patient' && !body.patient_id) fail('Choose which patient this login belongs to');
    const email = body.email.trim().toLowerCase();
    if (db.users.find(function (u) { return u.email === email; })) fail('This email is already used');
    const user = { name: body.name.trim(), email: email, password: scramble(body.password), role: body.role, hospital_id: me.hospital_id };
    if (body.role === 'doctor') { user.specialty = body.specialty || null; user.fee = Number(body.fee || 0); }
    if (body.role === 'patient') user.patient_id = Number(body.patient_id);
    addRow(db, 'users', user);
    saveDb(db);
    return { ok: true };
  }
  if (method === 'DELETE') {
    db.users = db.users.filter(function (u) {
      return !(u.id === Number(id) && u.hospital_id === me.hospital_id && u.role !== 'hospital_admin' && u.id !== me.id);
    });
    saveDb(db);
    return { ok: true };
  }
  fail('Not found');
}

function doPatientFile(db, me, nameFromUrl) {
  if (!['hospital_admin', 'doctor', 'patient'].includes(me.role)) fail('You do not have access to this');
  const name = me.role === 'patient' ? me.patient_name : nameFromUrl;
  if (!name) return { patient: null };
  const patient = db.patients.find(function (p) { return p.hospital_id === me.hospital_id && p.name === name; });
  if (!patient) return { patient: null };

  function readTable(table, dateField) {
    return db[table]
      .filter(function (r) { return r.hospital_id === me.hospital_id && r.patient_name === name; })
      .sort(function (a, b) { return String(b[dateField]).localeCompare(String(a[dateField])); });
  }
  return {
    patient: patient,
    records: readTable('records', 'visit_date'),
    reports: readTable('reports', 'report_date'),
    prescriptions: readTable('prescriptions', 'presc_date'),
    lab_tests: readTable('lab_tests', 'test_date'),
    appointments: readTable('appointments', 'appt_date'),
    bills: readTable('bills', 'bill_date'),
  };
}

function lastSixMonths() {
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({ label: names[d.getMonth()], key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), value: 0 });
  }
  return months;
}

function addToMonths(months, rows, dateField, amountField) {
  for (const row of rows) {
    const key = String(row[dateField]).slice(0, 7);
    for (const month of months) {
      if (month.key === key) month.value += amountField ? Number(row[amountField]) : 1;
    }
  }
  return months;
}

function ofHospital(db, table, h) {
  return db[table].filter(function (r) { return r.hospital_id === h; });
}

function doctorMoney(db, h, doctorName) {
  const appts = ofHospital(db, 'appointments', h).filter(function (a) { return a.doctor === doctorName; });
  const done = appts.filter(function (a) { return a.status === 'Completed'; });
  const opd = ofHospital(db, 'opd', h).filter(function (o) { return o.doctor === doctorName; });
  return { appointments: appts.length, completed: done.length, opd_visits: opd.length, earned: sumOf(done, 'fee') + sumOf(opd, 'fee') };
}

function superAdminDashboard(db) {
  return {
    hospitals: db.hospitals.map(function (hospital) {
      const paid = ofHospital(db, 'bills', hospital.id).filter(function (b) { return b.status === 'Paid'; });
      return { id: hospital.id, name: hospital.name, created_at: hospital.created_at, patients: ofHospital(db, 'patients', hospital.id).length, revenue: sumOf(paid, 'amount') };
    }),
  };
}

function adminDashboard(db, h) {
  const patients = ofHospital(db, 'patients', h);
  const bills = ofHospital(db, 'bills', h);
  const paid = bills.filter(function (b) { return b.status === 'Paid'; });
  const pending = bills.filter(function (b) { return b.status === 'Pending'; });
  const today = daysAgo(0);

  const status = { Outpatient: 0, Admitted: 0, Cured: 0 };
  for (const p of patients) status[p.status] = (status[p.status] || 0) + 1;
  const cured = patients.filter(function (p) { return p.status === 'Cured'; });

  return {
    cards: {
      patients: patients.length,
      cured: status.Cured,
      admitted: status.Admitted,
      appointments: ofHospital(db, 'appointments', h).filter(function (a) { return a.appt_date >= today && a.status === 'Booked'; }).length,
      revenue: sumOf(paid, 'amount'),
      pending: sumOf(pending, 'amount'),
      lowStock: ofHospital(db, 'medicines', h).filter(function (m) { return m.stock < 20; }).length,
    },
    revenueByMonth: addToMonths(lastSixMonths(), paid, 'bill_date', 'amount'),
    patientsByMonth: addToMonths(lastSixMonths(), patients, 'reg_date'),
    curedByMonth: addToMonths(lastSixMonths(), cured, 'reg_date'),
    status: status,
    recent: newestFirst(patients).slice(0, 6).map(function (p) { return { id: p.id, name: p.name, age: p.age, status: p.status, reg_date: p.reg_date }; }),
  };
}

function managerDashboard(db, h) {
  const doctors = db.users.filter(function (u) { return u.hospital_id === h && u.role === 'doctor'; }).map(function (u) {
    const money = doctorMoney(db, h, u.name);
    return { name: u.name, specialty: u.specialty || '', fee: u.fee || 0, appointments: money.appointments, completed: money.completed, opd_visits: money.opd_visits, earned: money.earned };
  });
  doctors.sort(function (a, b) { return b.earned - a.earned; });

  const bills = ofHospital(db, 'bills', h);
  const paid = bills.filter(function (b) { return b.status === 'Paid'; });
  const today = daysAgo(0);
  const upcoming = ofHospital(db, 'appointments', h)
    .filter(function (a) { return a.appt_date >= today && a.status === 'Booked'; })
    .sort(function (a, b) { return (a.appt_date + a.appt_time).localeCompare(b.appt_date + b.appt_time); })
    .slice(0, 8);

  return {
    cards: {
      revenue: sumOf(paid, 'amount'),
      pending: sumOf(bills.filter(function (b) { return b.status === 'Pending'; }), 'amount'),
      today: ofHospital(db, 'appointments', h).filter(function (a) { return a.appt_date === today; }).length,
      doctors: doctors.length,
      paidToDoctors: sumOf(doctors, 'earned'),
    },
    doctors: doctors,
    revenueByMonth: addToMonths(lastSixMonths(), paid, 'bill_date', 'amount'),
    upcoming: upcoming,
  };
}

function doctorDashboard(db, h, name) {
  const today = daysAgo(0);
  const appts = ofHospital(db, 'appointments', h).filter(function (a) { return a.doctor === name; });
  const reports = ofHospital(db, 'reports', h).filter(function (r) { return r.doctor === name; });
  const prescriptions = ofHospital(db, 'prescriptions', h).filter(function (p) { return p.doctor === name; });
  const waiting = prescriptions.filter(function (p) { return p.status === 'Awaiting Authorization'; });
  const patientNames = [];
  for (const a of appts) if (!patientNames.includes(a.patient_name)) patientNames.push(a.patient_name);

  return {
    cards: {
      patients: patientNames.length,
      today: appts.filter(function (a) { return a.appt_date === today; }).length,
      reports: reports.length,
      prescriptions: prescriptions.length,
      toAuthorize: waiting.length,
      earned: doctorMoney(db, h, name).earned,
    },
    upcoming: appts.filter(function (a) { return a.appt_date >= today && a.status === 'Booked'; })
      .sort(function (a, b) { return (a.appt_date + a.appt_time).localeCompare(b.appt_date + b.appt_time); }).slice(0, 6),
    reports: reports.slice().sort(function (a, b) { return String(b.report_date).localeCompare(String(a.report_date)); }).slice(0, 6),
    toAuthorize: newestFirst(waiting).slice(0, 6),
  };
}

function pharmacyDashboard(db, h) {
  const medicines = ofHospital(db, 'medicines', h);
  const prescriptions = ofHospital(db, 'prescriptions', h);
  const low = medicines.filter(function (m) { return m.stock < 20; }).sort(function (a, b) { return a.stock - b.stock; });
  const open = prescriptions.filter(function (p) { return p.status === 'Authorized' || p.status === 'Awaiting Authorization'; });

  const needed = {};
  for (const p of open) needed[p.medicine] = (needed[p.medicine] || 0) + Number(p.quantity);
  const required = Object.keys(needed).map(function (medicine) {
    const m = medicines.find(function (x) { return x.name.toLowerCase() === medicine.toLowerCase(); });
    return { medicine: medicine, needed: needed[medicine], stock: m ? m.stock : 0 };
  }).sort(function (a, b) { return b.needed - a.needed; }).slice(0, 8);

  return {
    cards: {
      medicines: medicines.length,
      lowStock: low.length,
      ready: prescriptions.filter(function (p) { return p.status === 'Authorized'; }).length,
      waiting: prescriptions.filter(function (p) { return p.status === 'Awaiting Authorization'; }).length,
      expiring: medicines.filter(function (m) { return m.expiry && m.expiry < daysAhead(90); }).length,
    },
    low: low.slice(0, 8),
    required: required,
    queue: newestFirst(open).slice(0, 8),
  };
}

function patientDashboard(db, me) {
  const h = me.hospital_id;
  const name = me.patient_name;
  const today = daysAgo(0);
  const appts = ofHospital(db, 'appointments', h).filter(function (a) { return a.patient_name === name && a.appt_date >= today; })
    .sort(function (a, b) { return a.appt_date.localeCompare(b.appt_date); });
  const reports = ofHospital(db, 'reports', h).filter(function (r) { return r.patient_name === name; });
  const prescriptions = ofHospital(db, 'prescriptions', h).filter(function (p) { return p.patient_name === name; });
  const bills = ofHospital(db, 'bills', h).filter(function (b) { return b.patient_name === name && b.status === 'Pending'; });
  const nextOne = appts.find(function (a) { return a.status === 'Booked'; });

  return {
    name: name,
    cards: {
      nextVisit: nextOne ? nextOne.appt_date : null,
      reports: reports.length,
      activeMeds: prescriptions.filter(function (p) { return p.status === 'Authorized' || p.status === 'Awaiting Authorization'; }).length,
      due: sumOf(bills, 'amount'),
    },
    upcoming: appts.slice(0, 5),
    reports: reports.slice().sort(function (a, b) { return String(b.report_date).localeCompare(String(a.report_date)); }).slice(0, 5),
    prescriptions: newestFirst(prescriptions).slice(0, 5),
  };
}

function doDashboard(db, me, view) {
  const h = me.hospital_id;
  let data;
  if (me.role === 'super_admin') data = superAdminDashboard(db);
  else if (view === 'analytics' && (me.role === 'hospital_admin' || me.role === 'manager')) {
    data = adminDashboard(db, h);
    data.role = 'hospital_admin';
    return data;
  }
  else if (me.role === 'manager') data = managerDashboard(db, h);
  else if (me.role === 'doctor') data = doctorDashboard(db, h, me.name);
  else if (me.role === 'pharmacy') data = pharmacyDashboard(db, h);
  else if (me.role === 'patient') data = patientDashboard(db, me);
  else data = adminDashboard(db, h);
  data.role = me.role;
  return data;
}

export async function localCall(path, method, body) {
  const parts = path.split('?');
  const query = new URLSearchParams(parts[1] || '');
  const pieces = parts[0].split('/').filter(function (p) { return p !== ''; });
  const first = pieces[0];
  const db = loadDb();
  const data = body || {};

  if (first === 'login') return doLogin(db, data);
  if (first === 'register') return doRegister(db, data);

  const me = getCurrentUser(db);
  if (first === 'dashboard') return doDashboard(db, me, query.get('view'));
  if (first === 'users') return doUsers(db, me, method, pieces[1], data);
  if (first === 'patient-file') return doPatientFile(db, me, query.get('name'));
  if (first === 'prescriptions' && pieces[2] === 'status') return doPrescriptionStatus(db, me, pieces[1], data);
  if (columns[first]) return doTable(db, me, first, method, pieces[1], data);
  fail('Not found');
}

export function resetLocalData() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('hims_token');
  localStorage.removeItem('hims_user');
}
