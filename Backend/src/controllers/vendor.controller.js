const vendorService = require("../services/vendor.service");
const createAuditLog = require("../utils/auditlog.util");
const AUDIT_ACTIONS = require("../constants/auditActions");

async function getVendors(req, res, next) {
  try {
    const result = await vendorService.listVendors(req.validatedQuery);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function getVendor(req, res, next) {
  try {
    const vendor = await vendorService.getVendorById(parseInt(req.params.id));
    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }
    res.status(200).json({ data: vendor });
  } catch (err) {
    next(err);
  }
}

async function createVendor(req, res, next) {
  try {
    const vendor = await vendorService.createVendor(req.validatedBody);
    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.VENDOR_CREATE,
      entityType: "Vendor",
      entityId: vendor.id,
      details: { name: vendor.name },
      ipAddress: req.ip,
    });
    res.status(201).json({ data: vendor });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function updateVendor(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const vendor = await vendorService.updateVendor(id, req.validatedBody);
    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.VENDOR_UPDATE,
      entityType: "Vendor",
      entityId: id,
      details: req.validatedBody,
      ipAddress: req.ip,
    });
    res.status(200).json({ data: vendor });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}


async function getVendorLinkedRecords(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const result = await vendorService.getLinkedRecords(id);
    res.status(200).json({ data: result });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}


async function reassignVendorRecords(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { newVendorId, contractIds, licenseIds } = req.body;

    const result = await vendorService.reassignRecords(id, {
      newVendorId: Number(newVendorId),
      contractIds: (contractIds || []).map(Number),
      licenseIds: (licenseIds || []).map(Number),
    });

    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.VENDOR_UPDATE,
      entityType: "Vendor",
      entityId: id,
      details: {
        action: "reassign",
        toVendorId: newVendorId,
        contractsUpdated: result.contractsUpdated,
        licensesUpdated: result.licensesUpdated,
      },
      ipAddress: req.ip,
    });

    res.status(200).json({ message: "Records reassigned successfully", data: result });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function deleteVendor(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await vendorService.deleteVendor(id);
    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.VENDOR_DELETE,
      entityType: "Vendor",
      entityId: id,
      ipAddress: req.ip,
    });
    res.status(200).json({ message: "Vendor deleted successfully" });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message, details: err.details });
    }
    next(err);
  }
}

module.exports = {
  getVendors,
  getVendor,
  createVendor,
  updateVendor,
  deleteVendor,
  getVendorLinkedRecords,
  reassignVendorRecords,
};