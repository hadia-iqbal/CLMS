import {API_BASE} from "../config"
const BASE_URL = `${API_BASE}/vendors`;

export async function getVendors(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE_URL}?${query}`, { credentials: 'include' });
  return res.json();
}

export async function createVendor(data) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateVendor(id, data) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}


export async function deleteVendor(id) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  return res.json();
}



export async function getVendorLinkedRecords(id) {
  const res = await fetch(`${BASE_URL}/${id}/linked-records`, {
    credentials: 'include',
  });
  return res.json();
}

export async function reassignVendorRecords(id, data) {
  const res = await fetch(`${BASE_URL}/${id}/reassign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}