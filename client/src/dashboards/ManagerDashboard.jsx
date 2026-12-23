import React from 'react';
import Card from '../components/Card.jsx';
import Hero from '../components/Hero.jsx';
import SimpleTable from '../components/SimpleTable.jsx';
import { BarChart } from '../components/Charts.jsx';
import { formatMoney } from '../api.js';

function showTime(value) {
  return String(value || '').slice(0, 5);
}

export default function ManagerDashboard(props) {
  const d = props.d;
  const c = d.cards;

  return (
    <div>
      <Hero title={<>Administration</>} text={<>Doctor payments, appointments and hospital income</>} />

      <div className="cards">
        <Card label="Revenue collected" value={formatMoney(c.revenue)} color="green" />
        <Card label="Pending payments" value={formatMoney(c.pending)} color="red" />
        <Card label="Doctor earnings (total)" value={formatMoney(c.paidToDoctors)} />
        <Card label="Doctors" value={c.doctors} />
        <Card label="Appointments today" value={c.today} color="orange" />
      </div>

      <div className="panel">
        <h3>Doctor earnings</h3>
        <SimpleTable
          columns={[
            { title: 'Doctor', key: 'name' },
            { title: 'Department', key: 'specialty' },
            { title: 'Fee', key: 'fee', show: formatMoney },
            { title: 'Appointments', key: 'appointments' },
            { title: 'Completed', key: 'completed' },
            { title: 'OPD visits', key: 'opd_visits' },
            { title: 'Total earned', key: 'earned', show: function (v) { return <b>{formatMoney(v)}</b>; } },
          ]}
          rows={d.doctors}
        />
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Revenue - last 6 months</h3>
          <BarChart data={d.revenueByMonth} />
        </div>
        <div className="panel">
          <h3>Upcoming appointments</h3>
          <SimpleTable
            columns={[
              { title: 'Patient', key: 'patient_name' },
              { title: 'Doctor', key: 'doctor' },
              { title: 'Date', key: 'appt_date' },
              { title: 'Time', key: 'appt_time', show: showTime },
              { title: 'Fee', key: 'fee', show: formatMoney },
            ]}
            rows={d.upcoming}
          />
        </div>
      </div>
    </div>
  );
}
