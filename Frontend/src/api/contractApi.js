import {API_BASE} from "../config"
const BASE_URL = `${API_BASE}/contracts`;

export async function getContracts(params) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== '' && value != null)
  );
  const query = new URLSearchParams(cleanParams).toString();
  const res = await fetch(`${BASE_URL}?${query}`, { credentials: 'include' });
  return res.json();
}

export async function getContractById(id) {
  const res = await fetch(`${BASE_URL}/${id}`, { credentials: 'include' });
  return res.json();
}

export async function createContract(data) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateContract(id, data) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function revokeContract(id) {
  const res = await fetch(`${BASE_URL}/${id}/revoke`, {
    method: 'PATCH',
    credentials: 'include',
  });
  return res.json();
}

export async function renewContract(id, data) {
  const res = await fetch(`${BASE_URL}/${id}/renewals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}

// Document metadata (fileName, fileUrl, mimeType)
export async function addDocument(contractId, data) {
  const res = await fetch(`${BASE_URL}/${contractId}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
}