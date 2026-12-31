const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authenticateToken");
const attachPermissions = require("../middleware/attachPermissions");
const requirePermission = require("../middleware/requirePermission");
const { listRoles, getRolePermissions, createRole, updateRolePermissions, deleteRole } = require("../controllers/roles.controller");

router.use(authenticateToken, attachPermissions);

router.get("/", requirePermission("roles.view"), listRoles);
router.get("/:id/permissions", requirePermission("roles.view"), getRolePermissions);
router.post("/", requirePermission("roles.create"), createRole);
router.put("/:id/permissions", requirePermission("roles.update"), updateRolePermissions);
router.delete("/:id", requirePermission("roles.delete"), deleteRole);

module.exports = router;
