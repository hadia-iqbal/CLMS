const ROUTE_PRIORITY = [
  { permission: "dashboard.view", path: "/dashboard" },
  { permission: "contracts.view", path: "/contracts" },
  { permission: "licenses.view", path: "/licenses" },
  { permission: "vendors.view", path: "/vendors" },
  { permission: "reminders.view", path: "/reminders" },
  { permission: "reports.view", path: "/reports" },
  { permission: "users.view", path: "/users" },
  { permission: "roles.view", path: "/roles-permissions" },
  { permission: "audit-logs.view", path: "/audit" },
];

export function getDefaultRoute(user) {
  if (!user) return "/login";
  const userPermissions = user.permissions || [];
  const match = ROUTE_PRIORITY.find((r) => userPermissions.includes(r.permission));
  return match ? match.path : "/login";
}