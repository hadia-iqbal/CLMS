const express = require("express");
const router = express.Router();

const auditlogController = require("../controllers/auditlog.controller");
const authenticateToken = require("../middleware/authenticateToken");
const { requirePermission } = require("../middleware/requirePermission");

router.get("/", authenticateToken, requirePermission("audit-logs.view"), auditlogController.getAuditLogs);
router.get("/:id", authenticateToken, requirePermission("audit-logs.view"), auditlogController.getAuditLogById);

module.exports = router;