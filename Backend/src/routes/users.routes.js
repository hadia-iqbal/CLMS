const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authenticateToken");
const attachPermissions = require("../middleware/attachPermissions");
const requirePermission = require("../middleware/requirePermission");
const { listUsers, createUser, updateUser, deleteUser } = require("../controllers/users.controller");

router.use(authenticateToken, attachPermissions);

router.get("/", requirePermission("users.view"), listUsers);
router.post("/", requirePermission("users.create"), createUser);
router.put("/:id", requirePermission("users.update"), updateUser);
router.delete("/:id", requirePermission("users.delete"), deleteUser);

module.exports = router;