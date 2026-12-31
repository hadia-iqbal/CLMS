const express = require("express");
const { get_reminders } = require("../controllers/reminders.controller");
const authenticateToken = require("../middleware/authenticateToken");
const requirePermission = require("../middleware/requirePermission");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  requirePermission("reminders.view"),
  get_reminders
);

module.exports = router;