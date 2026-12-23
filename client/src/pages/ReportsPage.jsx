import React from 'react';
import DataPage from '../DataPage.jsx';

export default function ReportsPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'doctor', label: 'Doctor', hideForDoctor: true },
    { name: 'report_type', label: 'Report Type', type: 'select', options: ['CT Scan', 'Ultrasound', 'X-Ray', 'MRI', 'ECG', 'Blood Test', 'Other'] },
    { name: 'report_date', label: 'Report Date', type: 'date' },
    { name: 'findings', label: 'Findings' },
    { name: 'status', label: 'Status', type: 'select', options: ['Ready', 'Pending', 'Needs Review'] },
  ];

  return (
    <DataPage
      resource="reports"
      addText="Add Report"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
