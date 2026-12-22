import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

const Navbar = ({
  cartCount = 0,
  wishlistCount = 0,
  onCartClick,
}) => {
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);
  const location = useLocation();

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const handleCartClick = () => {
    closeMenu();
    onCartClick?.();
  };

  const handleLogout = () => {
    logout();
    closeMenu();
  };

  // Close dropdown after navigation.
  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  // Close dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const firstName =
    user?.name?.trim().split(/\s+/)[0] || "Account";

  return (
    <nav className="ss-navbar">
      <div className="ss-nav-container">

        {/* Logo */}
        <Link to="/" className="ss-logo" onClick={closeMenu}>
          <span className="ss-logo-icon">S</span>
          <span>StyleSphere</span>
        </Link>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="ss-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          <i
            className={menuOpen ? "bi bi-x-lg" : "bi bi-list"}
            aria-hidden="true"
          />
        </button>

        {/* Navigation content */}
        <div
          className={`ss-nav-content ${
            menuOpen ? "ss-nav-open" : ""
          }`}
        >

          {/* Main navigation */}
          <div className="ss-nav-links">

            <NavLink to="/" onClick={closeMenu}>
              Home
            </NavLink>

            <NavLink to="/shop" onClick={closeMenu}>
              Shop
            </NavLink>

            <NavLink to="/style-quiz" onClick={closeMenu}>
              Style DNA
            </NavLink>

            <NavLink to="/studio" onClick={closeMenu}>
              Outfit Studio
            </NavLink>

            {/* NEW: AI Recommendations */}
            <NavLink
              to="/recommendations"
              onClick={closeMenu}
            >
              <i className="bi bi-stars me-1" aria-hidden="true" />
              AI Recommendations
            </NavLink>

            <NavLink to="/style-lab" onClick={closeMenu}>
              <i className="bi bi-grid-1x2 me-1" aria-hidden="true" />
              Style Toolkit
            </NavLink>

            <NavLink to="/admin/login" onClick={closeMenu}>
              <i className="bi bi-speedometer2 me-1" aria-hidden="true" />
              Admin
            </NavLink>

          </div>

          {/* Navbar actions */}
          <div className="ss-nav-actions">

            {/* Search */}
            <Link
              to="/search"
              className="ss-nav-icon"
              aria-label="Search products"
              title="Search"
              onClick={closeMenu}
            >
              <i className="bi bi-search" aria-hidden="true" />
            </Link>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="ss-nav-icon"
              aria-label={`Wishlist, ${wishlistCount} items`}
              title="Wishlist"
              onClick={closeMenu}
            >
              <i className="bi bi-heart" aria-hidden="true" />

              {wishlistCount > 0 && (
                <span className="ss-nav-badge">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping cart */}
            <button
              type="button"
              className="ss-nav-icon ss-cart-button"
              aria-label={`Open shopping cart, ${cartCount} items`}
              title="Shopping Cart"
              onClick={handleCartClick}
            >
              <i className="bi bi-bag" aria-hidden="true" />

              {cartCount > 0 && (
                <span className="ss-nav-badge">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Profile dropdown */}
            <div className="ss-account-dropdown" ref={profileRef}>

              {user ? (
                <>
                  <button
                    type="button"
                    className="ss-profile-trigger"
                    onClick={() =>
                      setProfileOpen((open) => !open)
                    }
                    aria-expanded={profileOpen}
                    aria-haspopup="true"
                  >
                    <i
                      className="bi bi-person-circle"
                      aria-hidden="true"
                    />

                    <span>{firstName}</span>

                    <i
                      className={`bi ${
                        profileOpen
                          ? "bi-chevron-up"
                          : "bi-chevron-down"
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {profileOpen && (
                    <>
                      <button
                        type="button"
                        className="ss-profile-backdrop"
                        aria-label="Close profile menu"
                        onClick={() => setProfileOpen(false)}
                      />

                      <div className="ss-profile-dropdown">

                        <div className="ss-profile-info">
                          <div className="ss-profile-avatar">
                            <i
                              className="bi bi-person-circle"
                              aria-hidden="true"
                            />
                          </div>

                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </div>

                        <Link to="/profile" onClick={closeMenu}>
                          <i className="bi bi-person" />
                          <span>My Account</span>
                        </Link>

                        <Link
                          to="/profile/orders"
                          onClick={closeMenu}
                        >
                          <i className="bi bi-box-seam" />
                          <span>My Orders</span>
                        </Link>

                        <Link
                          to="/profile/addresses"
                          onClick={closeMenu}
                        >
                          <i className="bi bi-geo-alt" />
                          <span>My Addresses</span>
                        </Link>

                        <Link
                          to="/profile/details"
                          onClick={closeMenu}
                        >
                          <i className="bi bi-person-vcard" />
                          <span>Account Details</span>
                        </Link>

                        <Link
                          to="/wishlist"
                          onClick={closeMenu}
                        >
                          <i className="bi bi-heart" />
                          <span>My Wishlist</span>
                        </Link>

                        <div className="ss-profile-divider" />

                        <button
                          type="button"
                          className="ss-profile-logout"
                          onClick={handleLogout}
                        >
                          <i className="bi bi-box-arrow-right" />
                          <span>Logout</span>
                        </button>

                      </div>
                    </>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className="ss-profile-link"
                  onClick={closeMenu}
                >
                  <i
                    className="bi bi-person"
                    aria-hidden="true"
                  />
                  <span>Login / Register</span>
                </Link>
              )}

            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;