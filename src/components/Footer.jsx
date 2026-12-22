
import React from "react";
import "../styles/footer.css";
import { Link } from "react-router-dom";
import NewsletterForm from "./NewsletterForm";

const Footer = () => {
  return (
    <footer className="ss-footer">
      <div className="container">
        <div className="row g-4">

          <div className="col-lg-4 col-md-6">
            <Link to="/" className="ss-footer-logo">
              StyleSphere
            </Link>

            <p className="ss-footer-description">
              Discover your style. Build your look.
              Explore fashion that matches your personality,
              preferences, and budget.
            </p>

            <div className="ss-social-links">
              <a href="https://instagram.com" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>

              <a href="https://pinterest.com" aria-label="Pinterest">
                <i className="bi bi-pinterest"></i>
              </a>

              <a href="https://facebook.com" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-6 col-6">
            <h5>Shop</h5>
            <Link to="/shop">All Products</Link>
            <Link to="/shop?category=Men">Men</Link>
            <Link to="/shop?category=Women">Women</Link>
            <Link to="/shop?category=Accessories">Accessories</Link>
          </div>

          <div className="col-lg-3 col-md-6 col-6">
            <h5>Discover</h5>
            <Link to="/style-quiz">Style DNA</Link>
            <Link to="/studio">Outfit Studio</Link>
            <Link to="/recommendations">Wardrobe Match</Link>
            <Link to="/wishlist">My Wishlist</Link>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5>Customer Care</h5>
            <Link to="/help">Help Center</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/shipping">Shipping Information</Link>
            <Link to="/returns">Returns Policy</Link>
          </div>

        </div>

        <NewsletterForm />

        <div className="ss-footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} StyleSphere.
            All rights reserved.
          </p>

          <p>Designed for your unique style.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
