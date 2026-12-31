const prisma = require("../prisma/client");

async function listPermissions(req, res) {
  try {
    const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
    const formatted = permissions.map((p) => {
      const [module, action] = p.key.split(".");
      return { id: p.id, module, action };
    });
    res.json({ success: true, data: formatted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: { message: "Failed to fetch permissions" } });
  }
}

module.exports = { listPermissions };
