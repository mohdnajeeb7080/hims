import React from 'react';
import DataPage from '../DataPage.jsx';

export default function PatientsPage(props) {
  const fields = [
    { name: 'name', label: 'Name', required: true },
    { name: 'age', label: 'Age', type: 'number' },
    { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
    { name: 'phone', label: 'Phone' },
    { name: 'blood_group', label: 'Blood Group', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
    { name: 'address', label: 'Address' },
    { name: 'status', label: 'Status', type: 'select', options: ['Outpatient', 'Admitted', 'Cured'] },
    { name: 'reg_date', label: 'Registered On', type: 'date' },
  ];

  return (
    <DataPage
      resource="patients"
      addText="Add Patient"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
