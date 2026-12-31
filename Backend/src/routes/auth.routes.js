const express = require("express");
const { login, logout } = require("../controllers/auth.controller");
const loginLimiter = require("../middleware/rateLimiter");
const authenticateToken = require("../middleware/authenticateToken");
const attachPermissions = require("../middleware/attachPermissions");

const router = express.Router();

router.post("/login", loginLimiter, login);
//router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticateToken, attachPermissions, (req, res) => {
  res.json({ message: "Token is valid", user: req.user });
});

module.exports = router;
