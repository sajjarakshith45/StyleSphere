import React, { useState } from "react";

const FAQS = [
  ["How do I track my order?", "Open My Orders from your account menu. Every order shows a live progress tracker."],
  ["Can I cancel an order?", "Yes. Orders can be cancelled from My Orders until they have been shipped."],
  ["How do coupon codes work?", "Enter a code in the Offers box at checkout. Available demo codes are listed there, such as WELCOME10 and FREESHIP."],
  ["How do I find my size?", "Use the Size Guide link on any product page to compare measurements in inches or centimetres."],
  ["Is there free shipping?", "Orders of ₹999 and above ship free. Otherwise a flat ₹99 fee applies."],
  ["How can I change my details?", "Go to Account Details to update your name, email or password."],
];

const FaqAccordion = () => {
  const [open, setOpen] = useState(0);

  return (
    <section className="ss-faq" aria-label="Frequently asked questions">
      <h2>Frequently asked questions</h2>
      {FAQS.map(([question, answer], index) => (
        <div className={`ss-faq-item ${open === index ? "open" : ""}`} key={question}>
          <button
            type="button"
            aria-expanded={open === index}
            onClick={() => setOpen(open === index ? -1 : index)}
          >
            <span>{question}</span>
            <i className="bi bi-chevron-down" aria-hidden="true" />
          </button>
          {open === index && <p>{answer}</p>}
        </div>
      ))}
    </section>
  );
};

export default FaqAccordion;
