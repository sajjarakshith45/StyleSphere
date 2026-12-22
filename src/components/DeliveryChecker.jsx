import React, { useState } from "react";
import { readStorage, writeStorage } from "../utils/storage";

const KEY = "stylesphere-pincode";

const formatDay = (date) =>
  date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

// Demo estimate based only on the first PIN digit — no real courier data.
const estimate = (pin) => {
  const zone = Number(pin[0]);
  const days = 2 + (zone % 4);
  const from = new Date();
  from.setDate(from.getDate() + days);
  const to = new Date();
  to.setDate(to.getDate() + days + 2);
  return { from, to, cod: zone !== 9 };
};

const DeliveryChecker = () => {
  const [pin, setPin] = useState(() => String(readStorage(KEY, "") || ""));
  const [result, setResult] = useState(() => (/^[1-9]\d{5}$/.test(pin) ? estimate(pin) : null));
  const [error, setError] = useState("");

  const check = (event) => {
    event.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pin)) {
      setResult(null);
      setError("Enter a valid 6-digit PIN code.");
      return;
    }
    setError("");
    writeStorage(KEY, pin);
    setResult(estimate(pin));
  };

  return (
    <div className="ss-delivery-checker">
      <h4>
        <i className="bi bi-geo-alt" aria-hidden="true" /> Check delivery
      </h4>

      <form onSubmit={check} noValidate>
        <input
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(event) => {
            setPin(event.target.value.replace(/\D/g, ""));
            setError("");
          }}
          placeholder="Enter PIN code"
          aria-label="Delivery PIN code"
          aria-invalid={Boolean(error)}
        />
        <button type="submit">Check</button>
      </form>

      {error && <p className="ss-delivery-error">{error}</p>}

      {result && !error && (
        <ul className="ss-delivery-result">
          <li>
            <i className="bi bi-truck" aria-hidden="true" />
            Estimated delivery: <strong>{formatDay(result.from)} – {formatDay(result.to)}</strong>
          </li>
          <li>
            <i className={`bi ${result.cod ? "bi-cash-coin" : "bi-credit-card"}`} aria-hidden="true" />
            {result.cod ? "Cash on Delivery available" : "Prepaid orders only for this area"}
          </li>
        </ul>
      )}
    </div>
  );
};

export default DeliveryChecker;
