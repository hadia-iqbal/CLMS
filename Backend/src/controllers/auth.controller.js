const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../prisma/client");



const isProd = process.env.NODE_ENV === "production";
const cookieOptions = { httpOnly: true, secure: isProd, sameSite: isProd ? "none" : "lax" };



async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: { include: { rolepermissions: { include: { permission: true } } } } },
    });

    if (!user || !user.isActive || user.isDeleted || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const permissions = user.role.rolepermissions.map((rp) => rp.permission.key);

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, roleId: user.roleId, role: user.role.name, permissions },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    await prisma.auditLog.create({
      data: { userId: user.id, action: "LOGIN", entityType: "AUTH", entityId: user.id, ipAddress: req.ip },
    });

    res.cookie("token", token, { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 });

    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role.name, permissions } });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

function logout(req, res) {
 res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
}

module.exports = { login, logout };