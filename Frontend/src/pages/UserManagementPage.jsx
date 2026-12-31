import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchUsers, deleteUser } from "../components/UserManagement/api";
import { useApp } from "../Context/AppContext";
import "../components/UserManagement/UserManagement.css";

export default function UserManagementPage() {
  const navigate = useNavigate();
  const { user } = useApp();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const permissions = user?.permissions || [];
  const canUpdate = permissions.includes("users.update");
  const canDelete = permissions.includes("users.delete");

  useEffect(() => {
    fetchUsers().then((data) => {
      setUsers(data);
      setLoading(false);
    });
  }, []);

  const visibleUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    return (
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.roleName.toLowerCase().includes(term)
    );
  });

  function handleEditClick(targetUser) {
    if (!canUpdate) {
      alert("You don't have access to this feature.");
      return;
    }
    navigate(`/users/edit/${targetUser.id}`);
  }

  async function handleDeleteClick(targetUser) {
    if (!canDelete) {
      alert("You don't have access to this feature.");
      return;
    }

    const confirmed = window.confirm(
      `Delete the account for "${targetUser.name}"? This can't be undone.`,
    );
    if (!confirmed) return;

    try {
      await deleteUser(targetUser.id);
      setUsers(users.filter((u) => u.id !== targetUser.id));
    } catch (err) {
      alert(err.message || "Couldn't delete this user. Please try again.");
    }
  }

  if (loading) {
    return <div className="um-loading">Loading users...</div>;
  }

  return (
    <div className="um-table-wrapper">
      <div className="um-toolbar">
        <div className="um-search-wrapper">
          <i className="bi bi-search"></i>
          <input
            type="text"
            className="um-search-input"
            placeholder="Search by name, email, or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="um-results-count">
          {visibleUsers.length} of {users.length} users
        </span>
      </div>

      <table className="um-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th className="um-actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleUsers.map((u) => (
            <tr key={u.id}>
              <td className="um-name-cell">{u.name}</td>
              <td>{u.email}</td>
              <td>
                <span className="um-role-badge">{u.roleName}</span>
              </td>
              <td>
                {u.isActive ? (
                  <span className="um-status-badge um-status-active">
                    Active
                  </span>
                ) : (
                  <span className="um-status-badge um-status-inactive">
                    Inactive
                  </span>
                )}
              </td>
              <td className="um-actions-col">
                {u.roleName === "Admin" ? (
                  <span className="um-protected-text">Protected account</span>
                ) : u.id === user.id ? (
                  <span className="um-protected-text">
                    This is your account
                  </span>
                ) : (
                  <>
                    <button
                      className="um-icon-btn"
                      title="Edit user"
                      onClick={() => handleEditClick(u)}
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button
                      className="um-icon-btn um-icon-btn-danger"
                      title="Delete user"
                      onClick={() => handleDeleteClick(u)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
          {visibleUsers.length === 0 && (
            <tr>
              <td colSpan={5} className="um-no-results">
                No users match &quot;{searchTerm}&quot;
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
