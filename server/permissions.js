const permissions = {
  hospital_admin: {
    patients: 'edit', opd: 'edit', admissions: 'edit', appointments: 'edit', bills: 'edit',
    lab_tests: 'edit', medicines: 'edit', inventory: 'edit', records: 'edit', reports: 'edit', prescriptions: 'edit',
  },
  manager: {
    patients: 'view', opd: 'view', admissions: 'view', appointments: 'edit', bills: 'edit', lab_tests: 'view',
  },
  doctor: {
    patients: 'view', opd: 'edit', admissions: 'edit', appointments: 'edit', lab_tests: 'edit',
    records: 'edit', reports: 'edit', prescriptions: 'edit', medicines: 'view',
  },
  pharmacy: {
    medicines: 'edit', inventory: 'edit', prescriptions: 'view',
  },
  patient: {
    patients: 'view', appointments: 'view', records: 'view', reports: 'view',
    prescriptions: 'view', bills: 'view', lab_tests: 'view',
  },
};

function getAccess(role, table) {
  if (permissions[role] === undefined) return undefined;
  return permissions[role][table];
}

module.exports = { getAccess };
