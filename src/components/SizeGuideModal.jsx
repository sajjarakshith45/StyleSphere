import React, { useEffect, useState } from "react";

const CHARTS = {
  Men: {
    head: ["Size", "Chest", "Waist", "Shoulder"],
    rows: [
      ["S", 36, 30, 16.5],
      ["M", 38, 32, 17.5],
      ["L", 40, 34, 18.5],
      ["XL", 42, 36, 19.5],
      ["XXL", 44, 38, 20.5],
    ],
  },
  Women: {
    head: ["Size", "Bust", "Waist", "Hip"],
    rows: [
      ["XS", 32, 25, 35],
      ["S", 34, 27, 37],
      ["M", 36, 29, 39],
      ["L", 38, 31, 41],
      ["XL", 40, 33, 43],
    ],
  },
  Unisex: {
    head: ["Size", "Chest", "Waist", "Length"],
    rows: [
      ["S", 38, 31, 27],
      ["M", 40, 33, 28],
      ["L", 42, 35, 29],
      ["XL", 44, 37, 30],
      ["XXL", 46, 39, 31],
    ],
  },
};

const SizeGuideModal = ({ isOpen, onClose, category }) => {
  const [unit, setUnit] = useState("in");
  const chart = CHARTS[category] || CHARTS.Unisex;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const convert = (value) => (unit === "in" ? value : Math.round(value * 2.54));

  return (
    <div className="ss-modal-backdrop" onClick={onClose}>
      <div
        className="ss-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ss-size-guide-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="ss-modal-header">
          <div>
            <span className="ss-modal-eyebrow">FIT HELP</span>
            <h3 id="ss-size-guide-title">{category || "General"} Size Guide</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close size guide">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        <div className="ss-unit-toggle" role="group" aria-label="Measurement unit">
          <button type="button" className={unit === "in" ? "active" : ""} onClick={() => setUnit("in")}>
            Inches
          </button>
          <button type="button" className={unit === "cm" ? "active" : ""} onClick={() => setUnit("cm")}>
            Centimetres
          </button>
        </div>

        <div className="ss-size-table-wrap">
          <table className="ss-size-table">
            <thead>
              <tr>
                {chart.head.map((heading) => (
                  <th key={heading}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.rows.map(([size, ...values]) => (
                <tr key={size}>
                  <th scope="row">{size}</th>
                  {values.map((value, index) => (
                    <td key={index}>{convert(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="ss-measure-tips">
          <li>Measure over light clothing with the tape snug, not tight.</li>
          <li>Between two sizes? Choose the larger size for a relaxed fit.</li>
          <li>Measurements are body sizes and are a guide only.</li>
        </ul>
      </div>
    </div>
  );
};

export default SizeGuideModal;
