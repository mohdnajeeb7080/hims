import React from 'react';
import DataPage from '../DataPage.jsx';

export default function AdmissionsPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'ward', label: 'Ward', type: 'select', options: ['General', 'Private', 'ICU'] },
    { name: 'bed', label: 'Bed No.' },
    { name: 'doctor', label: 'Doctor', hideForDoctor: true },
    { name: 'admit_date', label: 'Admit Date', type: 'date' },
    { name: 'discharge_date', label: 'Discharge Date', type: 'date' },
    { name: 'status', label: 'Status', type: 'select', options: ['Admitted', 'Discharged'] },
  ];

  return (
    <DataPage
      resource="admissions"
      addText="Admit Patient"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
