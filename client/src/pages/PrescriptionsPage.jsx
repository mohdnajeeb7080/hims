import React from 'react';
import DataPage from '../DataPage.jsx';
import { callApi } from '../api.js';

export default function PrescriptionsPage(props) {
  const role = props.user.role;

  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'doctor', label: 'Doctor', hideForDoctor: true },
    { name: 'medicine', label: 'Medicine', type: 'medicine', required: true },
    { name: 'dosage', label: 'Dosage' },
    { name: 'quantity', label: 'Quantity', type: 'number' },
    { name: 'notes', label: 'Notes' },
    { name: 'presc_date', label: 'Date', type: 'date' },
    {
      name: 'status', label: 'Status', type: 'select',
      options: ['Awaiting Authorization', 'Authorized', 'Dispensed', 'Rejected'],
      doctorOptions: ['Awaiting Authorization', 'Authorized'],
    },
  ];

  let rowButtons = null;
  if (role === 'pharmacy' || role === 'hospital_admin') {
    rowButtons = function (row, reload, showError) {
      async function changeStatus(newStatus) {
        showError('');
        try {
          await callApi('/prescriptions/' + row.id + '/status', 'PATCH', { status: newStatus });
          reload();
        } catch (e) {
          showError(e.message);
        }
      }
      const notFinished = row.status === 'Authorized' || row.status === 'Awaiting Authorization';
      return (
        <span>
          {row.status === 'Authorized' && <button className="link" onClick={function () { changeStatus('Dispensed'); }}>Give medicine</button>}
          {row.status === 'Awaiting Authorization' && <span className="muted small">Doctor has not approved</span>}
          {notFinished && <button className="link red" onClick={function () { changeStatus('Rejected'); }}>Reject</button>}
        </span>
      );
    };
  }

  return (
    <DataPage
      resource="prescriptions"
      addText="Write Prescription"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
      rowButtons={rowButtons}
    />
  );
}
