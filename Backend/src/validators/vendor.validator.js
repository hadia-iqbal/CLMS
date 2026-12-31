const { z } = require('zod');
const { ALLOWED_SORT_FIELDS } = require('../constants/vendor.constants');

const vendorListQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(ALLOWED_SORT_FIELDS).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

function validateVendorListQuery(req, res, next) {
  const result = vendorListQuerySchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid query parameters', details: result.error.flatten().fieldErrors });
  }
  req.validatedQuery = result.data;
  next();
}

// PRD: required field is only "vendor name" (contact/email/phone optional)
const createVendorSchema = z.object({
  name: z.string().min(1, 'Vendor name is required'),
  contact: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
});

function validateCreateVendor(req, res, next) {
  const result = createVendorSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
  }
  req.validatedBody = result.data;
  next();
}

const updateVendorSchema = z.object({
  name: z.string().min(1).optional(),
  contact: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
});

function validateUpdateVendor(req, res, next) {
  const result = updateVendorSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
  }
  req.validatedBody = result.data;
  next();
}

module.exports = {
  validateVendorListQuery,
  validateCreateVendor,
  validateUpdateVendor,
};
