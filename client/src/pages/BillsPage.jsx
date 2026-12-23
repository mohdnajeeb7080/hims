import React from 'react';
import DataPage from '../DataPage.jsx';

export default function BillsPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'description', label: 'Description' },
    { name: 'amount', label: 'Amount', type: 'number', money: true },
    { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Paid'] },
    { name: 'bill_date', label: 'Date', type: 'date' },
  ];

  return (
    <DataPage
      resource="bills"
      addText="Create Bill"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
