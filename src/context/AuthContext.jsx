import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AuthError,
  assertNotLocked,
  checkRateLimit,
  clearFailures,
  cleanEmail,
  cleanName,
  dummyVerify,
  hashPassword,
  isSessionValid,
  isValidEmail,
  isValidName,
  lockMessage,
  MAX_EMAIL_LENGTH,
  newSessionMeta,
  recordFailure,
  validatePassword,
  verifyPassword,
  checkBreached,
  generateTotpSecret,
  logSecurityEvent,
  verifyTotp,
  MAX_PASSWORD_LENGTH,
} from "../utils/security";

const AuthContext = createContext(null);

const USERS_KEY = "stylesphere-users";
const SESSION_KEY = "stylesphere-user";
const ACTIVITY_THROTTLE_MS = 60 * 1000;

// Same message for "no such account" and "wrong password" so attackers
// cannot discover which emails are registered.
const BAD_CREDENTIALS = "Incorrect email or password.";

const assertNotBreached = async (password) => {
  const count = await checkBreached(password);
  if (count > 0) {
    throw new AuthError(
      `This password has appeared in ${count.toLocaleString("en-IN")} known data breaches. Please choose a different one.`
    );
  }
};

const loadSession = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!stored) return null;
    // Sessions created before this update have no expiry metadata.
    const session = stored.sid ? stored : { ...stored, ...newSessionMeta() };
    return isSessionValid(session) ? session : null;
  } catch {
    return null;
  }
};

const getUsers = () => {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
};

const saveUsers = (users, failMessage) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    throw new AuthError(failMessage);
  }
};

// Public user object (never contains password data or session internals).
const toPublicUser = (record) => ({
  id: record.id,
  name: record.name,
  email: record.email,
});

