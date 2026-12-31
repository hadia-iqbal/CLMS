const prisma = require("../prisma/client");
function getDateWindow() {
  const today = new Date();
  const in90Days = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
  return { today, in90Days };
}

function groupByMonth(dates) {
  const counts = {};
  dates.forEach((date) => {
    const key = date.toISOString().slice(0, 7);
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.keys(counts)
    .sort()
    .map((month) => ({ month, count: counts[month] }));
}

function groupByField(records, field) {
  const counts = {};
  records.forEach((record) => {
    const key = record[field];
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.keys(counts).map((key) => ({ type: key, value: counts[key] }));
}

async function getContractsData(today, in90Days) {
  const allContracts = await prisma.contract.findMany({
    select: { contractType: true, endDate: true },
  });

  const total = allContracts.length;
  const expired = allContracts.filter((c) => c.endDate < today).length;
  const expiring = allContracts.filter((c) => c.endDate >= today && c.endDate <= in90Days).length;
  const active = total - expired - expiring;

  const upcomingEndDates = allContracts
    .filter((c) => c.endDate >= today)
    .map((c) => c.endDate);

  return {
    kpis: { total, active, expiring, expired },
    expiryTrend: groupByMonth(upcomingEndDates),
    types: groupByField(allContracts, "contractType"),
  };
}
async function getLicensesData(today, in90Days) {
  const allLicenses = await prisma.license.findMany({
    where:{
      deletedAt:null
    },

    select: { licenseType: true, expiryDate: true, quantity: true },
  });

  const total = allLicenses.length;
  const withExpiry = allLicenses.filter((l) => l.expiryDate !== null);
  const expired = withExpiry.filter((l) => l.expiryDate < today).length;
  const expiring = withExpiry.filter((l) => l.expiryDate >= today && l.expiryDate <= in90Days).length;
  const active = total - expired - expiring;

  const totalQuantity = allLicenses.reduce((sum, l) => sum + l.quantity, 0);
  const allocated = await prisma.licenseAllocation.count({
    where: { revokedAt: null,
      license:{
        deletedAt:null
      }
     },
  });
  const available = totalQuantity - allocated;

  const upcomingExpiryDates = withExpiry
    .filter((l) => l.expiryDate >= today)
    .map((l) => l.expiryDate);

  return {
    kpis: { total, active, expiring, expired, allocated, available },
    expiryTrend: groupByMonth(upcomingExpiryDates),
    types: groupByField(allLicenses, "licenseType"),
  };
}

async function getVendorDistribution(hasContracts, hasLicenses) {
  const vendors = await prisma.vendor.findMany({
    include: {
      _count: {
        select: { contracts: true, licenses: {
          where:{
            deletedAt:null
          }
        } },
      },
    },
  });

  return vendors.map((v) => {
    const row = { vendor: v.name };
    if (hasContracts) row.contracts = v._count.contracts;
    if (hasLicenses) row.licenses = v._count.licenses;
    return row;
  });
}

async function getUpcomingRenewals(today, hasContracts, hasLicenses) {
  const items = [];

  if (hasContracts) {
    const contracts = await prisma.contract.findMany({
      where: { endDate: { gte: today } },
      orderBy: { endDate: "asc" },
      take: 10,
      include: { vendor: { select: { name: true } } },
    });
    contracts.forEach((c) => {
      items.push({ date: c.endDate, title: c.contractName, vendor: c.vendor.name, type: "contracts" });
    });
  }

  if (hasLicenses) {
    const licenses = await prisma.license.findMany({
      where: { expiryDate: { gte: today },
    deletedAt:null
      },
      orderBy: { expiryDate: "asc" },
      take: 10,
      include: { vendor: { select: { name: true } } },
    });
    licenses.forEach((l) => {
      items.push({ date: l.expiryDate, title: l.softwareName, vendor: l.vendor.name, type: "licenses" });
    });
  }

  items.sort((a, b) => a.date - b.date);
  return items.slice(0, 5);
}

async function getDashboardData(req, res) {
  const permissions = req.user.permissions || [];
  const has = (key) => permissions.includes(key);

  const hasContracts = has("contracts.view");
  const hasLicenses = has("licenses.view");
  const hasVendors = has("vendors.view");
  const hasReminders = has("reminders.view");

  const { today, in90Days } = getDateWindow();
  const response = {};

  let contractsData = null;
  let licensesData = null;

  if (hasContracts) {
    contractsData = await getContractsData(today, in90Days);
    response.contracts = contractsData.kpis;
  }

  if (hasLicenses) {
    licensesData = await getLicensesData(today, in90Days);
    response.licenses = licensesData.kpis;
  }

  if (hasContracts || hasLicenses || hasVendors) {
    response.charts = {};

    if (hasContracts) {
      response.charts.contractExpiryTrend = contractsData.expiryTrend;
      response.charts.contractTypes = contractsData.types;
    }

    if (hasLicenses) {
      response.charts.licenseExpiryTrend = licensesData.expiryTrend;
      response.charts.licenseTypes = licensesData.types;
    }

    if (hasVendors) {
      response.charts.vendorDistribution = await getVendorDistribution(hasContracts, hasLicenses);
    }
  }

  if (hasReminders) {
    let renewalAlerts = 0;
    if (hasContracts) renewalAlerts += contractsData.kpis.expiring;
    if (hasLicenses) renewalAlerts += licensesData.kpis.expiring;
    response.renewalAlerts = renewalAlerts;
    response.upcomingRenewals = await getUpcomingRenewals(today, hasContracts, hasLicenses);
  }

  res.json(response);
}

module.exports={ getDashboardData} 