import{API_BASE} from "../../config"
const BASE_URL = `${API_BASE}`;

async function callBackend(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.success === false) {
    throw new Error(json?.error?.message || 'Something went wrong');
  }
  return json.data;
}

export async function fetchUsers() {
  return callBackend('/users');
}

export async function createUser(newUser) {
  return callBackend('/users', {
    method: 'POST',
    body: JSON.stringify(newUser),
  });
}

export async function updateUser(userId, updatedUser) {
  return callBackend(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(updatedUser),
  });
}

export async function deleteUser(userId) {
  return callBackend(`/users/${userId}`, { method: 'DELETE' });
}