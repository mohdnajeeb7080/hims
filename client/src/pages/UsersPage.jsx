import React, { useState, useEffect } from 'react';
import { callApi, formatMoney, roleNames } from '../api.js';
import PasswordInput from '../components/PasswordInput.jsx';

export default function UsersPage(props) {
  const [users, setUsers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const [role, setRole] = useState('doctor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [fee, setFee] = useState('');
  const [patientId, setPatientId] = useState('');

  function loadUsers() {
    callApi('/users').then(setUsers).catch(function (e) { setError(e.message); });
  }

  useEffect(function () {
    loadUsers();
    callApi('/patients').then(setPatients).catch(function () {});
  }, []);

  async function createLogin(event) {
    event.preventDefault();
    setError('');
    try {
      await callApi('/users', 'POST', {
        role: role, name: name, email: email, password: password,
        specialty: specialty, fee: fee, patient_id: patientId,
      });
      setShowForm(false);
      setName(''); setEmail(''); setPassword(''); setSpecialty(''); setFee(''); setPatientId('');
      loadUsers();
    } catch (e) {
      setError(e.message);
    }
  }

  async function removeLogin(id) {
    if (!window.confirm('Remove this login?')) return;
    await callApi('/users/' + id, 'DELETE');
    loadUsers();
  }

  return (
    <div>
      <div className="pagehead">
        <div>
          <h2>{props.menuTitle}</h2>
          <p className="sub">Create logins for doctors, administration, medical store and patients</p>
        </div>
        <button className="btn" onClick={function () { setError(''); setShowForm(true); }}>+ Add login</button>
      </div>
      {error && !showForm && <p className="error">{error}</p>}

      <div className="panel nopad">
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Fee</th><th>Patient</th><th>Action</th></tr>
            </thead>
            <tbody>
              {users.map(function (u) {
                return (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{roleNames[u.role]}</td>
                    <td>{u.specialty || '-'}</td>
                    <td>{u.role === 'doctor' ? formatMoney(u.fee) : '-'}</td>
                    <td>{u.patient_name || '-'}</td>
                    <td>{u.role !== 'hospital_admin' && <button className="link red" onClick={function () { removeLogin(u.id); }}>Remove</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="overlay" onClick={function () { setShowForm(false); }}>
          <form className="modal" onClick={function (e) { e.stopPropagation(); }} onSubmit={createLogin}>
            <h3>Add login</h3>
            <div className="formgrid">
              <label>Role
                <select value={role} onChange={function (e) { setRole(e.target.value); }}>
                  <option value="doctor">Doctor</option>
                  <option value="manager">Administration (manager)</option>
                  <option value="pharmacy">Medical store</option>
                  <option value="patient">Patient</option>
                </select>
              </label>
              <label>Name<input required value={name} onChange={function (e) { setName(e.target.value); }} /></label>
              <label>Email<input type="email" required value={email} onChange={function (e) { setEmail(e.target.value); }} /></label>
              <label>Password<PasswordInput value={password} onChange={function (e) { setPassword(e.target.value); }} /></label>

              {role === 'doctor' && (
                <label>Department<input value={specialty} placeholder="e.g. Cardiology" onChange={function (e) { setSpecialty(e.target.value); }} /></label>
              )}
              {role === 'doctor' && (
                <label>Consultation fee<input type="number" value={fee} onChange={function (e) { setFee(e.target.value); }} /></label>
              )}
              {role === 'patient' && (
                <label>Patient record
                  <select required value={patientId} onChange={function (e) { setPatientId(e.target.value); }}>
                    <option value="">Select patient...</option>
                    {patients.map(function (p) { return <option key={p.id} value={p.id}>{p.name}</option>; })}
                  </select>
                </label>
              )}
            </div>
            <p className="hint">A doctor's name must match the name used in appointments, for example "Dr. Mehta".</p>
            {error && <p className="error">{error}</p>}
            <div className="modalbtns">
              <button type="button" className="btn ghost" onClick={function () { setShowForm(false); }}>Cancel</button>
              <button className="btn">Create login</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
