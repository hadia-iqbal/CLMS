const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authenticateToken");
const attachPermissions = require("../middleware/attachPermissions");
const requirePermission = require("../middleware/requirePermission");
const { listPermissions } = require("../controllers/permissions.controller");

router.get("/", authenticateToken, attachPermissions, requirePermission("roles.view"), listPermissions);

module.exports = router;
