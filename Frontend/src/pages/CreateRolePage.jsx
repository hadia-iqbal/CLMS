import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRole } from "../components/PermissionMatrix/api";
import {
permissionCatalog,
actionColumns,
permKey,
totalPermissionSlots,
} from "../components/PermissionMatrix/permissionModules";
import PageHeader from "../components/PageHeader/PageHeader";
import "../components/PermissionMatrix/PermissionMatrix.css";

export default function CreateRolePage() {
const navigate = useNavigate();
const [roleName, setRoleName] = useState("");
const [description, setDescription] = useState("");
const [grantedPermissions, setGrantedPermissions] = useState([]);
const [saving, setSaving] = useState(false);
const [error, setError] = useState("");

function togglePermission(key) {
if (grantedPermissions.includes(key)) {
setGrantedPermissions(grantedPermissions.filter((k) => k !== key));
} else {
setGrantedPermissions([...grantedPermissions, key]);
}
}

function toggleModuleAll(module) {
const moduleKeys = actionColumns.map((col) => permKey(module.key, col.key));
const allOn = moduleKeys.every((k) => grantedPermissions.includes(k));
if (allOn) {
setGrantedPermissions(
grantedPermissions.filter((k) => !moduleKeys.includes(k)),
);
} else {
setGrantedPermissions(
Array.from(new Set([...grantedPermissions, ...moduleKeys])),
);
}
}

async function handleSave() {
setSaving(true);
setError("");
try {
await createRole({ name: roleName, description, grantedPermissions });
navigate("/roles-permissions"); // that page re-fetches roles, so the new one just shows up
} catch {
setError("Couldn't create the role. Please try again.");
setSaving(false);
}
}

return (
<>
<PageHeader
title="Create Role"
subtitle="Define a custom role and configure permissions to control what users can access and do"
/>

<div className="role-form-wrapper role-form-wrapper--full">
<div className="role-form-main">
<div className="role-form-card">
<h3 className="role-form-card-title">Role Details</h3>

<div className="role-form-grid">
<div className="role-form-field">
<label>Role Name *</label>
<input
type="text"
placeholder="e.g. Auditor"
value={roleName}
onChange={(e) => setRoleName(e.target.value)}
/>
</div>

<div className="role-form-field role-form-field-wide">
<label>Description</label>
<textarea
placeholder="Briefly describe the purpose of this role..."
value={description}
onChange={(e) => setDescription(e.target.value)}
/>
</div>
</div>
</div>

<div className="role-form-card">
<div className="role-permissions-header">
<h3 className="role-form-card-title">Permissions</h3>
<div className="permission-summary-inline">
{grantedPermissions.length} of {totalPermissionSlots()}{" "}
permissions selected
</div>
</div>

<div className="permission-matrix-wrapper permission-matrix-wrapper--full">
<table className="permission-matrix permission-matrix--full">
<thead>
<tr>
<th className="matrix-module-col">Module / Action</th>
{actionColumns.map((col) => (
<th key={col.key}>{col.label}</th>
))}
</tr>
</thead>
<tbody>
{permissionCatalog.map((m) => (
<tr key={m.key}>
<td
className="matrix-module-cell"
onClick={() => toggleModuleAll(m)}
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
<label className="rp-checkbox-wrap">
<input
type="checkbox"
checked={grantedPermissions.includes(key)}
onChange={() => togglePermission(key)}
/>
<span className="rp-checkbox-mark"></span>
</label>
</td>
);
})}
</tr>
))}
</tbody>
</table>
</div>
</div>
</div>
</div>

<div className="role-form-footer">
{error && (
<span className="rp-detail-footer-note rp-detail-footer-note--error">
{error}
</span>
)}
<button
className="role-cancel-btn"
onClick={() => navigate("/roles-permissions")}
disabled={saving}
>
Cancel
</button>
<button
className="role-save-btn"
onClick={handleSave}
disabled={!roleName.trim() || saving}
>
<i className="bi bi-shield-check"></i>
{saving ? "Saving..." : "Save Role"}
</button>
</div>
</>
);
}
