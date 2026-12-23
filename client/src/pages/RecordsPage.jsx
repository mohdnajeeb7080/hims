import React from 'react';
import DataPage from '../DataPage.jsx';

export default function RecordsPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'doctor', label: 'Doctor', hideForDoctor: true },
    { name: 'visit_date', label: 'Visit Date', type: 'date' },
    { name: 'diagnosis', label: 'Diagnosis' },
    { name: 'treatment', label: 'Treatment' },
  ];

  return (
    <DataPage
      resource="records"
      addText="Add Record"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
