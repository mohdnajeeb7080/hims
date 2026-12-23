import React, { useState, useEffect } from 'react';
import { callApi, formatMoney } from '../api.js';
import Status from '../components/Status.jsx';
import SimpleTable from '../components/SimpleTable.jsx';

function showStatus(value) {
  return <Status value={value} />;
}

export default function PatientFile(props) {
  const isPatient = props.user.role === 'patient';

  const [patientList, setPatientList] = useState([]);
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  useEffect(function () {
    if (!isPatient) {
      callApi('/patients').then(setPatientList).catch(function (e) { setError(e.message); });
    }
  }, []);

  useEffect(function () {
    if (!isPatient && name === '') { setFile(null); return; }
    const path = isPatient ? '/patient-file' : '/patient-file?name=' + encodeURIComponent(name);
    callApi(path).then(setFile).catch(function (e) { setError(e.message); });
  }, [name]);

  const p = file ? file.patient : null;

  return (
    <div>
      <div className="pagehead">
        <div>
          <h2>{props.menuTitle}</h2>
          <p className="sub">{isPatient ? 'Your history, reports and medicines' : 'Choose a patient to see the full file'}</p>
        </div>
        {!isPatient && (
          <div className="tools">
            <select className="search wide" value={name} onChange={function (e) { setName(e.target.value); }}>
              <option value="">Select patient...</option>
              {patientList.map(function (x) { return <option key={x.id} value={x.name}>{x.name}</option>; })}
            </select>
          </div>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      {!p && <p className="muted">{isPatient ? 'No patient file linked to this login.' : 'No patient selected.'}</p>}

      {p && (
        <div>
          <div className="panel profile">
            <div className="avatar">{p.name.slice(0, 1)}</div>
            <div>
              <h3 className="pname">{p.name}</h3>
              <div className="pmeta">
                <span>Age: {p.age || '-'}</span>
                <span>Gender: {p.gender || '-'}</span>
                <span>Blood group: {p.blood_group || '-'}</span>
                <span>Phone: {p.phone || '-'}</span>
                <span>Status: <Status value={p.status} /></span>
              </div>
            </div>
          </div>

          <div className="panel">
            <h3>Medical history</h3>
            <SimpleTable
              columns={[
                { title: 'Date', key: 'visit_date' }, { title: 'Doctor', key: 'doctor' },
                { title: 'Diagnosis', key: 'diagnosis' }, { title: 'Treatment', key: 'treatment' },
              ]}
              rows={file.records} empty="No history yet"
            />
          </div>

          <div className="panel">
            <h3>Reports (CT scan, ultrasound, X-ray...)</h3>
            <SimpleTable
              columns={[
                { title: 'Report date', key: 'report_date' }, { title: 'Type', key: 'report_type' },
                { title: 'Doctor', key: 'doctor' }, { title: 'Findings', key: 'findings' },
                { title: 'Status', key: 'status', show: showStatus },
              ]}
              rows={file.reports} empty="No reports yet"
            />
          </div>

          <div className="panel">
            <h3>Prescriptions</h3>
            <SimpleTable
              columns={[
                { title: 'Date', key: 'presc_date' }, { title: 'Medicine', key: 'medicine' },
                { title: 'Dosage', key: 'dosage' }, { title: 'Qty', key: 'quantity' },
                { title: 'Doctor', key: 'doctor' }, { title: 'Status', key: 'status', show: showStatus },
              ]}
              rows={file.prescriptions} empty="No prescriptions"
            />
          </div>

          <div className="grid2">
            <div className="panel">
              <h3>Lab tests</h3>
              <SimpleTable
                columns={[
                  { title: 'Date', key: 'test_date' }, { title: 'Test', key: 'test_name' },
                  { title: 'Result', key: 'result' }, { title: 'Status', key: 'status', show: showStatus },
                ]}
                rows={file.lab_tests} empty="No lab tests"
              />
            </div>
            <div className="panel">
              <h3>Appointments</h3>
              <SimpleTable
                columns={[
                  { title: 'Date', key: 'appt_date' }, { title: 'Doctor', key: 'doctor' },
                  { title: 'Status', key: 'status', show: showStatus },
                ]}
                rows={file.appointments} empty="No appointments"
              />
            </div>
          </div>

          {isPatient && (
            <div className="panel">
              <h3>Bills</h3>
              <SimpleTable
                columns={[
                  { title: 'Date', key: 'bill_date' }, { title: 'Description', key: 'description' },
                  { title: 'Amount', key: 'amount', show: formatMoney }, { title: 'Status', key: 'status', show: showStatus },
                ]}
                rows={file.bills} empty="No bills"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
