
function requireReportAccess(reportType) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized! Please login",
      });
    }

    const role = req.user.role;

    const access = {
      Admin: ["contract", "license", "expiry", "vendor"],

      "Contract Manager": [
        "contract",
        "expiry",
      ],

      "License Manager": [
        "license",
        "expiry",
      ],

      Viewer: [
        "contract",
        "license",
        "expiry",
        "vendor",
      ],
    };

    const allowedReports = access[role] || [];

    if (!allowedReports.includes(reportType)) {
      return res.status(403).json({
        message: `Access Denied. ${role} cannot access the ${reportType} report.`,
      });
    }

    next();
  };
}

module.exports = {
  requireReportAccess,
};

