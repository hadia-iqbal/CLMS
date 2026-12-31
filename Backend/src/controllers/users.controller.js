const bcrypt = require("bcryptjs");
const prisma = require("../prisma/client");

async function listUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      where: { isDeleted: false },
      include: { role: true },
      orderBy: { id: "asc" },
    });

    const formatted = users.map((u) => ({
      id: u.id, name: u.name, email: u.email, isActive: u.isActive, roleId: u.roleId, roleName: u.role.name,
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to fetch users" } });
  }
}

async function createUser(req, res) {
  try {
    const { name, email, password, roleId } = req.body;

    if (!name?.trim()) return res.status(400).json({ success: false, error: { message: "Name is required" } });
    if (!email?.trim()) return res.status(400).json({ success: false, error: { message: "Email is required" } });
    if (!password || password.length < 6) return res.status(400).json({ success: false, error: { message: "Password must be at least 6 characters" } });
    if (!roleId) return res.status(400).json({ success: false, error: { message: "Role is required" } });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ success: false, error: { message: "A user with this email already exists" } });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, passwordHash, roleId: Number(roleId), isActive: true },
    });

    res.status(201).json({ success: true, data: { id: user.id, name: user.name, email: user.email, roleId: user.roleId, isActive: user.isActive } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to create user" } });
  }
}

async function updateUser(req, res) {
  try {
    const userId = Number(req.params.id);
    const { name, email, roleId, isActive, password } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
    if (!existingUser) return res.status(404).json({ success: false, error: { message: "User not found" } });
    if (existingUser.role.name === "Admin") return res.status(403).json({ success: false, error: { message: "The Admin account cannot be modified" } });

    const data = { name, email, roleId: Number(roleId), isActive };
    if (password?.trim()) data.passwordHash = await bcrypt.hash(password, 10);

    const updated = await prisma.user.update({ where: { id: userId }, data });

    res.json({ success: true, data: { id: updated.id, name: updated.name, email: updated.email, roleId: updated.roleId, isActive: updated.isActive } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to update user" } });
  }
}

async function deleteUser(req, res) {
  try {
    const userId = Number(req.params.id);

    const existingUser = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
    if (!existingUser) return res.status(404).json({ success: false, error: { message: "User not found" } });
    if (existingUser.role.name === "Admin") return res.status(403).json({ success: false, error: { message: "The Admin account cannot be deleted" } });
    if (req.user.id === userId) return res.status(403).json({ success: false, error: { message: "You cannot delete your own account" } });

    await prisma.user.update({ where: { id: userId }, data: { isDeleted: true } });

    res.json({ success: true, data: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to delete user" } });
  }
}

module.exports = { listUsers, createUser, updateUser, deleteUser };