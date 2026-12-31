const express = require("express");
const router = express.Router();
const { requirePermission } = require("../middleware/requirePermission");
const { getDashboardData } = require("../controllers/dashboard.controller");
const authenticateToken = require("../middleware/authenticateToken"); // FIXED 
const attachPermissions = require("../middleware/attachPermissions");

router.get("/", authenticateToken, attachPermissions, requirePermission("dashboard.view"), getDashboardData);

module.exports = router;