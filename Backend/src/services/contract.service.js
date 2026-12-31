const prisma = require('../prisma/client');
const { ALLOWED_SORT_FIELDS } = require('../constants/contract.constants');
const { getPagination } = require('../utils/pagination.util');

async function listContracts(query) {
  const { page, limit, skip } = getPagination(query);
  const { search, status, vendorId, department, sortBy, sortOrder } = query;

  const where = {
    AND: [
      search
        ? {
            OR: [
              { contractName: { contains: search } },
              { vendor: { name: { contains: search } } },
            ],
          }
        : {},
      status ? { status } : {},
      vendorId ? { vendorId: parseInt(vendorId) } : {},
      department ? { department } : {},
    ],
  };

  const safeSortBy = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'endDate';
  const safeSortOrder = sortOrder === 'desc' ? 'desc' : 'asc';

  const [data, totalRecords] = await Promise.all([
    prisma.contract.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [safeSortBy]: safeSortOrder },
      include: {
        vendor: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true } },
      },
    }),
    prisma.contract.count({ where }),
  ]);

  return {
    data,
    meta: { page, limit, totalRecords, totalPages: Math.ceil(totalRecords / limit) },
  };
}

async function checkForeignKeys(vendorId, ownerId) {
  const errors = {};

  if (vendorId) {
    const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
    if (!vendor) errors.vendorId = 'Vendor does not exist';
  }

  if (ownerId) {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) errors.ownerId = 'Owner (user) does not exist';
  }

  return errors;
}

async function createContract(data) {
  const fkErrors = await checkForeignKeys(data.vendorId, data.ownerId);
  if (Object.keys(fkErrors).length > 0) {
    const err = new Error('Foreign key validation failed');
    err.statusCode = 400;
    err.details = fkErrors;
    throw err;
  }

  return prisma.contract.create({ data });
}

async function getContractById(id) {
  return prisma.contract.findFirst({
    where: { id },
    include: {
      vendor: { select: { id: true, name: true } },
      owner: { select: { id: true, name: true } },
      documents: true,
      renewals: { orderBy: { renewedAt: 'desc' } },
    },
  });
}

async function updateContract(id, data) {
  const existing = await prisma.contract.findFirst({ where: { id } });
  if (!existing) {
    const err = new Error('Contract not found');
    err.statusCode = 404;
    throw err;
  }

  const fkErrors = await checkForeignKeys(data.vendorId, data.ownerId);
  if (Object.keys(fkErrors).length > 0) {
    const err = new Error('Foreign key validation failed');
    err.statusCode = 400;
    err.details = fkErrors;
    throw err;
  }

  const finalStart = data.startDate ? new Date(data.startDate) : existing.startDate;
  const finalEnd = data.endDate ? new Date(data.endDate) : existing.endDate;
  if (finalEnd < finalStart) {
    const err = new Error('End date cannot be before start date');
    err.statusCode = 400;
    throw err;
  }

  return prisma.contract.update({ where: { id }, data });
}

async function revokeContract(id) {
  const existing = await prisma.contract.findFirst({ where: { id } });
  if (!existing) {
    const err = new Error('Contract not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.status === 'Cancelled') {
    const err = new Error('Contract is already cancelled');
    err.statusCode = 400;
    throw err;
  }

  return prisma.contract.update({
    where: { id },
    data: { status: 'Cancelled' },
  });
}

async function renewContract(id, renewalData) {
  const existing = await prisma.contract.findFirst({ where: { id } });
  if (!existing) {
    const err = new Error('Contract not found');
    err.statusCode = 404;
    throw err;
  }

  const [renewal, updatedContract] = await prisma.$transaction([
    prisma.contractRenewal.create({
      data: {
        contractId: id,
        previousEnd: new Date(renewalData.previousEnd),
        newEnd: new Date(renewalData.newEnd),
        renewalCost: renewalData.renewalCost,
        notes: renewalData.notes,
      },
    }),
    prisma.contract.update({
      where: { id },
      data: { endDate: new Date(renewalData.newEnd) },
    }),
  ]);

  return { renewal, contract: updatedContract };
}

// Document metadata add karta hai 
async function addDocument(contractId, data) {
  const contract = await prisma.contract.findFirst({ where: { id: contractId } });
  if (!contract) {
    const err = new Error('Contract not found');
    err.statusCode = 404;
    throw err;
  }

  return prisma.contractDocument.create({
    data: {
      contractId,
      fileName: data.fileName,
      fileUrl: data.fileUrl,
      mimeType: data.mimeType,
    },
  });
}

module.exports = {
  listContracts,
  createContract,
  getContractById,
  updateContract,
  revokeContract,
  renewContract,
  addDocument,
};