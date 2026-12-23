import React, { useState } from 'react';
import PasswordInput from './components/PasswordInput.jsx';
import ThemeSwitch from './components/ThemeSwitch.jsx';
import Icon from './components/Icon.jsx';
import Footer from './components/Footer.jsx';
import { postPublic, isHosted } from './api.js';

const roleChoices = [
  { key: 'hospital_admin', title: 'Hospital Admin', text: 'Manage the whole hospital', icon: 'building' },
  { key: 'manager', title: 'Administration', text: 'Doctor payments, billing, appointments', icon: 'chart' },
  { key: 'doctor', title: 'Doctor', text: 'Patients, history, reports, prescriptions', icon: 'stethoscope' },
  { key: 'pharmacy', title: 'Medical Store', text: 'Medicine stock and prescriptions', icon: 'store' },
  { key: 'patient', title: 'Patient', text: 'Your health file, reports and bills', icon: 'heart' },
  { key: 'super_admin', title: 'Platform Admin', text: 'Control all hospitals', icon: 'crown' },
];

const sampleLogins = {
  hospital_admin: { email: 'admin@citycare.com', password: 'hospital123' },
  manager: { email: 'manager@citycare.com', password: 'manager123' },
  doctor: { email: 'iyer@citycare.com', password: 'doctor123' },
  pharmacy: { email: 'pharmacy@citycare.com', password: 'pharmacy123' },
  patient: { email: 'rahul@citycare.com', password: 'patient123' },
  super_admin: { email: 'superadmin@hims.com', password: 'admin123' },
};

export default function Login(props) {
  const [chosen, setChosen] = useState(null);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [hospital, setHospital] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const chosenRole = roleChoices.find(function (r) { return r.key === chosen; });

  function chooseRole(key) {
    setChosen(key);
    setMode('login');
    setError('');
    document.documentElement.setAttribute('data-role', key);
  }

  function goBack() {
    setChosen(null);
    setError('');
    document.documentElement.removeAttribute('data-role');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await postPublic('/' + mode, { name: name, hospital: hospital, email: email, password: password, role: chosen });
      props.onLogin(data);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="publicsite" id="top">
      <header className="publicnav">
        <div className="logo"><span className="plus"><Icon name="cross" size={16} /></span> HIMS</div>
        <nav className="navlinks">
          <a href="#top">Home</a>
          <a href="#portals">Login</a>
          <a href="#about">About</a>
        </nav>
        <ThemeSwitch theme={props.theme} setTheme={props.setTheme} />
      </header>

    <div className="loginpage">
      <section className="loginleft">
        <div className="logo big"><span className="plus"><Icon name="cross" size={16} /></span> HIMS</div>
        <h1>Hospital Information<br />Management System</h1>
        <p className="lead">Sign in to your portal</p>
        <svg className="ecg" viewBox="0 0 600 80">
          <path d="M0 40 H110 L130 40 L148 8 L170 72 L190 40 H300 L320 40 L338 4 L364 76 L384 40 H600" />
        </svg>
      </section>

      <section className="loginright" id="portals">
        <div className="loginbox">
          {chosen === null ? (
            <div>
              <h2>Welcome</h2>
              <p className="sub">Who are you? Choose to continue.</p>
              <div className="rolegrid">
                {roleChoices.map(function (r) {
                  return (
                    <button key={r.key} className={'rolecard role-' + r.key} onClick={function () { chooseRole(r.key); }}>
                      <span className="roleicon"><Icon name={r.icon} size={22} /></span>
                      <span className="roletext"><b>{r.title}</b><small>{r.text}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <button className="link back" onClick={goBack}>← Change role</button>
              <div className="chosen"><span className="roleicon"><Icon name={chosenRole.icon} size={22} /></span><h2>{chosenRole.title}</h2></div>
              <p className="sub">{mode === 'login' ? 'Login to your portal' : 'Register your hospital'}</p>

              <form onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <div>
                    <label>Your name<input required value={name} onChange={function (e) { setName(e.target.value); }} /></label>
                    <label>Hospital name<input required value={hospital} onChange={function (e) { setHospital(e.target.value); }} /></label>
                  </div>
                )}
                <label>Email<input type="email" required value={email} onChange={function (e) { setEmail(e.target.value); }} /></label>
                <label>Password<PasswordInput value={password} onChange={function (e) { setPassword(e.target.value); }} /></label>
                {error && <p className="error">{error}</p>}
                <button className="btn full" disabled={busy}>
                  {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
                </button>
              </form>

              {isHosted && mode === 'login' && sampleLogins[chosen] && (
                <div className="samplebox">
                  <span>Sample login: <b>{sampleLogins[chosen].email}</b> / <b>{sampleLogins[chosen].password}</b></span>
                  <button type="button" className="link" onClick={function () { setEmail(sampleLogins[chosen].email); setPassword(sampleLogins[chosen].password); }}>Use it</button>
                </div>
              )}

              {chosen === 'hospital_admin' && (
                <p className="hint center">
                  {mode === 'login' ? 'New hospital? ' : 'Already registered? '}
                  <button className="link" onClick={function () { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
                    {mode === 'login' ? 'Register here' : 'Login here'}
                  </button>
                </p>
              )}
              {chosen !== 'hospital_admin' && chosen !== 'super_admin' && (
                <p className="hint center">Use the login given to you by your hospital.</p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>

      <Footer mode="public" />
    </div>
  );
}
