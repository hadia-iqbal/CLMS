import React from "react";
import { NavLink } from "react-router-dom";
import { useApp } from "../../Context/AppContext";

export default function Sidebar() {
  const { isSidebarOpen, toggleSidebar, user } = useApp();

  const allNavItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: "bi-grid-1x2-fill",
      permissionKey: "dashboard.view",
    },
    {
      name: "Contracts",
      path: "/contracts",
      icon: "bi-file-earmark-text",
      permissionKey: "contracts.view",
    },
    {
      name: "Licenses",
      path: "/licenses",
      icon: "bi-key",
      permissionKey: "licenses.view",
    },
    {
      name: "Vendors",
      path: "/vendors",
      icon: "bi-buildings",
      permissionKey: "vendors.view",
    },
    {
      name: "Reminder Center",
      path: "/reminders",
      icon: "bi-bell",
      permissionKey: "reminders.view",
    },
    {
      name: "Reports",
      path: "/reports",
      icon: "bi-bar-chart-line",
      permissionKey: "reports.view",
    },
    {
      name: "User Management",
      path: "/users",
      icon: "bi-people",
      permissionKey: "users.view",
    },
    {
      name: "Roles & Permissions",
      path: "/roles-permissions",
      icon: "bi-shield-lock",
      permissionKey: "roles.view",
    },
    {
      name: "Audit Logs",
      path: "/audit",
      icon: "bi-clock-history",
      permissionKey: "audit-logs.view",
    },
  ];

  const userPermissions = user?.permissions || [];

  const filteredNavItems = allNavItems.filter((item) =>
    userPermissions.includes(item.permissionKey),
  );

  return (
    <>
      <aside
        className={`sidebar-container ${isSidebarOpen ? "mobile-open" : ""}`}
      >
        <div className="sidebar-brand-row">
          <div className="brand-icon-box">
            <i className="bi bi-shield-check fs-4"></i>
          </div>
          <div>
            <div className="fw-bold fs-5 text-white lh-1">CLMS</div>
            <small className="nav-section-title">Enterprise Suite</small>
          </div>
        </div>

        <div className="sidebar-nav-list">
          <small className="nav-section-title mb-2 d-block">Workspace</small>

          {filteredNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={toggleSidebar}
              className={({ isActive }) =>
                `sidebar-nav-btn ${isActive ? "active" : ""}`
              }
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </div>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-backdrop" onClick={toggleSidebar}></div>
      )}
    </>
  );
}
