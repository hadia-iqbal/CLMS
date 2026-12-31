
const router = require("express").Router();

const reportController = require("../controllers/reportController");

const authenticateToken = require("../middleware/authenticateToken");
const attachPermissions = require("../middleware/attachPermissions");
const { requirePermission } = require("../middleware/requirePermission");
const {
  requireReportAccess,
} = require("../middleware/reportAccess");

router.get(
  "/contracts",
  authenticateToken,
  attachPermissions,
  requirePermission("reports.view"),
  requireReportAccess("contract"),
  reportController.getContractReport
);

router.get(
  "/licenses",
  authenticateToken,
  attachPermissions,
  requirePermission("reports.view"),
  requireReportAccess("license"),
  reportController.getLicenseReport
);

router.get(
  "/expiry",
  authenticateToken,
  attachPermissions,
  requirePermission("reports.view"),
  requireReportAccess("expiry"),
  reportController.getExpiryReport
);

router.get(
  "/vendors",
  authenticateToken,
  attachPermissions,
  requirePermission("reports.view"),
  requireReportAccess("vendor"),
  reportController.getVendorReport
);

module.exports = router;

