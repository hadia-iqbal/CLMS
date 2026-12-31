require("dotenv/config");
const prisma = require("../src/prisma/client");
const bcrypt = require("bcryptjs");

const MODULES = [
  'dashboard',
  'contracts',
  'licenses',
  'vendors',
  'reminders',
  'reports',
  'users',
  'roles',
  'audit-logs',
];

const ACTIONS = ['view', 'create', 'update', 'delete', 'renewal', 'allocate', 'revoke', 'export', 'activate', 'deactivate'];

function describe(moduleKey, actionKey) {
  return `${actionKey} access on ${moduleKey}`;
}

function keysFor(moduleKey, ...actions) {
  return actions.map((a) => `${moduleKey}.${a}`);
}

const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function main() {
  console.log("Seeding start...");

  // ---------- PERMISSIONS ----------
  const allPermissionKeys = [];
  for (const m of MODULES) for (const a of ACTIONS) allPermissionKeys.push(`${m}.${a}`);

  await prisma.permission.createMany({
    data: allPermissionKeys.map((key) => {
      const [m, a] = key.split(".");
      return { key, description: describe(m, a) };
    }),
    skipDuplicates: true,
  });

  const allPermissions = await prisma.permission.findMany();
  const keyToId = {};
  allPermissions.forEach((p) => { keyToId[p.key] = p.id; });

  // ---------- ROLES ----------
  const roleDefs = [
    { name: "Admin", description: "Owns configuration, users, roles, permissions, and all records.", type: "system" },
    { name: "Contract Manager", description: "Creates and governs contracts, renewals, documents, vendors, reminders, and reports.", type: "system" },
    { name: "License Manager", description: "Creates and governs licenses, seat allocation, vendors, reminders, and reports.", type: "system" },
    { name: "Viewer", description: "Read-only access to operational records and reports.", type: "system" },
  ];

  const roleIdByName = {};
  for (const r of roleDefs) {
    const role = await prisma.role.upsert({ where: { name: r.name }, update: { description: r.description, type: r.type }, create: r });
    roleIdByName[r.name] = role.id;
  }

  const rolePermissionKeys = {
    Admin: allPermissionKeys,
    "Contract Manager": [...keysFor("dashboard", "view"), ...keysFor("contracts", "view", "create", "update", "delete", "renewal"), ...keysFor("vendors", "view", "create", "update"), ...keysFor("reminders", "view"), ...keysFor("reports", "view", "export")],
    "License Manager": [...keysFor("dashboard", "view"), ...keysFor("licenses", "view", "create", "update", "delete", "allocate", "revoke"), ...keysFor("vendors", "view", "create", "update"), ...keysFor("reminders", "view"), ...keysFor("reports", "view", "export")],
    Viewer: [...keysFor("dashboard", "view"), ...keysFor("contracts", "view"), ...keysFor("licenses", "view"), ...keysFor("vendors", "view"), ...keysFor("reminders", "view"), ...keysFor("reports", "view")],
  };

  for (const [roleName, keys] of Object.entries(rolePermissionKeys)) {
    const roleId = roleIdByName[roleName];
    const data = keys.filter((k) => keyToId[k]).map((k) => ({ roleId, permissionId: keyToId[k] }));
    await prisma.rolePermission.createMany({ data, skipDuplicates: true });
  }

  // ---------- DEMO USERS ----------
  const demoPasswordHash = await bcrypt.hash("CLMS@804!", 10);
  const demoUsers = [
    { name: "Demo Admin", email: "admin@clms.test", roleName: "Admin" },
    { name: "Demo Contract Manager", email: "contractmanager@clms.test", roleName: "Contract Manager" },
    { name: "Demo License Manager", email: "licensemanager@clms.test", roleName: "License Manager" },
    { name: "Demo Viewer", email: "viewer@clms.test", roleName: "Viewer" },
  ];

  const userIdByEmail = {};
  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, passwordHash: demoPasswordHash },
      create: {
        name: u.name,
        email: u.email,
        passwordHash: demoPasswordHash,
        roleId: roleIdByName[u.roleName],
        isActive: true,
      },
    });
    userIdByEmail[u.email] = user.id;
  }

  const adminUserId = userIdByEmail["admin@clms.test"];

  // ---------- VENDORS ----------
  const vendorDefs = [
    { name: "Microsoft", email: "vendor@microsoft.com", contact: "MS Support", phone: "1-800-000-0001" },
    { name: "Adobe", email: "vendor@adobe.com", contact: "Adobe Support", phone: "1-800-000-0002" },
    { name: "Oracle", email: "vendor@oracle.com", contact: "Oracle Support", phone: "1-800-000-0003" },
    { name: "Atlassian", email: "vendor@atlassian.com", contact: "Atlassian Support", phone: "1-800-000-0004" },
    { name: "Cisco", email: "vendor@cisco.com", contact: "Cisco Support", phone: "1-800-000-0005" },
  ];

  const vendorIdByName = {};
  for (const v of vendorDefs) {
    const vendor = await prisma.vendor.upsert({
      where: { name: v.name },
      update: v,
      create: v,
    });
    vendorIdByName[v.name] = vendor.id;
  }

  // ---------- CONTRACTS ----------
  await prisma.contractDocument.deleteMany({});
  await prisma.contractRenewal.deleteMany({});
  await prisma.contract.deleteMany({});

  await prisma.contract.createMany({
    data: [
      { contractName: "Microsoft Enterprise Agreement", vendorId: vendorIdByName["Microsoft"], contractType: "Software", ownerId: adminUserId, department: "IT", startDate: daysFromNow(-365), endDate: daysFromNow(15), cost: 50000, currency: "USD", status: "Active", renewalPeriod: "Annual" },
      { contractName: "Adobe Creative Cloud Agreement", vendorId: vendorIdByName["Adobe"], contractType: "Subscription", ownerId: adminUserId, department: "Design", startDate: daysFromNow(-300), endDate: daysFromNow(45), cost: 12000, currency: "USD", status: "Active", renewalPeriod: "Annual" },
      { contractName: "Oracle Database Support", vendorId: vendorIdByName["Oracle"], contractType: "Maintenance", ownerId: adminUserId, department: "IT", startDate: daysFromNow(-400), endDate: daysFromNow(70), cost: 30000, currency: "USD", status: "Active", renewalPeriod: "Annual" },
      { contractName: "Atlassian Cloud Premium", vendorId: vendorIdByName["Atlassian"], contractType: "SaaS", ownerId: adminUserId, department: "Engineering", startDate: daysFromNow(-200), endDate: daysFromNow(200), cost: 8000, currency: "USD", status: "Active", renewalPeriod: "Annual" },
      { contractName: "Cisco Network Support", vendorId: vendorIdByName["Cisco"], contractType: "Support", ownerId: adminUserId, department: "IT", startDate: daysFromNow(-500), endDate: daysFromNow(-30), cost: 15000, currency: "USD", status: "Expired", renewalPeriod: "Annual" },
    ],
  });

  // ---------- LICENSES ----------
  await prisma.licenseAllocation.deleteMany({});
  await prisma.license.deleteMany({});

  /*const licenses = await prisma.license.createManyAndReturn({
    data: [
      { softwareName: "Microsoft 365 E5", vendorId: vendorIdByName["Microsoft"], licenseType: "Named User", department: "IT", quantity: 500, startDate: daysFromNow(-365), expiryDate: daysFromNow(20), cost: 25000, currency: "USD", status: "Active" },
      { softwareName: "Adobe Creative Suite", vendorId: vendorIdByName["Adobe"], licenseType: "User Subscription", department: "Design", quantity: 50, startDate: daysFromNow(-180), expiryDate: daysFromNow(60), cost: 9000, currency: "USD", status: "Active" },
      { softwareName: "Oracle DB Processor License", vendorId: vendorIdByName["Oracle"], licenseType: "Processor", department: "IT", quantity: 10, startDate: daysFromNow(-400), expiryDate: null, cost: 40000, currency: "USD", status: "Active" },
      { softwareName: "Atlassian Site License", vendorId: vendorIdByName["Atlassian"], licenseType: "Site License", department: "Engineering", quantity: 1000, startDate: daysFromNow(-100), expiryDate: daysFromNow(-10), cost: 12000, currency: "USD", status: "Expired" },
      { softwareName: "Cisco Webex", vendorId: vendorIdByName["Cisco"], licenseType: "Named User", department: "Sales", quantity: 200, startDate: daysFromNow(-90), expiryDate: daysFromNow(300), cost: 6000, currency: "USD", status: "Active" },
    ],
  });
*/
  await prisma.license.createMany({
    data: [
      { softwareName: "Microsoft 365 E5", vendorId: vendorIdByName["Microsoft"], licenseType: "Named User", department: "IT", quantity: 500, startDate: daysFromNow(-365), expiryDate: daysFromNow(20), cost: 25000, currency: "USD", status: "Active" },
      { softwareName: "Adobe Creative Suite", vendorId: vendorIdByName["Adobe"], licenseType: "User Subscription", department: "Design", quantity: 50, startDate: daysFromNow(-180), expiryDate: daysFromNow(60), cost: 9000, currency: "USD", status: "Active" },
      { softwareName: "Oracle DB Processor License", vendorId: vendorIdByName["Oracle"], licenseType: "Processor", department: "IT", quantity: 10, startDate: daysFromNow(-400), expiryDate: null, cost: 40000, currency: "USD", status: "Active" },
      { softwareName: "Atlassian Site License", vendorId: vendorIdByName["Atlassian"], licenseType: "Site License", department: "Engineering", quantity: 1000, startDate: daysFromNow(-100), expiryDate: daysFromNow(-10), cost: 12000, currency: "USD", status: "Expired" },
      { softwareName: "Cisco Webex", vendorId: vendorIdByName["Cisco"], licenseType: "Named User", department: "Sales", quantity: 200, startDate: daysFromNow(-90), expiryDate: daysFromNow(300), cost: 6000, currency: "USD", status: "Active" },
    ],
  });

  const licenses = await prisma.license.findMany();
  // ---------- LICENSE ALLOCATIONS ----------
  const licenseIdByName = {};
  licenses.forEach((l) => { licenseIdByName[l.softwareName] = l.id; });

  const allUserIds = Object.values(userIdByEmail);

  const allocationData = [];
  allUserIds.forEach((userId) => {
    allocationData.push({ licenseId: licenseIdByName["Microsoft 365 E5"], userId, assignedAt: daysFromNow(-30) });
    allocationData.push({ licenseId: licenseIdByName["Cisco Webex"], userId, assignedAt: daysFromNow(-15) });
  });
  allocationData.push({ licenseId: licenseIdByName["Adobe Creative Suite"], userId: adminUserId, assignedAt: daysFromNow(-20) });

  await prisma.licenseAllocation.createMany({ data: allocationData });

  console.log("Seeding done!");
  console.log("Demo login password for all demo users: CLMS@804!");
  demoUsers.forEach((u) => console.log(`  ${u.roleName} (${u.name}): ${u.email}`));
}

main().catch((err) => { console.error(err); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });