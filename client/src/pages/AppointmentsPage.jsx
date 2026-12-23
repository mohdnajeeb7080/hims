import React from 'react';
import DataPage from '../DataPage.jsx';

export default function AppointmentsPage(props) {
  const fields = [
    { name: 'patient_name', label: 'Patient', type: 'patient', required: true },
    { name: 'doctor', label: 'Doctor', hideForDoctor: true },
    { name: 'appt_date', label: 'Date', type: 'date' },
    { name: 'appt_time', label: 'Time', type: 'time' },
    { name: 'fee', label: 'Fee', type: 'number', money: true, hint: 'empty = doctor fee' },
    { name: 'status', label: 'Status', type: 'select', options: ['Booked', 'Completed', 'Cancelled'] },
  ];

  return (
    <DataPage
      resource="appointments"
      addText="Book Appointment"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
