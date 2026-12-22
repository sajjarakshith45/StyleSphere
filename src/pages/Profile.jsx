import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";
import { useToast } from "../context/ToastContext";
import { readStorage } from "../utils/storage";
import SecurityPanel from "../components/SecurityPanel";

const count = (key) => {
  const value = readStorage(key, []);
  return Array.isArray(value) ? value.length : 0;
};

const strengthOf = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
};

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

const Profile = () => {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const { wishlist } = useShop();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileError, setProfileError] = useState("");

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState("");

  if (!user) return <Navigate to="/login" replace />;

  const orders = count("stylesphere-orders");
  const addresses = count("stylesphere-addresses");
  const strength = strengthOf(pw.next);

  const saveProfile = (event) => {
    event.preventDefault();
    try {
      updateProfile(name, email);
      setEditing(false);
      setProfileError("");
      showToast("Your profile has been updated.");
    } catch (err) {
      setProfileError(err.message);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    if (pw.next !== pw.confirm) {
      setPwError("New password and confirmation do not match.");
      return;
    }
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: "", next: "", confirm: "" });
      setPwError("");
      showToast("Password changed successfully.");
    } catch (err) {
      setPwError(err.message);
    }
  };

  return (
    <main className="container py-5 ss-profile-page">
      <div className="ss-profile-hero">
        <div className="ss-profile-avatar" aria-hidden="true">
          {user.name?.[0]?.toUpperCase() || "S"}
        </div>
        <div>
          <span className="ss-modal-eyebrow">YOUR ACCOUNT</span>
          <h1>Hello, {user.name?.split(" ")[0] || "there"}</h1>
          <p>{user.email}</p>
        </div>
      </div>

      <div className="ss-profile-stats">
        <Link to="/profile/orders"><i className="bi bi-box-seam" /><strong>{orders}</strong><span>Orders</span></Link>
        <Link to="/wishlist"><i className="bi bi-heart" /><strong>{wishlist.length}</strong><span>Wishlist</span></Link>
        <Link to="/profile/addresses"><i className="bi bi-geo-alt" /><strong>{addresses}</strong><span>Addresses</span></Link>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <section className="ss-profile-card">
            <div className="ss-profile-card-head">
              <h2>Account details</h2>
              {!editing && (
                <button type="button" className="ss-link-btn" onClick={() => setEditing(true)}>
                  <i className="bi bi-pencil-square" aria-hidden="true" /> Edit
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={saveProfile} noValidate>
                <label htmlFor="pf-name">Full name</label>
                <input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />

                <label htmlFor="pf-email">Email address</label>
                <input id="pf-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />

                {profileError && <p className="ss-form-error" role="alert">{profileError}</p>}

                <div className="ss-form-actions">
                  <button type="submit" className="ss-btn-primary">Save changes</button>
                  <button
                    type="button"
                    className="ss-btn-ghost"
                    onClick={() => {
                      setEditing(false);
                      setName(user.name);
                      setEmail(user.email);
                      setProfileError("");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl className="ss-profile-details">
                <div><dt>Full name</dt><dd>{user.name || "Not provided"}</dd></div>
                <div><dt>Email address</dt><dd>{user.email || "Not provided"}</dd></div>
              </dl>
            )}
          </section>
        </div>

        <div className="col-lg-6">
          <section className="ss-profile-card">
            <div className="ss-profile-card-head"><h2>Change password</h2></div>

            <form onSubmit={savePassword} noValidate>
              <label htmlFor="pw-current">Current password</label>
              <input
                id="pw-current"
                type={showPw ? "text" : "password"}
                value={pw.current}
                onChange={(e) => setPw({ ...pw, current: e.target.value })}
                autoComplete="current-password"
              />

              <label htmlFor="pw-next">New password</label>
              <input
                id="pw-next"
                type={showPw ? "text" : "password"}
                value={pw.next}
                onChange={(e) => setPw({ ...pw, next: e.target.value })}
                autoComplete="new-password"
              />

              {pw.next && (
                <div className={`ss-strength s${strength}`}>
                  <div><i /><i /><i /><i /></div>
                  <small>{STRENGTH_LABELS[strength]}</small>
                </div>
              )}

              <label htmlFor="pw-confirm">Confirm new password</label>
              <input
                id="pw-confirm"
                type={showPw ? "text" : "password"}
                value={pw.confirm}
                onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                autoComplete="new-password"
              />

              <label className="ss-check">
                <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} />
                Show passwords
              </label>

              {pwError && <p className="ss-form-error" role="alert">{pwError}</p>}

              <button type="submit" className="ss-btn-primary">Update password</button>
            </form>
          </section>
        </div>
      </div>

      <SecurityPanel />

      <div className="d-flex flex-wrap gap-2 mt-4">
        <Link to="/shop" className="btn btn-dark">Continue Shopping</Link>
        <button type="button" className="btn btn-outline-danger" onClick={logout}>
          <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
          Logout
        </button>
      </div>
    </main>
  );
};

export default Profile;
