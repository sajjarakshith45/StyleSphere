import React, { useState } from "react";
import { readStorage, writeStorage } from "../utils/storage";
import { useToast } from "../context/ToastContext";

const KEY = "stylesphere-newsletter";
const EMAIL_RE = /^[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)+$/i;

const NewsletterForm = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (event) => {
    event.preventDefault();
    const clean = email.trim().toLowerCase();

    if (!EMAIL_RE.test(clean)) {
      setError("Please enter a valid email address.");
      return;
    }

    const list = readStorage(KEY, []);
    const subscribers = Array.isArray(list) ? list : [];

    if (subscribers.includes(clean)) {
      setError("");
      showToast("You're already subscribed.", "info");
      return;
    }

    writeStorage(KEY, [...subscribers, clean]);
    setEmail("");
    setError("");
    showToast("Thanks for subscribing! Use WELCOME10 on your first order.");
  };

  return (
    <div className="ss-newsletter">
      <div>
        <h5>Join the StyleSphere list</h5>
        <p>Style tips, new arrivals and a welcome coupon in your inbox.</p>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <div className="ss-newsletter-row">
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            placeholder="Enter your email"
            aria-label="Email address"
            aria-invalid={Boolean(error)}
          />
          <button type="submit">Subscribe</button>
        </div>
        {error && <small className="ss-newsletter-error">{error}</small>}
      </form>
    </div>
  );
};

export default NewsletterForm;
