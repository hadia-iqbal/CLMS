import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  fetchUsers,
  createUser,
  updateUser,
} from "../components/UserManagement/api";
import { fetchRoles } from "../components/PermissionMatrix/api";
import "../components/UserManagement/UserManagement.css";

export default function UserFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const userId = Number(id);

  const [roles, setRoles] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [roleId, setRoleId] = useState("");
  const [roleSearchTerm, setRoleSearchTerm] = useState("");
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEditMode);

  const roleBlurTimeout = useRef(null);

  useEffect(() => {
    fetchRoles().then((data) => setRoles(data));

    if (isEditMode) {
      fetchUsers().then((data) => {
        const currentUser = data.find((u) => u.id === userId);
        if (currentUser) {
          setName(currentUser.name);
          setEmail(currentUser.email);
          setRoleId(currentUser.roleId);
          setIsActive(currentUser.isActive);
        }
        setLoading(false);
      });
    }
  }, [userId, isEditMode]);

  const selectedRole = roles.find((r) => r.id === Number(roleId));
  const visibleRoles = roles.filter((r) =>
    r.name.toLowerCase().includes(roleSearchTerm.toLowerCase()),
  );

  function handleRoleSelect(role) {
    setRoleId(role.id);
    setRoleSearchTerm("");
    setIsRoleDropdownOpen(false);
  }

  function handleRoleInputFocus() {
    clearTimeout(roleBlurTimeout.current);
    setIsRoleDropdownOpen(true);
  }

  function handleRoleInputBlur() {
    roleBlurTimeout.current = setTimeout(() => {
      setIsRoleDropdownOpen(false);
      setRoleSearchTerm("");
    }, 150);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      if (isEditMode) {
        await updateUser(userId, { name, email, roleId, isActive, password });
      } else {
        await createUser({ name, email, password, roleId });
      }
      navigate("/users");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="um-loading">Loading user...</div>;
  }

  return (
    <div className="um-form-page">
      <div className="um-form-card">
        <p className="um-form-hint">All fields are required</p>

        <div className="um-form-grid">
          <div className="um-form-field">
            <label>Full Name *</label>
            <input
              type="text"
              placeholder="e.g. Bilal Ahmed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <div className="um-form-field">
            <label>Email *</label>
            <input
              type="email"
              placeholder="name@clms.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <div className="um-form-field">
            <label>{isEditMode ? "New Password" : "Password *"}</label>
            <div className="um-password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={
                  isEditMode
                    ? "Leave blank to keep current password"
                    : "Set an initial password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required={!isEditMode}
              />
              <button
                type="button"
                className="um-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                <i
                  className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
                ></i>
              </button>
            </div>
          </div>

          <div className="um-form-field">
            <label>Role *</label>
            <div className="um-role-select-wrapper">
              <input
                type="text"
                placeholder={
                  selectedRole ? selectedRole.name : "Search a role..."
                }
                value={roleSearchTerm}
                onChange={(e) => setRoleSearchTerm(e.target.value)}
                onFocus={handleRoleInputFocus}
                onBlur={handleRoleInputBlur}
                autoComplete="off"
              />
              <input type="hidden" required value={roleId} readOnly />

              {isRoleDropdownOpen && (
                <div className="um-role-dropdown">
                  {visibleRoles.length === 0 && (
                    <div className="um-role-dropdown-empty">No roles found</div>
                  )}
                  {visibleRoles.map((r) => (
                    <div
                      key={r.id}
                      className={`um-role-dropdown-item ${r.id === Number(roleId) ? "active" : ""}`}
                      onMouseDown={() => handleRoleSelect(r)}
                    >
                      {r.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {isEditMode && (
            <div className="um-status-toggle-row um-form-field-wide">
              <div>
                <div className="um-status-toggle-title">Account Status</div>
                <div className="um-status-toggle-desc">
                  Inactive users cannot log in.
                </div>
              </div>
              <label className="um-switch">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span className="um-switch-slider"></span>
              </label>
            </div>
          )}
        </div>

        <div className="um-form-footer">
          {error && <span className="um-error-text">{error}</span>}
          <button
            className="um-cancel-btn"
            onClick={() => navigate("/users")}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="um-save-btn"
            onClick={handleSave}
            disabled={
              saving ||
              !name.trim() ||
              !email.trim() ||
              !roleId ||
              (!isEditMode && !password.trim())
            }
          >
            <i className="bi bi-check2"></i>
            {saving ? "Saving..." : isEditMode ? "Save Changes" : "Create User"}
          </button>
        </div>
      </div>
    </div>
  );
}
