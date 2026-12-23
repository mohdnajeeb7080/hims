import React, { useState, useEffect } from 'react';
import { callApi, formatMoney } from './api.js';
import Status from './components/Status.jsx';

export default function DataPage(props) {
  const fields = props.fields;
  const role = props.user.role;

  const [rows, setRows] = useState([]);
  const [patients, setPatients] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const formFields = fields.filter(function (f) { return !(f.hideForDoctor && role === 'doctor'); });

  function loadRows() {
    callApi('/' + props.resource).then(setRows).catch(function (e) { setError(e.message); });
  }

  useEffect(function () {
    loadRows();
    if (props.canEdit) {
      callApi('/patients').then(setPatients).catch(function () {});
      callApi('/medicines').then(setMedicines).catch(function () {});
    }
  }, []);

  function showValue(field, value) {
    if (value === null || value === undefined || value === '') return '-';
    if (field.money) return formatMoney(value);
    if (field.name === 'appt_time') return String(value).slice(0, 5);
    if (field.name === 'status') return <Status value={value} />;
    return String(value);
  }

  function getOptions(field) {
    if (role === 'doctor' && field.doctorOptions) return field.doctorOptions;
    return field.options;
  }

  function openAdd() {
    const values = {};
    for (const f of formFields) {
      values[f.name] = '';
      if (f.type === 'select') values[f.name] = getOptions(f)[0];
      if (f.type === 'date' && f.name !== 'discharge_date' && f.name !== 'expiry') {
        values[f.name] = new Date().toISOString().slice(0, 10);
      }
    }
    setError('');
    setForm({ id: null, values: values });
  }

  function openEdit(row) {
    const values = {};
    for (const f of formFields) {
      let v = row[f.name];
      if (v === null || v === undefined) v = '';
      if (f.name === 'appt_time') v = String(v).slice(0, 5);
      values[f.name] = v;
    }
    setError('');
    setForm({ id: row.id, values: values });
  }

  function changeValue(name, newValue) {
    const values = { ...form.values, [name]: newValue };
    setForm({ id: form.id, values: values });
  }

  async function saveForm(event) {
    event.preventDefault();
    setError('');
    try {
      if (form.id) {
        await callApi('/' + props.resource + '/' + form.id, 'PUT', form.values);
      } else {
        await callApi('/' + props.resource, 'POST', form.values);
      }
      setForm(null);
      loadRows();
    } catch (e) {
      setError(e.message);
    }
  }

  async function deleteRow(id) {
    if (!window.confirm('Delete this record?')) return;
    await callApi('/' + props.resource + '/' + id, 'DELETE');
    loadRows();
  }

  const shownRows = rows.filter(function (row) {
    return Object.values(row).join(' ').toLowerCase().includes(search.toLowerCase());
  });

  const showActionColumn = props.canEdit || props.rowButtons;

  return (
    <div>
      <div className="pagehead">
        <div>
          <h2>{props.menuTitle}</h2>
          <p className="sub">{props.canEdit ? 'Add, change or remove records' : 'View only'}</p>
        </div>
        <div className="tools">
          <input className="search" placeholder="Search..." value={search} onChange={function (e) { setSearch(e.target.value); }} />
          {props.canEdit && <button className="btn" onClick={openAdd}>+ {props.addText}</button>}
        </div>
      </div>
      {error && !form && <p className="error">{error}</p>}

      <div className="panel nopad">
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                {fields.map(function (f) { return <th key={f.name}>{f.label}</th>; })}
                {showActionColumn && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {shownRows.map(function (row, index) {
                return (
                  <tr key={row.id}>
                    <td>{index + 1}</td>
                    {fields.map(function (f) { return <td key={f.name}>{showValue(f, row[f.name])}</td>; })}
                    {showActionColumn && (
                      <td className="actions">
                        {props.canEdit && <button className="link" onClick={function () { openEdit(row); }}>Edit</button>}
                        {props.canEdit && <button className="link red" onClick={function () { deleteRow(row.id); }}>Delete</button>}
                        {props.rowButtons && props.rowButtons(row, loadRows, setError)}
                      </td>
                    )}
                  </tr>
                );
              })}
              {shownRows.length === 0 && (
                <tr><td colSpan={fields.length + 2} className="muted center">No records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <div className="overlay" onClick={function () { setForm(null); }}>
          <form className="modal" onClick={function (e) { e.stopPropagation(); }} onSubmit={saveForm}>
            <h3>{form.id ? 'Edit record' : props.addText}</h3>
            <div className="formgrid">
              {formFields.map(function (f) {
                return (
                  <label key={f.name}>
                    {f.label}{f.required && ' *'}
                    {f.type === 'select' ? (
                      <select value={form.values[f.name]} onChange={function (e) { changeValue(f.name, e.target.value); }}>
                        {getOptions(f).map(function (o) { return <option key={o}>{o}</option>; })}
                      </select>
                    ) : (
                      <input
                        type={f.type === 'patient' || f.type === 'medicine' ? 'text' : f.type || 'text'}
                        list={f.type === 'patient' ? 'patientlist' : f.type === 'medicine' ? 'medicinelist' : undefined}
                        required={f.required}
                        placeholder={f.hint || ''}
                        step={f.type === 'number' ? 'any' : undefined}
                        value={form.values[f.name]}
                        onChange={function (e) { changeValue(f.name, e.target.value); }}
                      />
                    )}
                  </label>
                );
              })}
            </div>
            <datalist id="patientlist">{patients.map(function (p) { return <option key={p.id} value={p.name} />; })}</datalist>
            <datalist id="medicinelist">{medicines.map(function (m) { return <option key={m.id} value={m.name} />; })}</datalist>

            {error && <p className="error">{error}</p>}
            <div className="modalbtns">
              <button type="button" className="btn ghost" onClick={function () { setForm(null); }}>Cancel</button>
              <button className="btn">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
