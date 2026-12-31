import { permissionCatalog, actionColumns, permKey } from './permissionModules';
const USE_MOCK = false;

import {API_BASE} from "../../config"

const BASE_URL = `${API_BASE}`; 
const allPermissions = permissionCatalog.flatMap((m) =>
  actionColumns.map((col) => permKey(m.key, col.key))
);
const pick = (moduleKey, ...actions) => actions.map((a) => permKey(moduleKey, a));
let mockRoles = [
  {
    id: 1,
    name: 'Admin',
    description: 'Full access to everything.',
    userCount: 1,
    type: 'system',
    grantedPermissions: allPermissions,
  },
  {
    id: 2,
    name: 'Contract Manager',
    description: 'Manages contracts, vendors, reminders, and reports.',
    userCount: 3,
    type: 'system',
    grantedPermissions: [
      ...pick('dashboard', 'view'),
      ...pick('contracts', 'view', 'create', 'update', 'delete'),
      ...pick('vendors', 'view', 'create', 'update'),
      ...pick('reminders', 'view'),
      ...pick('reports', 'view', 'export'),
    ],
  },
  {
  id: 3,
  name: 'License Manager',
  description: 'Manages licenses, seat allocation, vendors, reminders, and reports.',
  userCount: 2,
  type: 'system',
  grantedPermissions: [
    ...pick('dashboard', 'view'),
    ...pick('licenses', 'view', 'create', 'update', 'delete', 'allocate', 'revoke'),
    ...pick('vendors', 'view', 'create', 'update'),
    ...pick('reminders', 'view'),
    ...pick('reports', 'view', 'export'),
  ],
},
{
  id: 4,
  name: 'Viewer',
  description: 'Read-only access.',
  userCount: 5,
  type: 'system',
  grantedPermissions: [
    ...pick('dashboard', 'view'),
    ...pick('contracts', 'view'),
    ...pick('licenses', 'view'),
    ...pick('vendors', 'view'),
    ...pick('reminders', 'view'),
    ...pick('reports', 'view'),
  ],
},
];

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
export async function fetchRoles() {
  if (USE_MOCK) {
    return new Promise((resolve) => setTimeout(() => resolve(mockRoles), 400));
  }

  const perms = await callBackend('/permissions');
  const idToKey = {};
  perms.forEach((p) => {
    idToKey[p.id] = permKey(p.module, p.action);
  });

  const roles = await callBackend('/roles?page=1&limit=100');
  const rolesWithPermissions = [];
  for (const role of roles) {
    const rolePerms = await callBackend(`/roles/${role.id}/permissions`);
    rolesWithPermissions.push({
      id: role.id,
      name: role.name,
      description: role.description,
      userCount: role.userCount,
      type: role.type,
      grantedPermissions: (rolePerms.permissionIds || []).map((id) => idToKey[id]).filter(Boolean),
    });
  }
  return rolesWithPermissions;
}

export async function createRole(newRole) {
  if (USE_MOCK) {
    const role = { ...newRole, id: Date.now(), type: 'custom', userCount: 0 };
    mockRoles.push(role);
    return new Promise((resolve) => setTimeout(() => resolve(role), 300));
  }

  const perms = await callBackend('/permissions');
  const keyToId = {};
  perms.forEach((p) => {
    keyToId[permKey(p.module, p.action)] = p.id;
  });

  return callBackend('/roles', {
    method: 'POST',
    body: JSON.stringify({
      name: newRole.name,
      description: newRole.description,
      permissionIds: newRole.grantedPermissions.map((key) => keyToId[key]).filter(Boolean),
    }),
  });
}

export async function updateRolePermissions(roleId, grantedPermissions) {
  if (USE_MOCK) {
    const role = mockRoles.find((r) => r.id === roleId);
    if (role) role.grantedPermissions = grantedPermissions;
    return new Promise((resolve) => setTimeout(() => resolve(true), 300));
  }

  const perms = await callBackend('/permissions');
  const keyToId = {};
  perms.forEach((p) => {
    keyToId[permKey(p.module, p.action)] = p.id;
  });

  return callBackend(`/roles/${roleId}/permissions`, {
    method: 'PUT',
    body: JSON.stringify({
      permissionIds: grantedPermissions.map((key) => keyToId[key]).filter(Boolean),
    }),
  });
}

export async function deleteRole(roleId) {
  if (USE_MOCK) {
    mockRoles = mockRoles.filter((r) => r.id !== roleId);
    return new Promise((resolve) => setTimeout(() => resolve(true), 300));
  }
  return callBackend(`/roles/${roleId}`, { method: 'DELETE' });
}
