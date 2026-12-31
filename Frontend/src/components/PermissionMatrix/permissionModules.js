export const actionColumns = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'update', label: 'Update' },
  { key: 'delete', label: 'Delete' },
  { key: 'renewal', label: 'Renewal' },
  { key: 'allocate', label: 'Allocate' },
  { key: 'revoke', label: 'Revoke' },
  { key: 'export', label: 'Export' },
  { key: 'activate', label: 'Activate' },
  { key: 'deactivate', label: 'Deactivate' },
];
export const permissionCatalog = [
  {
    key: 'dashboard',
    name: 'Dashboard',
    icon: 'bi-grid-1x2-fill',
    desc: 'Overview and performance metrics',
  },
  {
    key: 'contracts',
    name: 'Contracts',
    icon: 'bi-file-earmark-text',
    desc: 'Contract lifecycle and renewals',
  },
  {
    key: 'licenses',
    name: 'Licenses',
    icon: 'bi-key',
    desc: 'License inventory and allocation',
  },
  {
    key: 'vendors',
    name: 'Vendors',
    icon: 'bi-buildings',
    desc: 'Vendor directory and contacts',
  },
  {
    key: 'reminders',
    name: 'Reminder Center',
    icon: 'bi-bell',
    desc: 'Expiry alerts and notifications',
  },
  {
    key: 'reports',
    name: 'Reports',
    icon: 'bi-bar-chart-line',
    desc: 'Contract, license, expiry, and vendor reports',
  },
  {
    key: 'users',
    name: 'User Management',
    icon: 'bi-people',
    desc: 'User accounts and role assignment',
  },
  {
    key: 'roles',
    name: 'Roles & Permissions',
    icon: 'bi-shield-lock',
    desc: 'Manage roles and system permissions',
  },
  {
    key: 'audit-logs',
    name: 'Audit Logs',
    icon: 'bi-clock-history',
    desc: 'Track system activities and security logs',
  },
];

export const permKey = (moduleKey, actionKey) => `${moduleKey}.${actionKey}`;
export const totalPermissionSlots = () =>
permissionCatalog.length * actionColumns.length;
export const countSelected = (grantedPermissions) => grantedPermissions.length;
