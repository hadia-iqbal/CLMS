const router = require('express').Router();

const { getVendors, getVendor, createVendor, updateVendor, deleteVendor,getVendorLinkedRecords,reassignVendorRecords } = require('../controllers/vendor.controller');
const { validateVendorListQuery, validateCreateVendor, validateUpdateVendor } = require('../validators/vendor.validator');
const authenticateToken = require('../middleware/authenticateToken');
const { requirePermission } = require('../middleware/requirePermission');


router.get('/', authenticateToken, requirePermission('vendors.view'), validateVendorListQuery, getVendors);
router.get('/:id', authenticateToken, requirePermission('vendors.view'), getVendor);
router.post('/', authenticateToken, requirePermission('vendors.create'), validateCreateVendor, createVendor);
router.put('/:id', authenticateToken, requirePermission('vendors.update'), validateUpdateVendor, updateVendor);
router.get('/:id/linked-records',authenticateToken,requirePermission('vendors.view'),getVendorLinkedRecords)
router.post('/:id/reassign',authenticateToken,requirePermission('vendors.update'),reassignVendorRecords)
router.delete('/:id', authenticateToken, requirePermission('vendors.delete'), deleteVendor);

module.exports = router;
