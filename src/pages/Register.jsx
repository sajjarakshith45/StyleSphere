import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  cleanEmail,
  cleanName,
  isCommonPassword,
  isValidEmail,
  isValidName,
  looksLikeBot,
  passwordRules as getPasswordRules,
  validatePassword,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
} from "../utils/security";
import useCapsLock from "../hooks/useCapsLock";
import { CapsLockHint, PasswordGenerator, StrengthMeter } from "../components/PasswordTools";
import "../styles/auth.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [caps, capsHandlers] = useCapsLock();
  const [lockedUntil, setLockedUntil] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [honeypot, setHoneypot] = useState("");
  const renderedAt = useRef(0);
  useEffect(() => {
    renderedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!lockedUntil) return undefined;
    const tick = () => {
      const left = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (left <= 0) {
        setLockedUntil(0);
        setSecondsLeft(0);
        setError("");
      } else {
        setSecondsLeft(left);
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const passwordRules = useMemo(() => getPasswordRules(password), [password]);
  const passwordValid = Object.values(passwordRules).every(Boolean);
  const passwordCommon = passwordValid && isCommonPassword(password);
  const emailValid = isValidEmail(cleanEmail(email));
  const nameValid = isValidName(cleanName(name));
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const markTouched = (field) => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || lockedUntil) return;
    setError("");
    setTouched({ name: true, email: true, password: true, confirmPassword: true });

    if (looksLikeBot(honeypot, renderedAt.current)) {
      setError("Please wait a moment and try again.");
      renderedAt.current = Date.now() - 500;
      return;
    }

    const safeName = cleanName(name);
    const safeEmail = cleanEmail(email);

    if (!nameValid) {
      setError("Enter a valid full name (2–60 characters; letters, spaces, apostrophes, dots or hyphens).");
      return;
    }
    if (!emailValid) {
      setError("Enter a valid email address in the format name@example.com.");
      return;
    }
    if (!passwordValid) {
      setError("Your password must meet all five password requirements.");
      return;
    }
    const passwordError = validatePassword(password, { name: safeName, email: safeEmail });
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register(safeName, safeEmail, password);
      navigate("/profile", { replace: true });
    } catch (err) {
      if (err.retryAfterMs) setLockedUntil(Date.now() + err.retryAfterMs);
      setError(err.message || "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  };

  const Rule = ({ valid, children }) => (
    <li className={valid ? "is-valid" : ""}>
      <i className={`bi ${valid ? "bi-check-circle-fill" : "bi-circle"}`} aria-hidden="true" />
      {children}
    </li>
  );

  return (
    <main className="auth-page">
      <section className="auth-card auth-register-card">
        <div className="auth-brand">STYLES<span>PHERE</span></div>
        <p className="auth-eyebrow">JOIN THE COMMUNITY</p>
        <h1>Create your account</h1>
        <p className="auth-description">Sign up to make your shopping experience personal.</p>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* Honeypot: hidden from people, filled in by bots */}
          <div className="auth-hp" aria-hidden="true">
            <label htmlFor="register-website">Website</label>
            <input
              id="register-website" type="text" tabIndex={-1} autoComplete="off"
              value={honeypot} onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>

          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name" type="text" autoComplete="name" maxLength={60}
            placeholder="Enter your full name" value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => markTouched("name")} required
            aria-invalid={Boolean(touched.name && name && !nameValid)}
          />
          {touched.name && name && !nameValid && <small className="auth-field-error">Use 2–60 characters. Avoid numbers and special symbols.</small>}

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email" type="email" autoComplete="email" inputMode="email" maxLength={MAX_EMAIL_LENGTH}
            placeholder="you@example.com" value={email}
            onChange={(event) => setEmail(event.target.value)}
            onBlur={() => markTouched("email")} required
            pattern="[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+"
            aria-invalid={Boolean(touched.email && email && !emailValid)}
          />
          {touched.email && email && !emailValid && <small className="auth-field-error">Enter a valid email address containing @ and a domain, e.g. name@example.com.</small>}

          <label htmlFor="register-password">Password</label>
          <div className="auth-password-wrap">
            <input
              id="register-password" type={showPassword ? "text" : "password"}
              autoComplete="new-password" maxLength={MAX_PASSWORD_LENGTH} placeholder="Create a strong password"
              value={password} onChange={(event) => setPassword(event.target.value)}
              onBlur={() => markTouched("password")} required
              aria-describedby="register-password-rules"
              {...capsHandlers}
            />
            <button type="button" className="auth-password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
              <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true" />
            </button>
          </div>
          <CapsLockHint on={caps} />
          <StrengthMeter password={password} />
          <PasswordGenerator
            onUse={(value) => {
              setPassword(value);
              setConfirmPassword(value);
              setShowPassword(true);
              setShowConfirmPassword(true);
            }}
          />
          <ul className="auth-password-rules" id="register-password-rules">
            <Rule valid={passwordRules.length}>At least 8 characters</Rule>
            <Rule valid={passwordRules.uppercase}>One uppercase letter (A–Z)</Rule>
            <Rule valid={passwordRules.lowercase}>One lowercase letter (a–z)</Rule>
            <Rule valid={passwordRules.number}>One number (0–9)</Rule>
            <Rule valid={passwordRules.special}>One special character (!@#$ etc.)</Rule>
          </ul>
          {passwordCommon && <small className="auth-field-error">This password is too common. Please choose something harder to guess.</small>}

          <label htmlFor="confirm-password">Confirm password</label>
          <div className="auth-password-wrap">
            <input
              id="confirm-password" type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password" maxLength={MAX_PASSWORD_LENGTH} placeholder="Enter password again"
              value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}
              onBlur={() => markTouched("confirmPassword")} required
              aria-invalid={Boolean(touched.confirmPassword && confirmPassword && !passwordsMatch)}
            />
            <button type="button" className="auth-password-toggle" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}>
              <i className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true" />
            </button>
          </div>
          {touched.confirmPassword && confirmPassword && !passwordsMatch && <small className="auth-field-error">Both passwords must match.</small>}

          <button className="auth-submit" type="submit" disabled={submitting || Boolean(lockedUntil)}>
            {lockedUntil ? `Locked – try again in ${secondsLeft}s` : submitting ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        <Link className="auth-back" to="/shop">Continue shopping</Link>
      </section>
    </main>
  );
}
