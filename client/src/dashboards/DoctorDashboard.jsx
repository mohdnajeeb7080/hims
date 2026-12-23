import React from 'react';
import Card from '../components/Card.jsx';
import Hero from '../components/Hero.jsx';
import Status from '../components/Status.jsx';
import SimpleTable from '../components/SimpleTable.jsx';
import { formatMoney } from '../api.js';

function showTime(value) {
  return String(value || '').slice(0, 5);
}
function showStatus(value) {
  return <Status value={value} />;
}

export default function DoctorDashboard(props) {
  const d = props.d;
  const c = d.cards;

  return (
    <div>
      <Hero title={<>Welcome, {props.user.name}</>} text={<>{props.user.specialty || 'Doctor'} - your patients and work</>} />

      <div className="cards">
        <Card label="My patients" value={c.patients} />
        <Card label="Appointments today" value={c.today} color="orange" />
        <Card label="Reports I added" value={c.reports} />
        <Card label="Prescriptions" value={c.prescriptions} />
        <Card label="Waiting for my approval" value={c.toAuthorize} color="red" />
        <Card label="My earnings" value={formatMoney(c.earned)} color="green" />
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Upcoming appointments</h3>
          <SimpleTable
            columns={[
              { title: 'Patient', key: 'patient_name' },
              { title: 'Date', key: 'appt_date' },
              { title: 'Time', key: 'appt_time', show: showTime },
              { title: 'Status', key: 'status', show: showStatus },
            ]}
            rows={d.upcoming}
            empty="No appointments"
          />
        </div>
        <div className="panel">
          <h3>Recent reports</h3>
          <SimpleTable
            columns={[
              { title: 'Patient', key: 'patient_name' },
              { title: 'Report', key: 'report_type' },
              { title: 'Date', key: 'report_date' },
              { title: 'Status', key: 'status', show: showStatus },
            ]}
            rows={d.reports}
            empty="No reports yet"
          />
        </div>
      </div>

      <div className="panel">
        <h3>Prescriptions waiting for my authorization</h3>
        <SimpleTable
          columns={[
            { title: 'Patient', key: 'patient_name' },
            { title: 'Medicine', key: 'medicine' },
            { title: 'Qty', key: 'quantity' },
            { title: 'Date', key: 'presc_date' },
          ]}
          rows={d.toAuthorize}
          empty="Nothing waiting"
        />
        <p className="hint">Open Prescriptions in the menu and change the status to Authorized so the medical store can give the medicine.</p>
      </div>
    </div>
  );
}