const checkPasswordRecord = async (record, password) => {
  // Legacy accounts stored the plain password. Verify, then upgrade to a hash.
  if (typeof record.password === "string") {
    return record.password === password;
  }
  return verifyPassword(password, record.credential);
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const user = useMemo(
    () => (session ? { id: session.id, name: session.name, email: session.email } : null),
    [session]
  );

  // Persist the session.
  useEffect(() => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore storage errors */
    }
  }, [session]);

  const startSession = useCallback((record) => {
    setSession({ ...toPublicUser(record), ...newSessionMeta() });
  }, []);

  const logout = useCallback(() => setSession(null), []);

  // Idle timeout, absolute expiry, activity tracking, cross-tab logout.
  useEffect(() => {
    if (!session) return undefined;

    let lastBump = Date.now();
    const bump = () => {
      const now = Date.now();
      if (now - lastBump < ACTIVITY_THROTTLE_MS) return;
      lastBump = now;
      setSession((current) => (current ? { ...current, lastActive: now } : current));
    };
    const check = () => {
      setSession((current) => (current && !isSessionValid(current) ? null : current));
    };
    const onStorage = (event) => {
      if (event.key === SESSION_KEY && !event.newValue) setSession(null);
    };

    const events = ["click", "keydown", "touchstart"];
    events.forEach((name) => window.addEventListener(name, bump, { passive: true }));
    window.addEventListener("storage", onStorage);
    const timer = setInterval(check, 30 * 1000);
    check();

    return () => {
      events.forEach((name) => window.removeEventListener(name, bump));
      window.removeEventListener("storage", onStorage);
      clearInterval(timer);
    };
  }, [session?.sid]); // eslint-disable-line react-hooks/exhaustive-deps

  const register = async (name, email, password) => {
    const safeName = cleanName(name);
    const safeEmail = cleanEmail(email);

    if (!safeName || !safeEmail || !password) {
      throw new AuthError("Please fill in all fields.");
    }
    if (!isValidName(safeName)) {
      throw new AuthError("Please enter a valid full name using 2–60 letters and spaces.");
    }
    if (!isValidEmail(safeEmail)) {
      throw new AuthError("Please enter a valid email address, such as name@example.com.");
    }
    const passwordError = validatePassword(password, { name: safeName, email: safeEmail });
    if (passwordError) throw new AuthError(passwordError);

    await assertNotBreached(password);

    // Max 5 sign-ups per 10 minutes from this browser (stops mass sign-ups).
    checkRateLimit("register", 5, 10 * 60 * 1000);

    const users = getUsers();
    if (users.some((item) => item.email === safeEmail)) {
      throw new AuthError("An account with this email already exists.");
    }

    const record = {
      id: crypto.randomUUID(),
      name: safeName,
      email: safeEmail,
      credential: await hashPassword(password), // salted PBKDF2 hash, never the password
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, record], "Unable to save your account in this browser.");
    logSecurityEvent(record.id, "register", "Account created");
    startSession(record);
    return toPublicUser(record);
  };

  const login = async (email, password, otpCode) => {
    const safeEmail = cleanEmail(email);
    const guardKey = `login:${safeEmail}`;

    if (!safeEmail || !password || password.length > MAX_PASSWORD_LENGTH || safeEmail.length > MAX_EMAIL_LENGTH) {
      throw new AuthError(BAD_CREDENTIALS);
    }

    // Locked? Stop before doing any work.
    assertNotLocked(guardKey);

    const users = getUsers();
    const record = users.find((item) => item.email === safeEmail);

    let ok = false;
    if (record) {
      ok = await checkPasswordRecord(record, password);
    } else {
      await dummyVerify();
    }

    if (!ok) {
      const result = recordFailure(guardKey);
      if (record) {
        logSecurityEvent(
          record.id,
          "failed",
          result.retryAfterMs > 0 ? "Failed sign-in, account temporarily locked" : "Failed sign-in attempt"
        );
      }
      if (result.retryAfterMs > 0) {
        throw new AuthError(lockMessage(result.retryAfterMs), {
          retryAfterMs: result.retryAfterMs,
          locked: true,
        });
      }
      throw new AuthError(
        result.attemptsLeft <= 2
          ? `${BAD_CREDENTIALS} ${result.attemptsLeft} attempt(s) left before a temporary lock.`
          : BAD_CREDENTIALS
      );
    }

    // Two-factor: password was right, now ask for the authenticator code.
    if (record.twoFactor?.enabled) {
      if (!otpCode) {
        throw new AuthError("Enter the 6-digit code from your authenticator app.", {
          needsCode: true,
        });
      }
      if (!(await verifyTotp(record.twoFactor.secret, otpCode))) {
        const result = recordFailure(guardKey);
        logSecurityEvent(record.id, "failed", "Wrong two-factor code");
        if (result.retryAfterMs > 0) {
          throw new AuthError(lockMessage(result.retryAfterMs), {
            retryAfterMs: result.retryAfterMs,
            locked: true,
          });
        }
        throw new AuthError("That code is incorrect or has expired. Please try again.", {
          needsCode: true,
        });
      }
    }

    clearFailures(guardKey);

    // Upgrade a legacy plain-text account to a salted hash on first sign-in.
    if (typeof record.password === "string") {
      const upgraded = { ...record, credential: await hashPassword(password) };
      delete upgraded.password;
      try {
        saveUsers(users.map((item) => (item.id === record.id ? upgraded : item)), "");
      } catch {
        /* sign-in still succeeds; upgrade retried next time */
      }
    }

    logSecurityEvent(record.id, "login", record.twoFactor?.enabled ? "Signed in with 2FA" : "Signed in");
    startSession(record);
    return toPublicUser(record);
  };

  // Update name / email of the logged-in user (frontend demo storage).
  const updateProfile = (name, email) => {
    if (!user) throw new AuthError("You need to be logged in.");

    const safeName = cleanName(name);
    const safeEmail = cleanEmail(email);

    if (!isValidName(safeName)) {
      throw new AuthError("Please enter a valid full name using 2–60 letters and spaces.");
    }
    if (!isValidEmail(safeEmail)) {
      throw new AuthError("Please enter a valid email address, such as name@example.com.");
    }

    const users = getUsers();
    if (users.some((item) => item.email === safeEmail && item.id !== user.id)) {
      throw new AuthError("Another account already uses this email.");
    }

    saveUsers(
      users.map((item) =>
        item.id === user.id ? { ...item, name: safeName, email: safeEmail } : item
      ),
      "Unable to save your changes in this browser."
    );

    setSession((current) => ({ ...current, name: safeName, email: safeEmail }));
    return { id: user.id, name: safeName, email: safeEmail };
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) throw new AuthError("You need to be logged in.");

    const guardKey = `pw:${user.id}`;
    assertNotLocked(guardKey);

    const users = getUsers();
    const record = users.find((item) => item.id === user.id);

    const ok = record ? await checkPasswordRecord(record, currentPassword) : false;
    if (!ok) {
      const result = recordFailure(guardKey);
      throw new AuthError(
        result.retryAfterMs
          ? "Too many failed attempts. Please try again later."
          : "Your current password is incorrect.",
        { retryAfterMs: result.retryAfterMs }
      );
    }
    clearFailures(guardKey);

    const passwordError = validatePassword(newPassword, user);
    if (passwordError) throw new AuthError(passwordError);

    if (newPassword === currentPassword) {
      throw new AuthError("Your new password must be different from the current one.");
    }

    await assertNotBreached(newPassword);

    const updated = { ...record, credential: await hashPassword(newPassword) };
    delete updated.password;
    saveUsers(
      users.map((item) => (item.id === user.id ? updated : item)),
      "Unable to save your new password in this browser."
    );
    logSecurityEvent(user.id, "password", "Password changed");
  };

  /* ---- Two-factor authentication (authenticator app / TOTP) ---- */
  const isTwoFactorEnabled = () =>
    Boolean(user && getUsers().find((item) => item.id === user.id)?.twoFactor?.enabled);

  const beginTwoFactor = () => {
    if (!user) throw new AuthError("You need to be logged in.");
    return generateTotpSecret();
  };

  const enableTwoFactor = async (secret, code) => {
    if (!user) throw new AuthError("You need to be logged in.");
    if (!(await verifyTotp(secret, code))) {
      throw new AuthError("That code is incorrect. Check your authenticator app and try again.");
    }
    saveUsers(
      getUsers().map((item) =>
        item.id === user.id ? { ...item, twoFactor: { enabled: true, secret } } : item
      ),
      "Unable to save two-factor settings in this browser."
    );
    logSecurityEvent(user.id, "2fa-on", "Two-factor authentication enabled");
  };

  const disableTwoFactor = async (password) => {
    if (!user) throw new AuthError("You need to be logged in.");
    const guardKey = `pw:${user.id}`;
    assertNotLocked(guardKey);
    const users = getUsers();
    const record = users.find((item) => item.id === user.id);
    if (!record || !(await checkPasswordRecord(record, password))) {
      const result = recordFailure(guardKey);
      throw new AuthError(
        result.retryAfterMs ? lockMessage(result.retryAfterMs) : "Your password is incorrect."
      );
    }
    clearFailures(guardKey);
    saveUsers(
      users.map((item) => {
        if (item.id !== user.id) return item;
        const { twoFactor: _removed, ...rest } = item; // eslint-disable-line no-unused-vars
        return rest;
      }),
      "Unable to save two-factor settings in this browser."
    );
    logSecurityEvent(user.id, "2fa-off", "Two-factor authentication disabled");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        isTwoFactorEnabled,
        beginTwoFactor,
        enableTwoFactor,
        disableTwoFactor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
