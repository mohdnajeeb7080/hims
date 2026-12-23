import React from 'react';
import Card from '../components/Card.jsx';
import Hero from '../components/Hero.jsx';
import SimpleTable from '../components/SimpleTable.jsx';
import { formatMoney } from '../api.js';

export default function SuperAdminDashboard(props) {
  const hospitals = props.d.hospitals;

  let totalPatients = 0;
  let totalRevenue = 0;
  for (const h of hospitals) {
    totalPatients += h.patients;
    totalRevenue += h.revenue;
  }

  return (
    <div>
      <Hero title="Platform overview" text="All hospitals using HIMS" />
      <div className="cards">
        <Card label="Hospitals" value={hospitals.length} />
        <Card label="Total patients" value={totalPatients} />
        <Card label="Total revenue" value={formatMoney(totalRevenue)} color="green" />
      </div>
      <div className="panel">
        <h3>All hospitals</h3>
        <SimpleTable
          columns={[
            { title: 'ID', key: 'id' },
            { title: 'Hospital', key: 'name' },
            { title: 'Patients', key: 'patients' },
            { title: 'Revenue', key: 'revenue', show: formatMoney },
          ]}
          rows={hospitals}
        />
      </div>
    </div>
  );
}
