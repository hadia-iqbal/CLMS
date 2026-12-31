import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../Context/AppContext";
import "./LoginPage.css";

export default function LoginPage() {
const navigate = useNavigate();
const { login } = useApp();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

async function handleSubmit(e) {
e.preventDefault();
setError("");
setLoading(true);

try {
await login(email, password);
navigate("/dashboard");
} catch (err) {
setError(err.message || "Invalid email or password");
} finally {
setLoading(false);
}
}

return (
<div className="login-wrapper">
<div className="login-card row g-0">
<div className="login-side col-md-6">
<div className="brand-row d-flex align-items-center gap-3 mb-5">
<div className="brand-icon">
<i className="bi bi-shield-check"></i>
</div>
<div>
<div className="brand-title">CLMS Enterprise</div>
<div className="brand-subtitle">
Contract & License Governance
</div>
</div>
</div>

<h1 className="login-heading">
One controlled register for IT commercial assets.
</h1>

<p className="login-desc">
Track ownership, spend, renewals, license utilization, vendors,
access, and audit evidence.
</p>

<ul className="feature-list">
<li>
<span className="feature-check">
<i className="bi bi-check"></i>
</span>
Enterprise dashboard and alerts
</li>
<li>
<span className="feature-check">
<i className="bi bi-check"></i>
</span>
Contract and license lifecycle
</li>
<li>
<span className="feature-check">
<i className="bi bi-check"></i>
</span>
Role-based access and audit
</li>
</ul>
</div>

<div className="login-form-side col-md-6">
<div className="form-inner">
<h2 className="form-title">Sign in</h2>

<form onSubmit={handleSubmit}>
<div className="form-group">
<label htmlFor="email">Email</label>
<input
type="email"
id="email"
className="form-input"
value={email}
onChange={(e) => setEmail(e.target.value)}
required
/>
</div>

<div className="form-group">
<label htmlFor="password">Password</label>
<input
type="password"
id="password"
className="form-input"
value={password}
onChange={(e) => setPassword(e.target.value)}
required
/>
</div>

{error && <div className="form-error">{error}</div>}

<button type="submit" className="signin-btn" disabled={loading}>
{loading ? "Signing in..." : "Sign in"}
</button>
</form>
</div>
</div>
</div>
</div>
);
}
