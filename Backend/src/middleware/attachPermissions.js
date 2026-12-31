const prisma = require("../prisma/client");

async function attachPermissions(req, res, next) {
  try {
    const role = await prisma.role.findUnique({
      where: { id: req.user.roleId },
      include: { rolepermissions: { include: { permission: true } } },
    });

    if (!role) return res.status(403).json({ message: "Role not found" });

    req.user.permissions = role.rolepermissions.map((rp) => rp.permission.key);
    req.user.roleId = role.id;
    req.user.roleName = role.name;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load permissions" });
  }
}

module.exports = attachPermissions;