const { z } = require('zod');
const { ALLOWED_SORT_FIELDS, CONTRACT_STATUS } = require('../constants/contract.constants');

const contractListQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  status: z.enum(CONTRACT_STATUS).optional(),
  vendorId: z.string().regex(/^\d+$/, 'vendorId must be a number').optional(),
  department: z.string().optional(),
  sortBy: z.enum(ALLOWED_SORT_FIELDS).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

function validateContractListQuery(req, res, next) {
  const result = contractListQuerySchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid query parameters', details: result.error.flatten().fieldErrors });
  }
  req.validatedQuery = result.data;
  next();
}

const createContractSchema = z.object({
  contractName: z.string().min(1, 'Contract name is required'),
  vendorId: z.number().int().positive(),
  contractType: z.string().min(1),
  ownerId: z.number().int().positive(),
  department: z.string().optional(),
  startDate: z.string().datetime({ message: 'startDate must be a valid ISO date' }),
  endDate: z.string().datetime({ message: 'endDate must be a valid ISO date' }),
  cost: z.number().positive(),
  currency: z.string().min(1),
  status: z.enum(CONTRACT_STATUS),
  renewalPeriod: z.string().optional(),
  description: z.string().optional(),
}).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
  message: 'End date cannot be before start date',
  path: ['endDate'],
});

function validateCreateContract(req, res, next) {
  const result = createContractSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
  }
  req.validatedBody = result.data;
  next();
}

const updateContractSchema = z.object({
  contractName: z.string().min(1).optional(),
  vendorId: z.number().int().positive().optional(),
  contractType: z.string().min(1).optional(),
  ownerId: z.number().int().positive().optional(),
  department: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  cost: z.number().positive().optional(),
  currency: z.string().min(1).optional(),
  status: z.enum(CONTRACT_STATUS).optional(),
  renewalPeriod: z.string().optional(),
  description: z.string().optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.endDate) >= new Date(data.startDate);
  }
  return true;
}, {
  message: 'End date cannot be before start date',
  path: ['endDate'],
});

function validateUpdateContract(req, res, next) {
  const result = updateContractSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
  }
  req.validatedBody = result.data;
  next();
}

const renewalSchema = z.object({
  previousEnd: z.string().datetime(),
  newEnd: z.string().datetime(),
  renewalCost: z.number().positive(),
  notes: z.string().optional(),
}).refine((data) => new Date(data.newEnd) > new Date(data.previousEnd), {
  message: 'New end date must be after previous end date',
  path: ['newEnd'],
});

function validateRenewal(req, res, next) {
  const result = renewalSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
  }
  req.validatedBody = result.data;
  next();
}

// NAYA — Document metadata 
const addDocumentSchema = z.object({
  fileName: z.string().min(1, 'File name is required'),
  fileUrl: z.string().url('Must be a valid URL'),
  mimeType: z.string().min(1, 'MIME type is required'),
});

function validateAddDocument(req, res, next) {
  const result = addDocumentSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
  }
  req.validatedBody = result.data;
  next();
}

module.exports = {
  validateContractListQuery,
  validateCreateContract,
  validateUpdateContract,
  validateRenewal,
  validateAddDocument,
};