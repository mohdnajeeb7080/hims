import React from 'react';
import DataPage from '../DataPage.jsx';

export default function OpdPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'doctor', label: 'Doctor', hideForDoctor: true },
    { name: 'complaint', label: 'Complaint' },
    { name: 'visit_date', label: 'Visit Date', type: 'date' },
    { name: 'fee', label: 'Fee', type: 'number', money: true },
  ];

  return (
    <DataPage
      resource="opd"
      addText="Add OPD Visit"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
