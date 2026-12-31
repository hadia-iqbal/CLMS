const prisma = require("../prisma/client");

async function create_auditlog({
  userId,
  action,
  entityType,
  entityId,
  details,
  ipAddress,
}) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      details: details ? JSON.stringify(details) : null,
      ipAddress,
    },
  });
}

module.exports = create_auditlog;