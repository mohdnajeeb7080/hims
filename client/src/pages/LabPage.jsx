import React from 'react';
import DataPage from '../DataPage.jsx';

export default function LabPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'test_name', label: 'Test' },
    { name: 'charge', label: 'Charge', type: 'number', money: true },
    { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Completed'] },
    { name: 'result', label: 'Result' },
    { name: 'test_date', label: 'Date', type: 'date' },
  ];

  return (
    <DataPage
      resource="lab_tests"
      addText="Add Test"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
