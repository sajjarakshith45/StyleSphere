import { useState } from "react";
import { estimateStrength, generatePassword } from "../utils/security";

export function CapsLockHint({ on }) {
  if (!on) return null;
  return (
    <small className="auth-caps" role="status">
      <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" /> Caps Lock is on
    </small>
  );
}

export function StrengthMeter({ password }) {
  if (!password) return null;
  const { score, label, crackTime, bits } = estimateStrength(password);
  return (
    <div className={`auth-meter s${score}`} aria-live="polite">
      <div className="auth-meter-bars" aria-hidden="true">
        <i /><i /><i /><i />
      </div>
      <div className="auth-meter-text">
        <strong>{label}</strong>
        <span>
          Would take about {crackTime} to crack · {bits} bits
        </span>
      </div>
    </div>
  );
}

export function PasswordGenerator({ onUse }) {
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    const value = generatePassword(16);
    onUse(value);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: password is still filled in and visible */
    }
  };

  return (
    <button type="button" className="auth-generate" onClick={generate}>
      <i className="bi bi-magic" aria-hidden="true" />
      {copied ? " Generated and copied to clipboard" : " Suggest a strong password"}
    </button>
  );
}
