import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  AuthError,
  assertNotLocked,
  clearFailures,
  isAdminSessionValid,
  lockMessage,
  recordFailure,
  startAdminSession,
} from "../utils/security";
import "../styles/styleLab.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (isAdminSessionValid()) return <Navigate to="/admin/dashboard" replace />;
  const submit = (event) => {
    event.preventDefault();
    try {
      assertNotLocked("admin");
    } catch (err) {
      if (err instanceof AuthError) { setError(err.message); return; }
    }
    if (email.trim().toLowerCase() === "admin@stylesphere.com" && password === "Admin@123") {
      clearFailures("admin");
      startAdminSession();
      localStorage.setItem("ss-admin-name", "Store Administrator");
      navigate("/admin/dashboard", { replace: true });
    } else {
      const result = recordFailure("admin");
      setPassword("");
      setError(result.retryAfterMs ? lockMessage(result.retryAfterMs) : "Invalid admin credentials. Please try again.");
    }
  };
  return <main className="ss-admin-login-page">
    <section className="ss-admin-login-card">
      <a className="ss-admin-brand" href="/">STYLESPHERE<span>ADMIN</span></a>
      <div className="ss-admin-login-mark">SS</div>
      <span className="ss-admin-kicker">SECURE STORE ACCESS</span>
      <h1>Welcome back.</h1>
      <p>Sign in to manage your StyleSphere store operations.</p>
      <form onSubmit={submit}>
        <label>Admin email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@stylesphere.com" required autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter admin password" required autoComplete="current-password" /></label>
        {error && <div className="ss-admin-error" role="alert">{error}</div>}
        <button type="submit">Sign in to Admin <span>→</span></button>
      </form>
      <div className="ss-admin-demo-credentials"><b>Demo login</b><span>Email: admin@stylesphere.com</span><span>Password: Admin@123</span></div>
      <a className="ss-admin-back-link" href="/">← Back to customer store</a>
      <small>Frontend demonstration only. Authentication is stored in this browser and is not secure for production.</small>
    </section>
  </main>;
}
