import React, { useState, useEffect } from 'react';
import { menuItems } from './menu.js';
import { roleNames } from './api.js';

import Login from './Login.jsx';
import ThemeSwitch from './components/ThemeSwitch.jsx';
import Footer from './components/Footer.jsx';
import Dashboard from './dashboards/Dashboard.jsx';
import PatientFile from './pages/PatientFile.jsx';
import UsersPage from './pages/UsersPage.jsx';
import Icon from './components/Icon.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import AppointmentsPage from './pages/AppointmentsPage.jsx';
import RecordsPage from './pages/RecordsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import PrescriptionsPage from './pages/PrescriptionsPage.jsx';
import OpdPage from './pages/OpdPage.jsx';
import AdmissionsPage from './pages/AdmissionsPage.jsx';
import LabPage from './pages/LabPage.jsx';
import BillsPage from './pages/BillsPage.jsx';
import MedicinesPage from './pages/MedicinesPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';

const pages = {
  dashboard: Dashboard,
  analytics: Dashboard,
  patientfile: PatientFile,
  users: UsersPage,
  patients: PatientsPage,
  appointments: AppointmentsPage,
  records: RecordsPage,
  reports: ReportsPage,
  prescriptions: PrescriptionsPage,
  opd: OpdPage,
  admissions: AdmissionsPage,
  lab_tests: LabPage,
  bills: BillsPage,
  medicines: MedicinesPage,
  inventory: InventoryPage,
};

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('hims_user') || 'null'));
  const [theme, setTheme] = useState(localStorage.getItem('hims_theme') || 'white');
  const [currentKey, setCurrentKey] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(function () {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hims_theme', theme);
  }, [theme]);

  useEffect(function () {
    if (user) document.documentElement.setAttribute('data-role', user.role);
    else document.documentElement.removeAttribute('data-role');
  }, [user]);

  function onLogin(result) {
    localStorage.setItem('hims_token', result.token);
    localStorage.setItem('hims_user', JSON.stringify(result.user));
    setUser(result.user);
    setCurrentKey('dashboard');
  }

  function logout() {
    localStorage.removeItem('hims_token');
    localStorage.removeItem('hims_user');
    setUser(null);
  }

  if (user === null) {
    return <Login onLogin={onLogin} theme={theme} setTheme={setTheme} />;
  }

  const myMenu = menuItems.filter(function (item) { return item.roles.includes(user.role); });
  let currentItem = myMenu.find(function (item) { return item.key === currentKey; });
  if (!currentItem) currentItem = myMenu[0];

  function menuName(item) {
    if (item.labelFor && item.labelFor[user.role]) return item.labelFor[user.role];
    return item.label;
  }

  const Page = pages[currentItem.key];
  const canEdit = currentItem.editRoles.includes(user.role);

  return (
    <div className="app">
      <aside className={'sidebar' + (menuOpen ? ' open' : '')}>
        <div className="logo"><span className="plus"><Icon name="cross" size={16} /></span> HIMS</div>
        <div className="portal">{roleNames[user.role]} portal</div>
        <nav>
          {myMenu.map(function (item) {
            return (
              <button
                key={item.key}
                className={item.key === currentItem.key ? 'on' : ''}
                onClick={function () { setCurrentKey(item.key); setMenuOpen(false); }}
              >
                <Icon name={item.icon} size={19} /><span>{menuName(item)}</span>
              </button>
            );
          })}
        </nav>
      </aside>
      {menuOpen && <div className="backdrop" onClick={function () { setMenuOpen(false); }} />}

      <div className="main">
        <header className="topbar">
          <button className="burger" onClick={function () { setMenuOpen(!menuOpen); }}>☰</button>
          <div className="who">{roleNames[user.role]}</div>
          <div className="right">
            <ThemeSwitch theme={theme} setTheme={setTheme} />
            <span className="uname">{user.name}</span>
            <button className="themebtn" onClick={logout}>Logout</button>
          </div>
        </header>

        <main className="content">
          <Page key={currentItem.key} user={user} canEdit={canEdit} menuTitle={menuName(currentItem)} analytics={currentItem.key === 'analytics'} />
        </main>

        <Footer mode="app" onNavigate={function (key) { setCurrentKey(key); window.scrollTo(0, 0); }} />
      </div>
    </div>
  );
}
