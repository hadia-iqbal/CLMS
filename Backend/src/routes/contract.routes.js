const router = require('express').Router();

const {
  getContracts,
  getContract,
  createContract,
  updateContract,
  revokeContract,
  renewContract,
  addDocument,
} = require('../controllers/contract.controller');

const {
  validateContractListQuery,
  validateCreateContract,
  validateUpdateContract,
  validateRenewal,
  validateAddDocument,
} = require('../validators/contract.validator');

const authenticateToken = require('../middleware/authenticateToken');
const { requirePermission } = require('../middleware/requirePermission');

router.get('/', authenticateToken, requirePermission('contracts.view'), validateContractListQuery, getContracts);
router.get('/:id', authenticateToken, requirePermission('contracts.view'), getContract);
router.post('/', authenticateToken, requirePermission('contracts.create'), validateCreateContract, createContract);
router.put('/:id', authenticateToken, requirePermission('contracts.update'), validateUpdateContract, updateContract);
router.patch('/:id/revoke', authenticateToken, requirePermission('contracts.delete'), revokeContract);
router.post('/:id/renewals', authenticateToken, requirePermission('contracts.renewal'), validateRenewal, renewContract);
router.post('/:id/documents', authenticateToken, requirePermission('contracts.update'), validateAddDocument, addDocument);

module.exports = router;