const prisma = require("../prisma/client");

function getReportMeta(req, reportType, records) {
  return {
    success: true,
    reportType,
    createdBy: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
    createdAt: new Date().toISOString(),
    totalRecords: records.length,
    data: records,
  };
}

exports.getContractReport = async (req, res) => {
  try {
    const records = await prisma.contract.findMany({
      select: {
        id: true,
        contractName: true,
        vendorId: true,
        contractType: true,
        department: true,
        endDate: true,
        cost: true,
        status: true,
        owner: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(200).json(
      getReportMeta(req, "Contract Report", records)
    );
  } catch (error) {
    console.error("Contract Report Error:", error);

    return res.status(500).json({
      success: false,
      error: "Prisma execution failed",
      message: error.message,
    });
  }
};

exports.getLicenseReport = async (req, res) => {
  try {   
    const records = await prisma.license.findMany({
      select: {
        id: true,
        softwareName: true,
        vendorId: true,
        licenseType: true,
        quantity: true,
        cost: true,
        expiryDate:true,
        status: true,
      },
    });

    return res.status(200).json(
      getReportMeta(req, "License Report", records)
    );
  } catch (error) {
    console.error("License Report Error:", error);

    return res.status(500).json({
      success: false,
      error: "Prisma execution failed",
      message: error.message,
    });
  }
};

exports.getExpiryReport = async (req, res) => {
  try {
    const records = await prisma.expiry.findMany();

    return res.status(200).json(
      getReportMeta(req, "Expiry Report", records)
    );
  } catch (error) {
    console.error("Expiry Report Error:", error);

    return res.status(500).json({
      success: false,
      error: "Prisma execution failed",
      message: error.message,
    });
  }
};

exports.getVendorReport = async (req, res) => {
  try {
    const records = await prisma.vendor.findMany({
      select: {
        id: true,
        name: true,
        contact: true,
        email: true,
        phone: true,
      },
    });

    return res.status(200).json(
      getReportMeta(req, "Vendor Report", records)
    );
  } catch (error) {
    console.error("Vendor Report Error:", error);

    return res.status(500).json({
      success: false,
      error: "Prisma execution failed",
      message: error.message,
    });
  }
};

exports.getExpiryReport = async (req, res) => {
  try {
    const today = new Date();

    const next90Days = new Date();
    next90Days.setDate(today.getDate() + 90);

    let records = [];

    if (req.user.role === "Contract Manager") {
      const contracts = await prisma.contract.findMany({
        where: {
          endDate: {
            lte: next90Days,
          },
        },
        select: {
          id: true,
          contractName: true,
          vendorId: true,
          contractType: true,
          department: true,
          endDate: true,
          cost: true,
          status: true,
          owner: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          endDate: "asc",
        },
      });

      records = contracts.map((contract) => ({
        recordType: "Contract",
        id: contract.id,
        name: contract.contractName,
        vendorId: contract.vendorId,
        type: contract.contractType,
        department: contract.department,
        expiryDate: contract.endDate,
        cost: contract.cost,
        status: contract.status,
        owner: contract.owner?.name || null,
        expiryStatus:
          new Date(contract.endDate) < today
            ? "Overdue"
            : "Upcoming",
      }));
    }

    else if (req.user.role === "License Manager") {
      const licenses = await prisma.license.findMany({
        where: {
          expiryDate: {
            not: null,
            lte: next90Days,
          },
        },
        select: {
          id: true,
          softwareName: true,
          vendorId: true,
          licenseType: true,
          quantity: true,
          cost: true,
          status: true,
          expiryDate: true,
        },
        orderBy: {
          expiryDate: "asc",
        },
      });

      records = licenses.map((license) => ({
        recordType: "License",
        id: license.id,
        name: license.softwareName,
        vendorId: license.vendorId,
        type: license.licenseType,
        quantity: license.quantity,
        expiryDate: license.expiryDate,
        cost: license.cost,
        status: license.status,
        expiryStatus:
          new Date(license.expiryDate) < today
            ? "Overdue"
            : "Upcoming",
      }));
    }

    else if (req.user.role === "Admin") {
      const [contracts, licenses] = await Promise.all([
        prisma.contract.findMany({
          where: {
            endDate: {
              lte: next90Days,
            },
          },
          select: {
            id: true,
            contractName: true,
            vendorId: true,
            contractType: true,
            department: true,
            endDate: true,
            cost: true,
            status: true,
            owner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            endDate: "asc",
          },
        }),

        prisma.license.findMany({
          where: {
            expiryDate: {
              not: null,
              lte: next90Days,
            },
          },
          select: {
            id: true,
            softwareName: true,
            vendorId: true,
            licenseType: true,
            quantity: true,
            cost: true,
            status: true,
            expiryDate: true,
          },
          orderBy: {
            expiryDate: "asc",
          },
        }),
      ]);

      const contractRecords = contracts.map((contract) => ({
        recordType: "Contract",
        id: contract.id,
        name: contract.contractName,
        vendorId: contract.vendorId,
        type: contract.contractType,
        department: contract.department,
        expiryDate: contract.endDate,
        cost: contract.cost,
        status: contract.status,
        owner: contract.owner?.name || null,
        expiryStatus:
          new Date(contract.endDate) < today
            ? "Overdue"
            : "Upcoming",
      }));

      const licenseRecords = licenses.map((license) => ({
        recordType: "License",
        id: license.id,
        name: license.softwareName,
        vendorId: license.vendorId,
        type: license.licenseType,
        quantity: license.quantity,
        expiryDate: license.expiryDate,
        cost: license.cost,
        status: license.status,
        expiryStatus:
          new Date(license.expiryDate) < today
            ? "Overdue"
            : "Upcoming",
      }));

      records = [...contractRecords, ...licenseRecords];
    }

    else {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access the expiry report",
      });
    }

    return res.status(200).json(
      getReportMeta(req, "Expiry Report", records)
    );

  } catch (error) {
    console.error("Expiry Report Error:", error);

    return res.status(500).json({
      success: false,
      error: "Prisma execution failed",
      message: error.message,
    });
  }
};

