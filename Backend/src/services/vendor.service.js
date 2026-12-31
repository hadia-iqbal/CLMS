const prisma = require('../prisma/client');
const { ALLOWED_SORT_FIELDS } = require('../constants/vendor.constants');
const { getPagination } = require('../utils/pagination.util');



async function listVendors(query) {
  const { page, limit, skip } = getPagination(query);
  const { search, sortBy, sortOrder } = query;

  const where = search
    ? { name: { contains: search }, deletedAt: null }
    : { deletedAt: null };

  const safeSortBy = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'name';
  const safeSortOrder = sortOrder === 'desc' ? 'desc' : 'asc';

  const [data, totalRecords] = await Promise.all([
    prisma.vendor.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [safeSortBy]: safeSortOrder },
      include: {
        _count: {
          select: {
            contracts: { where: { isDeleted: false } },
            licenses: { where: { deletedAt: null } },
          },
        },
      },
    }),
    prisma.vendor.count({ where }),
  ]);

  return {
    data,
    meta: { page, limit, totalRecords, totalPages: Math.ceil(totalRecords / limit) },
  };
}

async function getVendorById(id) {
  return prisma.vendor.findFirst({
    where: { id, deletedAt: null },
    include: {
      _count: {
        select: {
          contracts: { where: { isDeleted: false } },
          licenses: { where: { deletedAt: null } },
        },
      },
    },
  });
}

async function createVendor(data) {
  const existing = await prisma.vendor.findFirst({
    where: { name: data.name, deletedAt: null },
  });
  if (existing) {
    const err = new Error('A vendor with this name already exists');
    err.statusCode = 400;
    throw err;
  }
  return prisma.vendor.create({ data });
}

async function updateVendor(id, data) {
  const existing = await prisma.vendor.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }

  if (data.name && data.name !== existing.name) {
    const nameClash = await prisma.vendor.findFirst({
      where: { name: data.name, deletedAt: null, NOT: { id } },
    });
    if (nameClash) {
      const err = new Error('A vendor with this name already exists');
      err.statusCode = 400;
      throw err;
    }
  }

  return prisma.vendor.update({ where: { id }, data });
}

async function getLinkedRecords(vendorId) {
  const vendor = await prisma.vendor.findFirst({ where: { id: vendorId, deletedAt: null } });
  if (!vendor) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }

  const [contracts, licenses] = await Promise.all([
    prisma.contract.findMany({
      where: { vendorId, isDeleted: false },
      select: { id: true, contractName: true, endDate: true, status: true },
    }),
    prisma.license.findMany({
      where: { vendorId, deletedAt: null },
      select: { id: true, softwareName: true, expiryDate: true, status: true },
    }),
  ]);

  return { contracts, licenses };
}

async function reassignRecords(vendorId, { newVendorId, contractIds = [], licenseIds = [] }) {
  if (newVendorId === vendorId) {
    const err = new Error('New vendor must be different from the current vendor');
    err.statusCode = 400;
    throw err;
  }

  const newVendor = await prisma.vendor.findFirst({ where: { id: newVendorId, deletedAt: null } });
  if (!newVendor) {
    const err = new Error('Target vendor not found');
    err.statusCode = 404;
    throw err;
  }

  if (contractIds.length === 0 && licenseIds.length === 0) {
    const err = new Error('Select at least one contract or license to reassign');
    err.statusCode = 400;
    throw err;
  }

  const result = await prisma.$transaction(async (tx) => {
    let contractsUpdated = 0;
    let licensesUpdated = 0;

    if (contractIds.length > 0) {
      const r = await tx.contract.updateMany({
        where: { id: { in: contractIds }, vendorId, isDeleted: false },
        data: { vendorId: newVendorId },
      });
      contractsUpdated = r.count;
    }

    if (licenseIds.length > 0) {
      const r = await tx.license.updateMany({
        where: { id: { in: licenseIds }, vendorId, deletedAt: null },
        data: { vendorId: newVendorId },
      });
      licensesUpdated = r.count;
    }

    return { contractsUpdated, licensesUpdated };
  });

  return result;
}

async function deleteVendor(id) {
  const existing = await prisma.vendor.findFirst({
    where: { id, deletedAt: null },
    include: {
      _count: {
        select: {
          contracts: { where: { isDeleted: false } },
          licenses: { where: { deletedAt: null } },
        },
      },
    },
  });

  if (!existing) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing._count.contracts > 0 || existing._count.licenses > 0) {
    const err = new Error(
      `This vendor has ${existing._count.contracts} contract(s) and ${existing._count.licenses} license(s) associated. Please reassign them before deleting.`
    );
    err.statusCode = 400;
    err.details = {
      linkedContracts: existing._count.contracts,
      linkedLicenses: existing._count.licenses,
    };
    throw err;
  }

  return prisma.vendor.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

module.exports = {
  listVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deleteVendor,
  getLinkedRecords,
  reassignRecords,
};