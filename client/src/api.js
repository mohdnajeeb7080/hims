import { useState, useEffect } from 'react';

export const isHosted = import.meta.env.VITE_STATIC === 'true';

export async function callApi(path, method = 'GET', body) {
  if (isHosted) {
    const local = await import('./localApi.js');
    return local.localCall(path, method, body);
  }
  const token = localStorage.getItem('hims_token');
  const response = await fetch('/api' + path, {
    method: method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(function () { return {}; });

  if (response.status === 401) {
    localStorage.removeItem('hims_token');
    localStorage.removeItem('hims_user');
    window.location.reload();
  }
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export async function postPublic(path, body) {
  if (isHosted) {
    const local = await import('./localApi.js');
    return local.localCall(path, 'POST', body);
  }
  const response = await fetch('/api' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(function () { return {}; });
  if (!response.ok) throw new Error(data.error || 'Could not connect to the server');
  return data;
}

export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(function () {
    setData(null);
    callApi(path).then(setData).catch(function (e) { setError(e.message); });
  }, [path]);

  return { data: data, error: error };
}

export function formatMoney(number) {
  return '₹' + Number(number || 0).toLocaleString('en-IN');
}

export function badgeClass(value) {
  return 'badge b-' + String(value).replace(/\s/g, '');
}

export const roleNames = {
  super_admin: 'Super Admin',
  hospital_admin: 'Hospital Admin',
  manager: 'Administration',
  doctor: 'Doctor',
  pharmacy: 'Medical Store',
  patient: 'Patient',
};
