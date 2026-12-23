const ALL = ['super_admin', 'hospital_admin', 'manager', 'doctor', 'pharmacy', 'patient'];

export const menuItems = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', roles: ALL, editRoles: [] },
  { key: 'patientfile', label: 'Patient File', icon: 'file', roles: ['hospital_admin', 'doctor', 'patient'], editRoles: [], labelFor: { patient: 'My Health File' } },
  { key: 'patients', label: 'Patients', icon: 'user', roles: ['hospital_admin', 'doctor', 'manager'], editRoles: ['hospital_admin'] },
  { key: 'appointments', label: 'Appointments', icon: 'calendar', roles: ['hospital_admin', 'manager', 'doctor', 'patient'], editRoles: ['hospital_admin', 'manager', 'doctor'], labelFor: { patient: 'My Appointments' } },
  { key: 'records', label: 'Patient History', icon: 'clipboard', roles: ['hospital_admin', 'doctor', 'patient'], editRoles: ['hospital_admin', 'doctor'], labelFor: { patient: 'My History' } },
  { key: 'reports', label: 'Medical Reports', icon: 'scan', roles: ['hospital_admin', 'doctor', 'patient'], editRoles: ['hospital_admin', 'doctor'], labelFor: { patient: 'My Reports' } },
  { key: 'prescriptions', label: 'Prescriptions', icon: 'pill', roles: ['hospital_admin', 'doctor', 'pharmacy', 'patient'], editRoles: ['hospital_admin', 'doctor'], labelFor: { patient: 'My Medicines', pharmacy: 'Prescription Queue' } },
  { key: 'opd', label: 'OPD', icon: 'cross', roles: ['hospital_admin', 'doctor', 'manager'], editRoles: ['hospital_admin', 'doctor'] },
  { key: 'admissions', label: 'IPD & Admission', icon: 'bed', roles: ['hospital_admin', 'doctor', 'manager'], editRoles: ['hospital_admin', 'doctor'] },
  { key: 'lab_tests', label: 'Laboratory', icon: 'flask', roles: ['hospital_admin', 'doctor', 'manager', 'patient'], editRoles: ['hospital_admin', 'doctor'], labelFor: { patient: 'My Lab Tests' } },
  { key: 'bills', label: 'Billing', icon: 'rupee', roles: ['hospital_admin', 'manager', 'patient'], editRoles: ['hospital_admin', 'manager'], labelFor: { patient: 'My Bills' } },
  { key: 'medicines', label: 'Medicines', icon: 'pill', roles: ['hospital_admin', 'pharmacy', 'doctor'], editRoles: ['hospital_admin', 'pharmacy'], labelFor: { pharmacy: 'Medicine Stock' } },
  { key: 'inventory', label: 'Inventory', icon: 'box', roles: ['hospital_admin', 'pharmacy'], editRoles: ['hospital_admin', 'pharmacy'] },
  { key: 'users', label: 'Staff & Logins', icon: 'users', roles: ['hospital_admin'], editRoles: ['hospital_admin'] },
  { key: 'analytics', label: 'Analytics', icon: 'chart', roles: ['hospital_admin', 'manager'], editRoles: [] },
];
