
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  cleanEmail,
  cleanName,
  isValidEmail,
  isValidName,
  looksLikeBot,
  validatePassword,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
} from "../utils/security";
import useCapsLock from "../hooks/useCapsLock";
import { CapsLockHint, PasswordGenerator, StrengthMeter } from "../components/PasswordTools";
import "../styles/auth.css";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [caps, capsHandlers] = useCapsLock();
  const [needsCode, setNeedsCode] = useState(false);
  const [otp, setOtp] = useState("");
  const [lockedUntil, setLockedUntil] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [honeypot, setHoneypot] = useState("");
  const renderedAt = useRef(0);
  useEffect(() => {
    renderedAt.current = Date.now();
  }, []);

  // Countdown while the account is temporarily locked after failed attempts.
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

  const resetForm = () => {
    setError("");
    setLockedUntil(0);
    setNeedsCode(false);
    setOtp("");
    renderedAt.current = Date.now();
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  const switchMode = () => {
    resetForm();
    setIsRegister((current) => !current);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || lockedUntil) return;
    setError("");

    // Bots fill the hidden field or submit instantly.
    if (looksLikeBot(honeypot, renderedAt.current)) {
      setError("Please wait a moment and try again.");
      renderedAt.current = Date.now() - 500;
      return;
    }

    const safeEmail = cleanEmail(email);

    if (!isValidEmail(safeEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        const safeName = cleanName(name);
        if (!isValidName(safeName)) {
          setError("Enter a valid full name (2–60 letters, spaces, apostrophes, dots or hyphens).");
          return;
        }
        const passwordError = validatePassword(password, { name: safeName, email: safeEmail });
        if (passwordError) {
          setError(passwordError);
          return;
        }
        if (password !== confirmPassword) {
          setError("Passwords do not match.");
          return;
        }

        await register(safeName, safeEmail, password);
      } else {
        await login(safeEmail, password, needsCode ? otp : undefined);
      }

      // Return to the home page after login or registration.
      navigate("/", { replace: true });
    } catch (err) {
      if (err.retryAfterMs) setLockedUntil(Date.now() + err.retryAfterMs);
      if (err.needsCode) {
        // Password was correct: keep it and ask for the authenticator code.
        setNeedsCode(true);
        setOtp("");
        setError(needsCode ? err.message : "");
        return;
      }
      setNeedsCode(false);
      setError(err.message || "Something went wrong.");
      setPassword("");
      setConfirmPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          STYLES<span>PHERE</span>
        </div>

        <p className="auth-eyebrow">
          {isRegister ? "JOIN THE COMMUNITY" : "WELCOME BACK"}
        </p>

        <h1>
          {isRegister ? "Create your account" : "Sign in to StyleSphere"}
        </h1>

        <p className="auth-description">
          {isRegister
            ? "Create an account to personalize your shopping experience."
            : "Sign in to discover styles made for you."}
        </p>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="on">
          {/* Honeypot: hidden from people, filled in by bots */}
          <div className="auth-hp" aria-hidden="true">
            <label htmlFor="auth-website">Website</label>
            <input
              id="auth-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>

          {isRegister && (
            <>
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                maxLength={60}
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </>
          )}

          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            maxLength={MAX_EMAIL_LENGTH}
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            maxLength={MAX_PASSWORD_LENGTH}
            placeholder={
              isRegister ? "At least 8 characters" : "Enter your password"
            }
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            readOnly={needsCode}
            {...capsHandlers}
          />
          <CapsLockHint on={caps} />

          {isRegister && (
            <>
              <StrengthMeter password={password} />
              <PasswordGenerator
                onUse={(value) => {
                  setPassword(value);
                  setConfirmPassword(value);
                }}
              />
            </>
          )}

          {needsCode && !isRegister && (
            <>
              <label htmlFor="auth-otp">Authenticator code</label>
              <input
                id="auth-otp"
                className="auth-otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                autoFocus
                required
              />
              <small className="auth-field-error" style={{ color: "#766e65" }}>
                Open your authenticator app and enter the 6-digit code for StyleSphere.
              </small>
            </>
          )}

          {isRegister && (
            <>
              <label htmlFor="auth-confirm-password">
                Confirm password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                autoComplete="new-password"
                maxLength={MAX_PASSWORD_LENGTH}
                placeholder="Enter your password again"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
              />
            </>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting || Boolean(lockedUntil)}
          >
            {lockedUntil
              ? `Locked – try again in ${secondsLeft}s`
              : submitting
              ? "Please wait…"
              : isRegister
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? "Already have an account? "
            : "Don't have an account? "}

          <button
            type="button"
            className="auth-switch-button"
            onClick={switchMode}
          >
            {isRegister ? "Sign in" : "Create an account"}
          </button>
        </p>

        <Link className="auth-back" to="/">
          Continue to Home
        </Link>
      </section>
    </main>
  );
}
