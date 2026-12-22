import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCartItemKey } from "../context/ShopContext";
import "../styles/cartDrawer.css";

const formatINR = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const CartDrawer = ({
  isOpen,
  onClose,
  cartItems = [],
  onUpdateQuantity,
  onRemoveItem,
}) => {
  const navigate = useNavigate();

  const itemCount = cartItems.reduce(
    (sum, item) => sum + Math.max(1, Number(item.quantity || 1)),
    0
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Math.max(1, Number(item.quantity || 1)),
    0
  );

  const freeShippingThreshold = 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const goToCheckout = () => {
    onClose?.();
    navigate("/checkout");
  };

  return (
    <>
      <div
        className={`ss-cart-backdrop ${isOpen ? "is-open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`ss-cart-drawer ${isOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal={isOpen ? "true" : undefined}
        aria-labelledby="ss-cart-title"
        aria-hidden={!isOpen}
      >
        <header className="ss-cart-header">
          <div>
            <span className="ss-cart-eyebrow">STYLES PHERE</span>
            <h2 id="ss-cart-title">Your Bag <span>({itemCount})</span></h2>
          </div>
          <button type="button" className="ss-cart-close" onClick={onClose} aria-label="Close shopping bag">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        {cartItems.length > 0 && (
          <div className="ss-cart-shipping-note">
            {remainingForFreeShipping === 0
              ? "You've unlocked free shipping."
              : `Add ${formatINR(remainingForFreeShipping)} more for free shipping.`}
            <div className="ss-cart-progress">
              <span style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }} />
            </div>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="ss-cart-empty">
            <div className="ss-cart-empty-icon"><i className="bi bi-bag" aria-hidden="true" /></div>
            <h3>Your bag is waiting</h3>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/shop" className="ss-cart-continue" onClick={onClose}>
              Explore the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="ss-cart-items">
              {cartItems.map((item) => {
                const key = getCartItemKey(item);
                const image = item.image || item.images?.[0] || "https://placehold.co/160x200?text=Style";
                const quantity = Math.max(1, Number(item.quantity || 1));
                const name = item.name || item.title || "Product";

                return (
                  <article className="ss-cart-item" key={key}>
                    <Link
                      to={`/product/${item.id}`}
                      className="ss-cart-item-image"
                      onClick={onClose}
                      tabIndex={isOpen ? 0 : -1}
                      aria-label={`View ${name}`}
                    >
                      <img
                        src={image}
                        alt={name}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = "https://placehold.co/160x200?text=Style";
                        }}
                      />
                    </Link>

                    <div className="ss-cart-item-info">
                      <div className="ss-cart-item-topline">
                        <Link to={`/product/${item.id}`} className="ss-cart-item-name" onClick={onClose} tabIndex={isOpen ? 0 : -1}>
                          {name}
                        </Link>
                        <button
                          type="button"
                          className="ss-cart-remove"
                          onClick={() => onRemoveItem?.(key)}
                          aria-label={`Remove ${name} from bag`}
                          tabIndex={isOpen ? 0 : -1}
                        >
                          <i className="bi bi-trash3" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="ss-cart-item-price">{formatINR(item.price)}</p>
                      <div className="ss-cart-variant">
                        {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                        {item.selectedColor && <span>Colour: {item.selectedColor}</span>}
                        {!item.selectedSize && !item.selectedColor && <span>Standard item</span>}
                      </div>

                      <div className="ss-cart-item-bottom">
                        <div className="ss-cart-qty" aria-label={`Quantity ${quantity}`}>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity?.(key, quantity - 1)}
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                            tabIndex={isOpen ? 0 : -1}
                          >−</button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity?.(key, quantity + 1)}
                            disabled={quantity >= 10}
                            aria-label="Increase quantity"
                            tabIndex={isOpen ? 0 : -1}
                          >+</button>
                        </div>
                        <strong className="ss-cart-line-total">{formatINR(Number(item.price || 0) * quantity)}</strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <footer className="ss-cart-footer">
              <div className="ss-cart-subtotal">
                <span>Subtotal</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <p>Shipping and discounts are calculated at checkout.</p>
              <button type="button" className="ss-cart-checkout" onClick={goToCheckout}>
                Proceed to Checkout <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
              <button type="button" className="ss-cart-continue-link" onClick={onClose}>
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
