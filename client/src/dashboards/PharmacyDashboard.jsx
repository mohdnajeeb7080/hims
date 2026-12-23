import React from 'react';
import Card from '../components/Card.jsx';
import Hero from '../components/Hero.jsx';
import SimpleTable from '../components/SimpleTable.jsx';

export default function PharmacyDashboard(props) {
  const d = props.d;
  const c = d.cards;

  function showEnough(value, row) {
    if (row.needed > row.stock) return <span className="badge b-Rejected">Short</span>;
    return <span className="badge b-Ready">OK</span>;
  }

  function showApproval(value) {
    if (value === 'Authorized') return <span className="badge b-Authorized">Authorized</span>;
    return <span className="badge b-AwaitingAuthorization">Not yet</span>;
  }

  return (
    <div>
      <Hero title={<>Medical store</>} text={<>Stock, required medicines and doctor prescriptions</>} />

      <div className="cards">
        <Card label="Medicines in stock list" value={c.medicines} />
        <Card label="Low stock" value={c.lowStock} color="red" />
        <Card label="Ready to give" value={c.ready} color="green" />
        <Card label="Waiting for doctor" value={c.waiting} color="orange" />
        <Card label="Expiring in 90 days" value={c.expiring} color="orange" />
      </div>

      <div className="grid2">
        <div className="panel">
          <h3>Low stock - need to order</h3>
          <SimpleTable
            columns={[
              { title: 'Medicine', key: 'name' },
              { title: 'Category', key: 'category' },
              { title: 'Stock left', key: 'stock', show: function (v) { return <b className="red">{v}</b>; } },
            ]}
            rows={d.low}
            empty="Stock is fine"
          />
        </div>
        <div className="panel">
          <h3>Medicines required by prescriptions</h3>
          <SimpleTable
            columns={[
              { title: 'Medicine', key: 'medicine' },
              { title: 'Needed', key: 'needed' },
              { title: 'In stock', key: 'stock' },
              { title: 'Enough?', key: 'needed', show: showEnough },
            ]}
            rows={d.required}
            empty="No pending prescriptions"
          />
        </div>
      </div>

      <div className="panel">
        <h3>Prescription queue</h3>
        <SimpleTable
          columns={[
            { title: 'Patient', key: 'patient_name' },
            { title: 'Doctor', key: 'doctor' },
            { title: 'Medicine', key: 'medicine' },
            { title: 'Qty', key: 'quantity' },
            { title: 'Doctor authorization', key: 'status', show: showApproval },
          ]}
          rows={d.queue}
          empty="Queue is empty"
        />
        <p className="hint">Open Prescription Queue in the menu to give or reject a medicine.</p>
      </div>
    </div>
  );
}
