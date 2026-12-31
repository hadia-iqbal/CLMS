const contractService = require('../services/contract.service');
const createAuditLog = require('../utils/auditlog.util');
const AUDIT_ACTIONS = require('../constants/auditActions');

async function getContracts(req, res, next) {
  try {
    const result = await contractService.listContracts(req.validatedQuery);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function getContract(req, res, next) {
  try {
    const contract = await contractService.getContractById(parseInt(req.params.id));
    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }
    res.status(200).json({ data: contract });
  } catch (err) {
    next(err);
  }
}

async function createContract(req, res, next) {
  try {
    const contract = await contractService.createContract(req.validatedBody);

    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.CONTRACT_CREATE,
      entityType: 'Contract',
      entityId: contract.id,
      details: { contractName: contract.contractName },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: contract });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message, details: err.details });
    }
    next(err);
  }
}

async function updateContract(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const contract = await contractService.updateContract(id, req.validatedBody);

    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.CONTRACT_UPDATE,
      entityType: 'Contract',
      entityId: id,
      details: req.validatedBody,
      ipAddress: req.ip,
    });

    res.status(200).json({ data: contract });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message, details: err.details });
    }
    next(err);
  }
}

async function revokeContract(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const contract = await contractService.revokeContract(id);

    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.CONTRACT_REVOKE,
      entityType: 'Contract',
      entityId: id,
      ipAddress: req.ip,
    });

    res.status(200).json({ data: contract, message: 'Contract revoked successfully' });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function renewContract(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const result = await contractService.renewContract(id, req.validatedBody);

    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.CONTRACT_RENEWAL,
      entityType: 'Contract',
      entityId: id,
      details: req.validatedBody,
      ipAddress: req.ip,
    });

    res.status(201).json({ data: result });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function addDocument(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const document = await contractService.addDocument(id, req.validatedBody);

    await createAuditLog({
      userId: req.user.id,
      action: AUDIT_ACTIONS.CONTRACT_DOCUMENT_METADATA_CREATE,
      entityType: 'ContractDocument',
      entityId: document.id,
      details: { contractId: id, fileName: document.fileName },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: document });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

module.exports = {
  getContracts,
  getContract,
  createContract,
  updateContract,
  revokeContract,
  renewContract,
  addDocument,
};