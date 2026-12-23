import React from 'react';
import Card from '../components/Card.jsx';
import Hero from '../components/Hero.jsx';
import Status from '../components/Status.jsx';
import SimpleTable from '../components/SimpleTable.jsx';
import { BarChart, LineChart, StatusBars } from '../components/Charts.jsx';
import { formatMoney } from '../api.js';

export default function AdminDashboard(props) {
  const d = props.d;
  const c = d.cards;
  const cureRate = c.patients > 0 ? Math.round((c.cured / c.patients) * 100) : 0;

  return (
    <div>
      <Hero title={<>{props.analytics ? 'Reports & analytics' : 'Dashboard'}</>} text={<>Overview of the whole hospital</>} />

      <div className="cards">
        <Card label="Total patients" value={c.patients} />
        <Card label="Cured patients" value={c.cured} note={cureRate + '% cure rate'} color="green" />
        <Card label="Admitted now" value={c.admitted} color="orange" />
        <Card label="Upcoming appointments" value={c.appointments} />
        <Card label="Revenue (paid)" value={formatMoney(c.revenue)} color="green" />
        <Card label="Pending payments" value={formatMoney(c.pending)} color="red" />
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Revenue - last 6 months</h3>
          <BarChart data={d.revenueByMonth} />
        </div>
        <div className="panel">
          <h3>Patients - incoming and cured</h3>
          <LineChart data={d.patientsByMonth} data2={d.curedByMonth} name1="New patients" name2="Cured" />
        </div>
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Patient status</h3>
          <StatusBars status={d.status} />
        </div>
        <div className="panel">
          <h3>Recent patients</h3>
          <SimpleTable
            columns={[
              { title: 'Name', key: 'name' },
              { title: 'Age', key: 'age' },
              { title: 'Status', key: 'status', show: function (v) { return <Status value={v} />; } },
              { title: 'Date', key: 'reg_date' },
            ]}
            rows={d.recent}
            empty="No patients yet"
          />
        </div>
      </div>

      {c.lowStock > 0 && <p className="note">{c.lowStock} medicine(s) are running low on stock.</p>}
    </div>
  );
}
