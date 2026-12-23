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

export default function PatientDashboard(props) {
  const d = props.d;
  const c = d.cards;

  return (
    <div>
      <Hero title={<>Hello, {d.name}</>} text={<>Your appointments, reports and medicines in one place</>} />

      <div className="cards">
        <Card label="Next appointment" value={c.nextVisit || 'None'} color="orange" />
        <Card label="My reports" value={c.reports} />
        <Card label="Active medicines" value={c.activeMeds} />
        <Card label="Bill due" value={formatMoney(c.due)} color={c.due > 0 ? 'red' : 'green'} />
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Upcoming appointments</h3>
          <SimpleTable
            columns={[
              { title: 'Doctor', key: 'doctor' },
              { title: 'Date', key: 'appt_date' },
              { title: 'Time', key: 'appt_time', show: showTime },
              { title: 'Status', key: 'status', show: showStatus },
            ]}
            rows={d.upcoming}
            empty="No appointments booked"
          />
        </div>
        <div className="panel">
          <h3>My latest reports</h3>
          <SimpleTable
            columns={[
              { title: 'Report', key: 'report_type' },
              { title: 'Doctor', key: 'doctor' },
              { title: 'Date', key: 'report_date' },
              { title: 'Status', key: 'status', show: showStatus },
            ]}
            rows={d.reports}
            empty="No reports yet"
          />
        </div>
      </div>

      <div className="panel">
        <h3>My medicines</h3>
        <SimpleTable
          columns={[
            { title: 'Medicine', key: 'medicine' },
            { title: 'Dosage', key: 'dosage' },
            { title: 'Doctor', key: 'doctor' },
            { title: 'Status', key: 'status', show: showStatus },
          ]}
          rows={d.prescriptions}
          empty="No medicines"
        />
      </div>
    </div>
  );
}
