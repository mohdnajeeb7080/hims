import React from 'react';
import { useApi } from '../api.js';
import SuperAdminDashboard from './SuperAdminDashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import ManagerDashboard from './ManagerDashboard.jsx';
import DoctorDashboard from './DoctorDashboard.jsx';
import PharmacyDashboard from './PharmacyDashboard.jsx';
import PatientDashboard from './PatientDashboard.jsx';

export default function Dashboard(props) {
  const { data, error } = useApi('/dashboard' + (props.analytics ? '?view=analytics' : ''));

  if (error) return <p className="error">{error}</p>;
  if (data === null) return <p className="muted">Loading...</p>;

  if (data.role === 'super_admin') return <SuperAdminDashboard d={data} />;
  if (data.role === 'manager') return <ManagerDashboard d={data} />;
  if (data.role === 'doctor') return <DoctorDashboard d={data} user={props.user} />;
  if (data.role === 'pharmacy') return <PharmacyDashboard d={data} />;
  if (data.role === 'patient') return <PatientDashboard d={data} />;
  return <AdminDashboard d={data} analytics={props.analytics} />;
}
