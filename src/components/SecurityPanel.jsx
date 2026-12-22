import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getSecurityLog, totpUri } from "../utils/security";

const EVENT_META = {
  login: { icon: "bi-box-arrow-in-right", tone: "ok", title: "Signed in" },
  register: { icon: "bi-person-plus", tone: "ok", title: "Account created" },
  failed: { icon: "bi-shield-exclamation", tone: "bad", title: "Failed sign-in" },
  password: { icon: "bi-key", tone: "info", title: "Password changed" },
  "2fa-on": { icon: "bi-shield-lock", tone: "ok", title: "Two-factor enabled" },
  "2fa-off": { icon: "bi-shield-slash", tone: "bad", title: "Two-factor disabled" },
};

const formatWhen = (ms) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function SecurityPanel() {
  const { user, isTwoFactorEnabled, beginTwoFactor, enableTwoFactor, disableTwoFactor } = useAuth();
  const { showToast } = useToast();

  const [enabled, setEnabled] = useState(() => isTwoFactorEnabled());
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [disabling, setDisabling] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState(() => getSecurityLog(user.id));

  const refreshLog = () => setLog(getSecurityLog(user.id));

  const startSetup = () => {
    setError("");
    setCode("");
    setSecret(beginTwoFactor());
  };

  const confirm = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await enableTwoFactor(secret, code);
      setEnabled(true);
      setSecret("");
      setCode("");
      setError("");
      refreshLog();
      showToast("Two-factor authentication is now on.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await disableTwoFactor(password);
      setEnabled(false);
      setDisabling(false);
      setPassword("");
      setError("");
      refreshLog();
      showToast("Two-factor authentication turned off.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="row g-4 mt-1">
      <div className="col-lg-6">
        <section className="ss-profile-card">
          <div className="ss-profile-card-head">
            <h2>Two-factor authentication</h2>
            <span className={enabled ? "ss-badge-on" : "ss-badge-off"}>{enabled ? "ON" : "OFF"}</span>
          </div>

          {!enabled && !secret && (
            <>
              <p className="small text-muted">
                Add a second step at sign-in using an authenticator app (Google Authenticator,
                Microsoft Authenticator, Authy, 1Password…). Even if your password leaks, nobody can sign in without your phone.
              </p>
              <button type="button" className="ss-btn-primary" onClick={startSetup}>Set up two-factor</button>
            </>
          )}

          {!enabled && secret && (
            <form onSubmit={confirm} noValidate>
              <p className="small text-muted mb-1">
                1. In your authenticator app choose <b>Add account → Enter a setup key</b> and type this key
                (account name: {user.email}, type: time-based):
              </p>
              <code className="ss-2fa-secret">{secret.match(/.{1,4}/g).join(" ")}</code>
              <a className="small" href={totpUri(secret, user.email)}>Open in authenticator app (mobile)</a>
              <label htmlFor="tfa-code" className="mt-3">2. Enter the 6-digit code it shows</label>
              <input
                id="tfa-code" className="auth-otp" inputMode="numeric" autoComplete="one-time-code"
                maxLength={6} placeholder="000000" value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              />
              {error && <p className="ss-form-error" role="alert">{error}</p>}
              <div className="ss-form-actions">
                <button type="submit" className="ss-btn-primary" disabled={busy || code.length !== 6}>Verify &amp; turn on</button>
                <button type="button" className="ss-btn-ghost" onClick={() => { setSecret(""); setError(""); }}>Cancel</button>
              </div>
            </form>
          )}

          {enabled && !disabling && (
            <>
              <p className="small text-muted">
                You'll be asked for a code from your authenticator app each time you sign in.
              </p>
              <button type="button" className="ss-btn-ghost" onClick={() => { setDisabling(true); setError(""); }}>
                Turn off two-factor
              </button>
            </>
          )}

          {enabled && disabling && (
            <form onSubmit={turnOff} noValidate>
              <label htmlFor="tfa-pw">Confirm with your password</label>
              <input
                id="tfa-pw" type="password" autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)}
              />
              {error && <p className="ss-form-error" role="alert">{error}</p>}
              <div className="ss-form-actions">
                <button type="submit" className="ss-btn-primary" disabled={busy || !password}>Turn off</button>
                <button type="button" className="ss-btn-ghost" onClick={() => { setDisabling(false); setPassword(""); setError(""); }}>Cancel</button>
              </div>
            </form>
          )}
        </section>
      </div>

      <div className="col-lg-6">
        <section className="ss-profile-card">
          <div className="ss-profile-card-head"><h2>Security activity</h2></div>
          {log.length === 0 ? (
            <p className="small text-muted">No activity recorded yet.</p>
          ) : (
            <ul className="ss-activity">
              {log.slice(0, 8).map((item, index) => {
                const meta = EVENT_META[item.type] || EVENT_META.login;
                return (
                  <li key={`${item.at}-${index}`}>
                    <i className={`bi ${meta.icon} ${meta.tone}`} aria-hidden="true" />
                    <div>
                      <strong>{meta.title}</strong>
                      {item.detail && item.detail !== meta.title && <span> – {item.detail}</span>}
                      <small>{formatWhen(item.at)} · {item.device}</small>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <small className="text-muted">See something you don't recognise? Change your password right away.</small>
        </section>
      </div>
    </div>
  );
}
