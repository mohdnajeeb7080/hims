module.exports = {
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
