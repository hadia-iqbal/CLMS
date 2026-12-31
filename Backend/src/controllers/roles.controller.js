const prisma = require("../prisma/client");
const { logAudit } = require("../utils/auditlog.util");
const AUDIT_ACTIONS = require("../constants/auditActions");

async function listRoles(req, res) {
  try {
    const roles = await prisma.role.findMany({
      include: { _count: { select: { users: { where: { isDeleted: false } } } } },
      orderBy: { id: "asc" },
    });
    res.json({ success: true, data: roles.map((r) => ({ id: r.id, name: r.name, description: r.description, type: r.type, userCount: r._count.users })) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to fetch roles" } });
  }
}

async function getRolePermissions(req, res) {
  try {
    const roleId = Number(req.params.id);
    const rolePermissions = await prisma.rolePermission.findMany({ where: { roleId }, select: { permissionId: true } });
    res.json({ success: true, data: { permissionIds: rolePermissions.map((rp) => rp.permissionId) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to fetch role permissions" } });
  }
}

async function createRole(req, res) {
  try {
    const { name, description, permissionIds } = req.body;
    if (!name?.trim()) return res.status(400).json({ success: false, error: { message: "Role name is required" } });

    const existing = await prisma.role.findUnique({ where: { name } });
    if (existing) return res.status(409).json({ success: false, error: { message: "A role with this name already exists" } });

    const role = await prisma.role.create({ data: { name, description: description || null, type: "custom" } });

    const ids = Array.isArray(permissionIds) ? permissionIds : [];
    if (ids.length > 0) {
      await prisma.rolePermission.createMany({ data: ids.map((permissionId) => ({ roleId: role.id, permissionId })), skipDuplicates: true });
    }

    res.status(201).json({ success: true, data: { id: role.id, name: role.name, description: role.description, type: role.type, userCount: 0 } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to create role" } });
  }
}

async function updateRolePermissions(req, res) {
  try {
    const roleId = Number(req.params.id);
    const { permissionIds } = req.body;

    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) return res.status(404).json({ success: false, error: { message: "Role not found" } });
    if (role.name === "Admin") return res.status(403).json({ success: false, error: { message: "The Admin role's permissions cannot be modified." } });
    if (req.user.roleId === roleId) return res.status(403).json({ success: false, error: { message: "You cannot modify the permissions of your own role." } });

    const ids = Array.isArray(permissionIds) ? permissionIds : [];

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      prisma.rolePermission.createMany({ data: ids.map((permissionId) => ({ roleId, permissionId })), skipDuplicates: true }),
    ]);

    await logAudit(req, {
      action: AUDIT_ACTIONS.ROLE_PERMISSION_CHANGE,
      entityType: "Role",
      entityId: roleId,
      details: { roleName: role.name, permissionIds: ids },
    });

    res.json({ success: true, data: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to update role permissions" } });
  }
}

async function deleteRole(req, res) {
  try {
    const roleId = Number(req.params.id);
    const role = await prisma.role.findUnique({ where: { id: roleId }, include: { _count: { select: { users: true } } } });

    if (!role) return res.status(404).json({ success: false, error: { message: "Role not found" } });
    if (role.type === "system") return res.status(403).json({ success: false, error: { message: "System roles can't be deleted" } });
    if (role._count.users > 0) return res.status(409).json({ success: false, error: { message: "This role is currently assigned to one or more users and cannot be deleted. Please reassign those users to a different role first." } });

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      prisma.role.delete({ where: { id: roleId } }),
    ]);

    res.json({ success: true, data: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to delete role" } });
  }
}

module.exports = { listRoles, getRolePermissions, createRole, updateRolePermissions, deleteRole };