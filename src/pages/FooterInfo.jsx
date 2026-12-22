import React from "react";
import { Link, useLocation } from "react-router-dom";
import FaqAccordion from "../components/FaqAccordion";
import "../styles/features.css";

const content = {
  "/help": {
    eyebrow: "WE ARE HERE TO HELP",
    title: "Help Center",
    intro: "Find answers to common questions about shopping with StyleSphere.",
    sections: [
      ["Orders", "You can review your orders from My Account after signing in. Order status and confirmation details are available in your order history."],
      ["Products and sizing", "Product descriptions show the available sizes, colours and other details. Check the product page before adding an item to your cart."],
      ["Account support", "For account access issues, use the sign-in and registration pages. Make sure you enter the email address associated with your account."],
    ],
  },
  "/contact": {
    eyebrow: "GET IN TOUCH",
    title: "Contact Us",
    intro: "We would love to hear from you. Reach out to the StyleSphere team for help with your shopping experience.",
    sections: [
      ["Customer support", "Email: support@stylesphere.example"],
      ["Before you contact us", "Please include your order number (if applicable) and a short description of the issue so our team can understand your request."],
    ],
  },
  "/shipping": {
    eyebrow: "DELIVERY DETAILS",
    title: "Shipping Information",
    intro: "Shipping availability, charges and delivery estimates are shown during checkout when supported by the store configuration.",
    sections: [
      ["Delivery address", "Please check your delivery address carefully before placing an order."],
      ["Order updates", "Keep your order confirmation details to hand when checking on an order."],
      ["Note", "This demo storefront does not currently connect to a live courier or shipping-rate service."],
    ],
  },
  "/returns": {
    eyebrow: "SHOP WITH CONFIDENCE",
    title: "Returns Policy",
    intro: "Please review the product details carefully before placing an order.",
    sections: [
      ["Requesting a return", "For a return enquiry, contact customer support with your order number and the reason for your request."],
      ["Product condition", "Keep items unused and retain original packaging until you have confirmed the return process."],
      ["Demo notice", "This demo storefront does not currently process return requests or refunds automatically."],
    ],
  },
};

export default function FooterInfo() {
  const { pathname } = useLocation();
  const page = content[pathname] || content["/help"];

  return (
    <main className="container py-5 ss-footer-info-page">
      <p className="ss-footer-info-eyebrow">{page.eyebrow}</p>
      <h1>{page.title}</h1>
      <p className="ss-footer-info-intro">{page.intro}</p>
      <div className="ss-footer-info-sections">
        {page.sections.map(([heading, body]) => (
          <section className="ss-footer-info-section" key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
      {pathname === "/help" && <FaqAccordion />}
      <Link to="/" className="ss-footer-info-back">Back to StyleSphere</Link>
    </main>
  );
}
