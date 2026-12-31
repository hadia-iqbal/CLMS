const prisma = require("../prisma/client");

// GET /api/audit-logs
// Get all audit logs with optional filters and pagination
async function getAuditLogs(req, res) {
  try {
    const {
      userId,
      entityType,
      action,
      page = 1,
      limit = 20,
    } = req.query;

    const pageNumber = Math.max(Number(page), 1);
    const limitNumber = Math.max(Number(limit), 1);

    const skip = (pageNumber - 1) * limitNumber;

    // Build filters dynamically
    const where = {};

    if (userId) {
      where.userId = Number(userId);
    }

    if (entityType) {
      where.entityType = entityType;
    }

    if (action) {
      where.action = action;
    }

    // Get logs + total count
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        skip,
        take: limitNumber,
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.auditLog.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        totalRecords: total,
        totalPages,
        nextPage: pageNumber < totalPages,
        previousPage: pageNumber > 1,
      },
    });
  } catch (err) {
    console.error("GET AUDIT LOGS ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch audit logs",
    });
  }
}


// GET /api/audit-logs/:id
// Get one audit log by ID
async function getAuditLogById(req, res) {
  try {
    const auditId = Number(req.params.id);

    if (!Number.isInteger(auditId) || auditId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit log ID",
      });
    }

    const log = await prisma.auditLog.findUnique({
      where: {
        id: auditId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Audit log not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: log,
    });
  } catch (err) {
    console.error("GET AUDIT LOG BY ID ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch audit log",
    });
  }
}


module.exports = {
  getAuditLogs,
  getAuditLogById,
};