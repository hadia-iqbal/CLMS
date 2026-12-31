import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import AppShell from "./components/AppShell/AppShell";
import PageHeader from "./components/PageHeader/PageHeader";
import PermissionMatrixPage from "./pages/PermissionMatrixPage";
import CreateRolePage from "./pages/CreateRolePage";
import GlobalSearchHighlighter from "./components/GlobalSearchHighlighter/GlobalSearchHighlighter";

import { ProtectedRoute } from "./Routes/ProtectedRoutes";
import { AppProvider, useApp } from "./Context/AppContext";
import { getDefaultRoute } from "./utils/getDefaultRoute";

import LoginPage from "./pages/LoginPage";
import "./pages/LoginPage.css";

import UserManagementPage from "./pages/UserManagementPage";
import UserFormPage from "./pages/UserFormPage";

import ContractListPage from "./pages/contracts/ContractListPage";
import ContractDetailsPage from "./pages/contracts/ContractDetailsPage";

import VendorListPage from "./pages/vendors/VendorListPage";

import LicensePage from "./pages/LicensePage";
import ReminderPage from "./pages/ReminderPage";

import AuditLogPage from "./pages/AuditLogPage";
import Reports from "./pages/Reports";

// Dashboard
import DashboardPage, {
  handleExportSnapshot,
} from "./pages/DashboardPage";

function AppRoutes() {
  const { user } = useApp();
  const navigate = useNavigate();

  return (
    <Routes>
      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to={getDefaultRoute(user)} replace />}
      />

      {/* Login */}
      <Route path="/login" element={<LoginPage />} />

      {/* ================= DASHBOARD ================= */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="dashboard.view"
          >
            <AppShell>
              <PageHeader
                title="Executive Dashboard"
                subtitle="Overview of all system activities and metrics"
                action={
                  <button
                    className="btn btn-primary"
                    onClick={handleExportSnapshot}
                  >
                    <i className="bi bi-download me-1"></i>
                    Export Snapshot
                  </button>
                }
              />

              <DashboardPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= CONTRACTS ================= */}
      <Route
        path="/contracts"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="contracts.view"
          >
            <AppShell>
              <PageHeader
                title="Contract Manager"
                subtitle="Track contracts and renewal dates"
              />

              <ContractListPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* Contract Details */}
      <Route
        path="/contracts/:id"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="contracts.view"
          >
            <AppShell>
              <PageHeader
                title="Contract Details"
                subtitle="View and manage contract details"
              />

              <ContractDetailsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= LICENSES ================= */}
      <Route
        path="/licenses"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="licenses.view"
          >
            <AppShell>
              <LicensePage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= VENDORS ================= */}
      <Route
        path="/vendors"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="vendors.view"
          >
            <AppShell>
              <PageHeader
                title="Vendor Management"
                subtitle="Supplier contacts and portfolio concentration."
              />

              <VendorListPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= REMINDERS ================= */}
      <Route
        path="/reminders"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="reminders.view"
          >
            <AppShell>
              <PageHeader
                title="Reminder Center"
                subtitle="View active contract and license alerts"
              />

              <ReminderPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= REPORTS ================= */}
      <Route
        path="/reports"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="reports.view"
          >
            <AppShell>
              <PageHeader
                title="Reports"
                subtitle="Generate contract, license, expiry, and vendor reports."
              />
              <Reports />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= USERS ================= */}
      <Route
        path="/users"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="users.view"
          >
            <AppShell>
              <PageHeader
                title="User Management"
                subtitle="Manage system users and access controls"
                action={
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate("/users/add")}
                  >
                    <i className="bi bi-plus-lg me-1"></i>
                    Add User
                  </button>
                }
              />

              <UserManagementPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* Add User */}
      <Route
        path="/users/add"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="users.create"
          >
            <AppShell>
              <PageHeader
                title="Add User"
                subtitle="Create a new system user"
              />

              <UserFormPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* Edit User */}
      <Route
        path="/users/edit/:id"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="users.update"
          >
            <AppShell>
              <PageHeader
                title="Edit User"
                subtitle="Update user details, role, or status"
              />

              <UserFormPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= ROLES & PERMISSIONS ================= */}
      <Route
        path="/roles-permissions"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="roles.view"
          >
            <AppShell>
              
              <PermissionMatrixPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* Create Role */}
      <Route
        path="/roles-permissions/create"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="roles.create"
          >
            <AppShell>
              <CreateRolePage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= AUDIT LOGS ================= */}
      <Route
        path="/audit"
        element={
          <ProtectedRoute
            user={user}
            requiredPermission="audit-logs.view"
          >
            <AppShell>
              <PageHeader
                title="Audit Logs"
                subtitle="Authentication and data-change  evidence."
              />
              <AuditLogPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* ================= FALLBACK ================= */}
      <Route
        path="*"
        element={<Navigate to={getDefaultRoute(user)} replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <GlobalSearchHighlighter />
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}