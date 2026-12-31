require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./src/routes/auth.routes");
const contractRoutes = require("./src/routes/contract.routes");
const vendorRoutes = require("./src/routes/vendor.routes");
const roleRoutes = require("./src/routes/roles.routes");
const permissionRoutes = require("./src/routes/permissions.routes");
const userRoutes = require("./src/routes/users.routes");
const licenseRoutes = require("./src/routes/license.routes");
const licenseAllocationRoutes = require("./src/routes/licenseAllocation.routes");
const reminderRoutes = require("./src/routes/reminder.routes");
const reportRoutes = require("./src/routes/reportRoutes");
const auditLogRoutes = require("./src/routes/auditlog.routes");
const dashboardRoutes = require("./src/routes/dashboard.routes"); // NAYI LINE

const app = express();

const allowedOrigins = [];
for (let port = 5173; port <= 5184; port++) {
  allowedOrigins.push(`http://localhost:${port}`);
}


if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);
app.set("trust proxy", 1);




app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/licenses", licenseRoutes);
app.use("/api", licenseAllocationRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/dashboard", dashboardRoutes); // NAYI LINE
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));