import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
fetchRoles,
updateRolePermissions,
deleteRole,
} from "../components/PermissionMatrix/api";
import {
permissionCatalog,
actionColumns,
permKey,
totalPermissionSlots,
} from "../components/PermissionMatrix/permissionModules";
import PageHeader from "../components/PageHeader/PageHeader";
import { useApp } from "../Context/AppContext";
import "../components/PermissionMatrix/PermissionMatrix.css";

export default function PermissionMatrixPage() {
const navigate = useNavigate();
const { user } = useApp();

const [roles, setRoles] = useState([]);
const [loading, setLoading] = useState(true);
const [selectedRoleId, setSelectedRoleId] = useState(null);
const [roleSearchTerm, setRoleSearchTerm] = useState("");
const [moduleSearchTerm, setModuleSearchTerm] = useState("");
const [saveStatus, setSaveStatus] = useState("idle");
const [savedPermissions, setSavedPermissions] = useState({});

useEffect(() => {
fetchRoles().then((data) => {
setRoles(data);
setSelectedRoleId(data[0]?.id ?? null);
const savedMap = {};
data.forEach((r) => {
savedMap[r.id] = [...r.grantedPermissions];
});
setSavedPermissions(savedMap);
setLoading(false);
});
}, []);

const selectedRole = roles.find((r) => r.id === selectedRoleId);
const visibleRoles = roles.filter((r) =>
r.name.toLowerCase().includes(roleSearchTerm.toLowerCase()),
);
const visibleModules = permissionCatalog.filter((m) =>
m.name.toLowerCase().includes(moduleSearchTerm.toLowerCase()),
);

const permissions = user?.permissions || [];
const canUpdate = permissions.includes("roles.update");
const canCreate = permissions.includes("roles.create");
const canDelete = permissions.includes("roles.delete");

const isLockedRole =
!!selectedRole &&
(selectedRole.name === "Admin" ||
selectedRole.name === user?.role ||
!canUpdate);

function handleSelectRole(roleId) {
setSelectedRoleId(roleId);
setSaveStatus("idle");
}

function handleTogglePermission(permissionKey) {
if (isLockedRole) return;
const updatedRoles = roles.map((role) => {
if (role.id !== selectedRoleId) return role;
const isGranted = role.grantedPermissions.includes(permissionKey);
const newPermissions = isGranted
? role.grantedPermissions.filter((k) => k !== permissionKey)
: [...role.grantedPermissions, permissionKey];
return { ...role, grantedPermissions: newPermissions };
});
setRoles(updatedRoles);
setSaveStatus("idle");
}

function handleToggleModuleAll(moduleKey) {
if (isLockedRole) return;
const moduleKeys = actionColumns.map((col) => permKey(moduleKey, col.key));
const updatedRoles = roles.map((role) => {
if (role.id !== selectedRoleId) return role;
const allOn = moduleKeys.every((k) =>
role.grantedPermissions.includes(k),
);
const newPermissions = allOn
? role.grantedPermissions.filter((k) => !moduleKeys.includes(k))
: Array.from(new Set([...role.grantedPermissions, ...moduleKeys]));
return { ...role, grantedPermissions: newPermissions };
});
setRoles(updatedRoles);
setSaveStatus("idle");
}

function handleCancel() {
const saved = savedPermissions[selectedRoleId];
if (!saved) return;
const updatedRoles = roles.map((role) =>
role.id === selectedRoleId
? { ...role, grantedPermissions: [...saved] }
: role,
);
setRoles(updatedRoles);
setSaveStatus("idle");
}

async function handleSave() {
if (isLockedRole) return;
setSaveStatus("saving");
try {
await updateRolePermissions(
selectedRoleId,
selectedRole.grantedPermissions,
);
setSavedPermissions({
...savedPermissions,
[selectedRoleId]: [...selectedRole.grantedPermissions],
});
setSaveStatus("saved");
} catch {
setSaveStatus("error");
}
}

async function handleDeleteRole(e, role) {
e.stopPropagation();
const confirmed = window.confirm(
`Delete the "${role.name}" role? This can't be undone.`,
);
if (!confirmed) return;

try {
await deleteRole(role.id);
const remainingRoles = roles.filter((r) => r.id !== role.id);
setRoles(remainingRoles);
if (selectedRoleId === role.id) {
setSelectedRoleId(remainingRoles[0]?.id ?? null);
}
} catch (err) {
alert(err.message || "Couldn't delete this role. Please try again.");
}
}

const saveLabel =
saveStatus === "saving"
? "Saving..."
: saveStatus === "saved"
? "Saved"
: "Save changes";

return (
<>
<PageHeader
title="Roles & Permissions"
subtitle="Select a role to view and manage its module permissions"
action={
canCreate && (
<button
className="rp-create-role-btn"
onClick={() => navigate("/roles-permissions/create")}
>
<i className="bi bi-plus-lg"></i>
Create custom role
</button>
)
}
/>

<div className="rp-page-wrapper">
<div className="rp-role-select-card">
<div className="rp-role-select-header">
<div className="rp-role-select-label">Select role</div>
<input
type="text"
className="rp-role-search-input"
placeholder="Search roles..."
value={roleSearchTerm}
onChange={(e) => setRoleSearchTerm(e.target.value)}
/>
</div>

{loading && <div className="rp-loading">Loading roles...</div>}

<div className="rp-role-pill-row">
{visibleRoles.map((role) => (
<button
key={role.id}
type="button"
className={`rp-role-pill ${selectedRole?.id === role.id ? "active" : ""}`}
onClick={() => handleSelectRole(role.id)}
>
<span className="rp-role-pill-avatar">
    {role.name.slice(0, 2).toUpperCase()}
</span>
<span className="rp-role-pill-text">
    <span className="rp-role-pill-name">{role.name}</span>
    <span className="rp-role-pill-meta">
    {role.grantedPermissions.length} permissions &middot;{" "}
    {role.userCount} users
    </span>
</span>
{role.type === "custom" && (
    <span className="rp-role-pill-badge">Custom</span>
)}
{role.type === "custom" && canDelete && (
    <span
    className="rp-role-pill-delete"
    role="button"
    aria-label={`Delete ${role.name}`}
    title="Delete role"
    onClick={(e) => handleDeleteRole(e, role)}
    >
    <i className="bi bi-trash"></i>
    </span>
)}
</button>
))}
{!loading && visibleRoles.length === 0 && (
<div className="rp-loading">
No roles match &quot;{roleSearchTerm}&quot;
</div>
)}
</div>
</div>

{!selectedRole ? (
<div className="rp-detail-panel">
Select a role to view its permissions.
</div>
) : (
<div className="rp-detail-panel">
<div className="rp-detail-header">
<div>
<h3>{selectedRole.name}</h3>
<p>{selectedRole.description}</p>
</div>
<span className={`rp-role-badge ${selectedRole.type}`}>
{selectedRole.type}
</span>
</div>

{isLockedRole && (
<div className="rp-locked-banner">
<i className="bi bi-lock-fill"></i>
{selectedRole.name === "Admin"
    ? "The Admin role's permissions are protected and cannot be changed."
    : selectedRole.name === user?.role
    ? "You cannot modify the permissions of your own role."
    : "You don't have permission to edit roles."}
</div>
)}

<div className="rp-matrix-toolbar">
<input
type="text"
className="rp-search-input"
placeholder="Search modules..."
value={moduleSearchTerm}
onChange={(e) => setModuleSearchTerm(e.target.value)}
/>
<span className="rp-matrix-count">
{selectedRole.grantedPermissions.length} of{" "}
{totalPermissionSlots()} permissions selected
</span>
</div>

<div className="permission-matrix-wrapper">
<table className="permission-matrix">
<thead>
    <tr>
    <th className="matrix-module-col">Module / Action</th>
    {actionColumns.map((col) => (
        <th key={col.key}>{col.label}</th>
    ))}
    </tr>
</thead>
<tbody>
    {visibleModules.map((m) => (
    <tr key={m.key}>
        <td
        className="matrix-module-cell"
        onClick={() => handleToggleModuleAll(m.key)}
        >
        <div className="matrix-module-icon">
            <i className={`bi ${m.icon}`}></i>
        </div>
        <div>
            <div className="matrix-module-name">{m.name}</div>
            <div className="matrix-module-desc">{m.desc}</div>
        </div>
        </td>
        {actionColumns.map((col) => {
        const key = permKey(m.key, col.key);
        return (
            <td key={col.key} className="matrix-checkbox-cell">
            <label
                className={`rp-checkbox-wrap ${isLockedRole ? "disabled" : ""}`}
            >
                <input
                type="checkbox"
                checked={selectedRole.grantedPermissions.includes(
                    key,
                )}
                disabled={isLockedRole}
                onChange={() => handleTogglePermission(key)}
                />
                <span className="rp-checkbox-mark"></span>
            </label>
            </td>
        );
        })}
    </tr>
    ))}
    {visibleModules.length === 0 && (
    <tr>
        <td
        colSpan={actionColumns.length + 1}
        className="rp-no-modules"
        >
        No modules match &quot;{moduleSearchTerm}&quot;
        </td>
    </tr>
    )}
</tbody>
</table>
</div>

<div className="rp-detail-footer">
{saveStatus === "error" && (
<span className="rp-detail-footer-note rp-detail-footer-note--error">
    Couldn&apos;t save changes. Please try again.
</span>
)}
<div className="rp-detail-footer-actions">
<button
    className="role-cancel-btn"
    onClick={handleCancel}
    disabled={saveStatus === "saving" || isLockedRole}
>
    Cancel
</button>
<button
    className="role-save-btn"
    onClick={handleSave}
    disabled={saveStatus === "saving" || isLockedRole}
>
    <i className="bi bi-shield-check"></i>
    {saveLabel}
</button>
</div>
</div>
</div>
)}
</div>
</>
);
}
