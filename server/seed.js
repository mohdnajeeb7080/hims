const bcrypt = require('bcryptjs');
const { pool } = require('./db');

let seed = 7;
const rnd = (n) => { seed = (seed * 9301 + 49297) % 233280; return Math.floor((seed / 233280) * n); };
const pick = (a) => a[rnd(a.length)];
const daysAgo = (d) => { const x = new Date(); x.setDate(x.getDate() - d); return x.toISOString().slice(0, 10); };

async function seedData(hid) {
  const names = ['Rahul Sharma','Priya Verma','Amit Singh','Sneha Gupta','Mohd Faiz','Anjali Yadav','Rohit Kumar','Pooja Mishra','Imran Khan','Neha Tiwari','Vikas Jain','Kavita Rao','Sanjay Patel','Ritu Saxena','Arjun Nair','Meena Devi','Suresh Pandey','Farah Ali','Deepak Chauhan','Isha Kapoor','Manoj Dubey','Sana Parveen','Karan Malhotra','Divya Shah','Ramesh Joshi','Nisha Bansal','Aman Rathore','Swati Agarwal','Zubair Ahmad','Lata Kushwaha'];
  const doctors = ['Dr. Mehta','Dr. Iyer','Dr. Khan','Dr. Sinha','Dr. Reddy'];
  const status = ['Outpatient','Outpatient','Admitted','Cured','Cured','Cured'];
  const blood = ['A+','B+','O+','AB+','O-','B-'];
  for (const n of names) {
    const st = pick(status);
    await pool.query(
      'insert into patients(hospital_id,name,age,gender,phone,address,blood_group,status,reg_date) values($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [hid, n, 18 + rnd(60), pick(['Male','Female']), '98' + (10000000 + rnd(89999999)), 'Jhansi', pick(blood), st, daysAgo(rnd(170))]);
    await pool.query('insert into opd(hospital_id,patient_name,doctor,complaint,visit_date,fee) values($1,$2,$3,$4,$5,$6)',
      [hid, n, pick(doctors), pick(['Fever','Headache','Cough','Back pain','Stomach ache','Checkup']), daysAgo(rnd(120)), 300 + rnd(5) * 100]);
    await pool.query('insert into bills(hospital_id,patient_name,description,amount,status,bill_date) values($1,$2,$3,$4,$5,$6)',
      [hid, n, pick(['Consultation','Treatment','Room charges','Medicines']), 500 + rnd(40) * 100, pick(['Paid','Paid','Paid','Pending']), daysAgo(rnd(170))]);
    if (st === 'Admitted')
      await pool.query('insert into admissions(hospital_id,patient_name,ward,bed,doctor,admit_date,status) values($1,$2,$3,$4,$5,$6,$7)',
        [hid, n, pick(['General','ICU','Private']), 'B-' + (1 + rnd(30)), pick(doctors), daysAgo(rnd(10)), 'Admitted']);
    if (rnd(3) === 0)
      await pool.query('insert into lab_tests(hospital_id,patient_name,test_name,charge,status,result,test_date) values($1,$2,$3,$4,$5,$6,$7)',
        [hid, n, pick(['Blood Test','X-Ray','Urine Test','Sugar Test']), 200 + rnd(8) * 100, 'Completed', 'Normal', daysAgo(rnd(60))]);
  }
  for (let i = 0; i < 8; i++) {
    const d = new Date(); d.setDate(d.getDate() + rnd(7));
    await pool.query('insert into appointments(hospital_id,patient_name,doctor,appt_date,appt_time,status) values($1,$2,$3,$4,$5,$6)',
      [hid, pick(names), pick(doctors), d.toISOString().slice(0, 10), pick(['09:30','10:00','11:15','14:00','16:30']), 'Booked']);
  }
  const meds = [['Paracetamol 500mg','Tablet',200,2],['Amoxicillin 250mg','Capsule',120,8],['Cetirizine 10mg','Tablet',15,3],['ORS Powder','Sachet',80,12],['Cough Syrup','Syrup',40,65],['Insulin','Injection',12,210]];
  for (const m of meds)
    await pool.query('insert into medicines(hospital_id,name,category,stock,price,expiry) values($1,$2,$3,$4,$5,$6)', [hid, ...m, '2027-12-31']);
  const inv = [['Surgical Gloves','box',30,10],['Syringes','box',8,10],['Bandages','roll',60,20],['Face Masks','box',45,15]];
  for (const i of inv)
    await pool.query('insert into inventory(hospital_id,item,quantity,unit,min_level) values($1,$2,$3,$4,$5)', [hid, i[0], i[2], i[1], i[3]]);
}

async function seedRoles(hid) {
  const docs = [['Dr. Mehta','General Medicine',500,'mehta'],['Dr. Iyer','Cardiology',600,'iyer'],['Dr. Khan','Orthopedics',400,'khan'],['Dr. Sinha','Neurology',700,'sinha'],['Dr. Reddy','Radiology',800,'reddy']];
  const dh = await bcrypt.hash('doctor123', 10);
  for (const d of docs)
    await pool.query("insert into users(name,email,password,role,hospital_id,specialty,fee) values($1,$2,$3,'doctor',$4,$5,$6) on conflict (email) do nothing",
      [d[0], d[3] + '@citycare.com', dh, hid, d[1], d[2]]);
  await pool.query("insert into users(name,email,password,role,hospital_id) values('Anil Kapoor','manager@citycare.com',$1,'manager',$2) on conflict (email) do nothing", [await bcrypt.hash('manager123', 10), hid]);
  await pool.query("insert into users(name,email,password,role,hospital_id) values('City Medical Store','pharmacy@citycare.com',$1,'pharmacy',$2) on conflict (email) do nothing", [await bcrypt.hash('pharmacy123', 10), hid]);

  const pats = (await pool.query('select id,name from patients where hospital_id=$1 order by id', [hid])).rows;
  const rahul = pats.find((p) => p.name === 'Rahul Sharma') || pats[0];
  if (rahul)
    await pool.query("insert into users(name,email,password,role,hospital_id,patient_id) values($1,'rahul@citycare.com',$2,'patient',$3,$4) on conflict (email) do nothing",
      [rahul.name, await bcrypt.hash('patient123', 10), hid, rahul.id]);

  await pool.query('update appointments a set fee=u.fee from users u where u.name=a.doctor and u.hospital_id=a.hospital_id and u.role=\'doctor\' and (a.fee is null or a.fee=0) and a.hospital_id=$1', [hid]);

  const names = pats.map((p) => p.name);
  const drs = docs.map((d) => d);
  const diag = ['Viral fever','Hypertension','Diabetes check','Seasonal allergy','Lower back pain','Migraine','Gastritis','Routine checkup'];
  const treat = ['Rest and fluids','Medicines for 7 days','Diet and exercise advice','Physiotherapy','Follow up in 2 weeks'];
  const types = ['CT Scan','Ultrasound','X-Ray','MRI','ECG','Blood Test'];
  const finds = ['No abnormality detected','Mild inflammation noted','Within normal limits','Follow up scan advised','Minor changes, review with doctor'];
  const meds = ['Paracetamol 500mg','Amoxicillin 250mg','Cetirizine 10mg','ORS Powder','Cough Syrup','Insulin'];
  const dose = ['1 tablet twice a day','1 tablet after food','10 ml three times a day','1 sachet daily','Once at night'];

  for (let i = 0; i < 24; i++) {
    const d = pick(drs);
    await pool.query('insert into appointments(hospital_id,patient_name,doctor,appt_date,appt_time,status,fee) values($1,$2,$3,$4,$5,$6,$7)',
      [hid, pick(names), d[0], daysAgo(1 + rnd(90)), pick(['09:30','10:00','11:15','14:00','16:30']), 'Completed', d[2]]);
  }
  for (const n of names.slice(0, 22)) {
    const d = pick(drs);
    await pool.query('insert into records(hospital_id,patient_name,doctor,visit_date,diagnosis,treatment) values($1,$2,$3,$4,$5,$6)', [hid, n, d[0], daysAgo(rnd(100)), pick(diag), pick(treat)]);
    await pool.query('insert into reports(hospital_id,patient_name,doctor,report_type,report_date,findings,status) values($1,$2,$3,$4,$5,$6,$7)',
      [hid, n, d[0], pick(types), daysAgo(rnd(60)), pick(finds), pick(['Ready','Ready','Pending'])]);
  }
  for (let i = 0; i < 18; i++) {
    const d = pick(drs);
    await pool.query('insert into prescriptions(hospital_id,patient_name,doctor,medicine,dosage,quantity,notes,presc_date,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [hid, pick(names), d[0], pick(meds), pick(dose), 5 + rnd(26), 'After food', daysAgo(rnd(20)), pick(['Awaiting Authorization','Authorized','Authorized','Dispensed'])]);
  }
  if (rahul) {
    const n = rahul.name;
    await pool.query('insert into records(hospital_id,patient_name,doctor,visit_date,diagnosis,treatment) values($1,$2,$3,$4,$5,$6),($1,$2,$7,$8,$9,$10)',
      [hid, n, 'Dr. Mehta', daysAgo(40), 'Viral fever', 'Rest and fluids', 'Dr. Iyer', daysAgo(8), 'Hypertension', 'Medicines for 7 days']);
    await pool.query('insert into reports(hospital_id,patient_name,doctor,report_type,report_date,findings,status) values($1,$2,$3,$4,$5,$6,$7),($1,$2,$8,$9,$10,$11,$12)',
      [hid, n, 'Dr. Reddy', 'CT Scan', daysAgo(6), 'No abnormality detected', 'Ready', 'Dr. Reddy', 'Ultrasound', daysAgo(20), 'Within normal limits', 'Ready']);
    await pool.query('insert into prescriptions(hospital_id,patient_name,doctor,medicine,dosage,quantity,notes,presc_date,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9),($1,$2,$10,$11,$12,$13,$14,$15,$16)',
      [hid, n, 'Dr. Iyer', 'Paracetamol 500mg', '1 tablet twice a day', 10, 'After food', daysAgo(8), 'Authorized', 'Dr. Mehta', 'Cetirizine 10mg', 'Once at night', 7, 'Avoid dust', daysAgo(40), 'Dispensed']);
    const nd = new Date(); nd.setDate(nd.getDate() + 3);
    await pool.query("insert into appointments(hospital_id,patient_name,doctor,appt_date,appt_time,status,fee) values($1,$2,'Dr. Iyer',$3,'11:15','Booked',600)", [hid, n, nd.toISOString().slice(0, 10)]);
    await pool.query("insert into bills(hospital_id,patient_name,description,amount,status,bill_date) values($1,$2,'CT Scan',2500,'Pending',$3)", [hid, n, daysAgo(6)]);
  }
}

async function addSampleData() {
  const c = await pool.query('select count(*)::int as n from users');
  if (c.rows[0].n === 0) {
    const sa = await bcrypt.hash('admin123', 10);
    await pool.query("insert into users(name,email,password,role) values('Super Admin','superadmin@hims.com',$1,'super_admin')", [sa]);
    const h = await pool.query("insert into hospitals(name) values('City Care Hospital') returning id");
    const ha = await bcrypt.hash('hospital123', 10);
    await pool.query("insert into users(name,email,password,role,hospital_id) values('Hospital Admin','admin@citycare.com',$1,'hospital_admin',$2)", [ha, h.rows[0].id]);
    await seedData(h.rows[0].id);
    console.log('Sample data added');
  }
  const sh = await pool.query("select id from hospitals where name='City Care Hospital' order by id limit 1");
  if (sh.rowCount) {
    const hid = sh.rows[0].id;
    const d = await pool.query("select count(*)::int as n from users where hospital_id=$1 and role='doctor'", [hid]);
    if (d.rows[0].n === 0) { await seedRoles(hid); console.log('Doctor, manager, pharmacy and patient logins added'); }
  }
}

module.exports = { addSampleData };
