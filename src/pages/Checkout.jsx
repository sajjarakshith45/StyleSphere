
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useShop, getCartItemKey } from "../context/ShopContext";
import { COUPONS, evaluateCoupon } from "../utils/coupons";
import { useToast } from "../context/ToastContext";
import "../styles/checkout.css";

const SHIPPING_FEE = 99;
const FREE_SHIPPING_THRESHOLD = 999;
const ADDRESSES_KEY = "stylesphere-addresses";

const emptyAddress = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  instructions: "",
};

const Checkout = () => {
  const { cartItems, clearCart, saveOrder } = useShop();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [address, setAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [couponError, setCouponError] = useState("");

  // Load saved addresses and select the default address automatically.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(ADDRESSES_KEY);
      const parsed = stored ? JSON.parse(stored) : [];

      if (!Array.isArray(parsed)) {
        setSavedAddresses([]);
        return;
      }

      setSavedAddresses(parsed);

      if (parsed.length > 0) {
        const defaultAddress =
          parsed.find((item) => item.isDefault) || parsed[0];

        setSelectedAddressId(String(defaultAddress.id));

        setAddress({
          ...emptyAddress,
          fullName: defaultAddress.fullName || "",
          phone: defaultAddress.phone || "",
          address: defaultAddress.address || "",
          landmark: defaultAddress.landmark || "",
          city: defaultAddress.city || "",
          state: defaultAddress.state || "",
          pincode: defaultAddress.pincode || "",
        });
      }
    } catch (err) {
      console.error("Could not load saved addresses:", err);
      setError("Could not load your saved addresses.");
    }
  }, []);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [cartItems]
  );

  // Re-evaluated whenever the cart changes so a coupon can never go stale.
  const coupon = useMemo(
    () => (appliedCode ? evaluateCoupon(appliedCode, subtotal) : null),
    [appliedCode, subtotal]
  );
  const discount = coupon?.valid ? coupon.discount : 0;

  const shipping = useMemo(
    () =>
      subtotal === 0 ||
      subtotal >= FREE_SHIPPING_THRESHOLD ||
      (coupon?.valid && coupon.freeShipping)
        ? 0
        : SHIPPING_FEE,
    [subtotal, coupon]
  );

  const total = Math.max(0, subtotal - discount) + shipping;

  const applyCoupon = (code = couponInput) => {
    const result = evaluateCoupon(code, subtotal);

    if (!result.valid) {
      setCouponError(result.message);
      return;
    }

    setAppliedCode(result.code);
    setCouponInput("");
    setCouponError("");
    showToast(`${result.code} applied${result.discount ? ` — you save ₹${result.discount.toLocaleString("en-IN")}` : ""}.`);
  };

  const removeCoupon = () => {
    setAppliedCode("");
    setCouponError("");
    showToast("Coupon removed.", "info");
  };

  // Select a saved address without requiring the customer to retype it.
  const selectAddress = (saved) => {
    setSelectedAddressId(String(saved.id));

    setAddress({
      ...emptyAddress,
      fullName: saved.fullName || "",
      phone: saved.phone || "",
      address: saved.address || "",
      landmark: saved.landmark || "",
      city: saved.city || "",
      state: saved.state || "",
      pincode: saved.pincode || "",
    });

    setError("");
  };

  const placeOrder = (event) => {
    event.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty. Add a product before checking out.");
      return;
    }

    if (!selectedAddressId || !address.fullName.trim()) {
      setError("Please select a saved delivery address.");
      return;
    }

    const phone = String(address.phone || "").replace(/\D/g, "");
    const pincode = String(address.pincode || "").replace(/\D/g, "");

    if (phone.length !== 10) {
      setError(
        "Your saved address must have a valid 10-digit mobile number."
      );
      return;
    }

    if (pincode.length !== 6) {
      setError("Your saved address must have a valid 6-digit PIN code.");
      return;
    }

    if (
      !address.address.trim() ||
      !address.city.trim() ||
      !address.state.trim()
    ) {
      setError(
        "Please complete your address in My Addresses before ordering."
      );
      return;
    }

    setPlacingOrder(true);

    try {
      const orderId = `SS${Date.now().toString().slice(-10)}`;

      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        status: "Placed",
        paymentMethod,
        paymentStatus:
          paymentMethod === "cod" ? "Pay on delivery" : "Not paid",
        address: {
          ...address,
          phone,
          pincode,
        },
        items: cartItems.map((item) => ({
          ...item,
          quantity: Number(item.quantity || 1),
          price: Number(item.price || 0),
          cartKey: getCartItemKey(item),
        })),
        subtotal,
        discount,
        couponCode: coupon?.valid ? coupon.code : null,
        shipping,
        total,
        currency: "INR",
      };

      saveOrder(order);
      clearCart();

      navigate(`/order-confirmation/${orderId}`, {
        replace: true,
      });
    } catch (err) {
      console.error("Could not place order:", err);

      setError(
        "We couldn't save your order. Please check your browser storage and try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="container ss-checkout-empty">
        <i className="bi bi-bag" aria-hidden="true" />
        <h2>Your cart is empty</h2>
        <p>Add some products before proceeding to checkout.</p>

        <Link to="/shop" className="btn btn-dark">
          Continue Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="container ss-checkout">
      <div className="ss-checkout-heading">
        <span className="ss-checkout-eyebrow">
          STYLES PHERE / CHECKOUT
        </span>
        <h1>Complete your order</h1>
        <p>Review your delivery address and place your order.</p>
      </div>

      <div className="row g-4 g-lg-5">
        <div className="col-lg-7">
          <form onSubmit={placeOrder}>
            {/* Shipping address */}
            <section className="ss-checkout-card">
              <h2>
                <span>01</span> Shipping address
              </h2>

              {savedAddresses.length > 0 ? (
                <>
                  <div className="ss-saved-address-list">
                    {savedAddresses.map((saved) => (
                      <label
                        className={`ss-saved-address ${
                          selectedAddressId === String(saved.id)
                            ? "ss-saved-address-selected"
                            : ""
                        }`}
                        key={saved.id}
                      >
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={
                            selectedAddressId === String(saved.id)
                          }
                          onChange={() => selectAddress(saved)}
                        />

                        <div className="ss-saved-address-content">
                          <div className="ss-saved-address-heading">
                            <strong>{saved.fullName}</strong>

                            <span className="ss-address-type">
                              {saved.addressType || "Home"}
                            </span>

                            {saved.isDefault && (
                              <span className="ss-default-label">
                                Default
                              </span>
                            )}
                          </div>

                          <p className="ss-address-phone">
                            <i
                              className="bi bi-telephone me-2"
                              aria-hidden="true"
                            />
                            {saved.phone}
                          </p>

                          <p className="ss-address-street">
                            <i
                              className="bi bi-geo-alt me-2"
                              aria-hidden="true"
                            />
                            {saved.address}
                            {saved.landmark ? `, ${saved.landmark}` : ""}
                          </p>

                          <p className="ss-address-location">
                            {saved.city}, {saved.state} - {saved.pincode}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="ss-address-actions">
                    <Link
                      to="/profile/addresses"
                      className="ss-change-address"
                    >
                      <i
                        className="bi bi-pencil-square"
                        aria-hidden="true"
                      />
                      Manage / change address
                    </Link>

                    <Link
                      to="/profile/addresses"
                      className="ss-add-address"
                    >
                      <i className="bi bi-plus-circle" aria-hidden="true" />
                      Add new address
                    </Link>
                  </div>
                </>
              ) : (
                <div className="ss-no-saved-address">
                  <i className="bi bi-geo-alt" aria-hidden="true" />

                  <h3>No saved address found</h3>

                  <p>
                    Add a delivery address to your account first. It will
                    appear here automatically at checkout.
                  </p>

                  <Link
                    to="/profile/addresses"
                    className="ss-address-primary-btn"
                  >
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                    Add delivery address
                  </Link>
                </div>
              )}
            </section>

            {/* Payment method */}
            <section className="ss-checkout-card mt-4">
              <h2>
                <span>02</span> Payment method
              </h2>

              <label className="ss-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                />

                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives.</small>
                </span>

                <i className="bi bi-cash-coin" aria-hidden="true" />
              </label>

              <label className="ss-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                />

                <span>
                  <strong>Online payment</strong>
                  <small>
                    Demo selection only; no payment is processed.
                  </small>
                </span>

                <i className="bi bi-credit-card" aria-hidden="true" />
              </label>
            </section>

            {error && (
              <div className="alert alert-danger mt-4" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-dark ss-place-order-btn mt-4"
              disabled={
                placingOrder ||
                savedAddresses.length === 0 ||
                !selectedAddressId
              }
            >
              {placingOrder ? "Placing order..." : "Place order"}

              {!placingOrder && (
                <i
                  className="bi bi-arrow-right ms-2"
                  aria-hidden="true"
                />
              )}
            </button>

            <p className="ss-checkout-disclaimer">
              This frontend demo stores orders in your browser only. No
              real payment is taken and no delivery is scheduled.
            </p>
          </form>
        </div>

        {/* Order summary */}
        <div className="col-lg-5">
          <aside className="ss-order-summary">
            <h2>Your order</h2>

            <div className="ss-summary-items">
              {cartItems.map((item) => {
                const image =
                  item.image ||
                  item.images?.[0] ||
                  "https://placehold.co/100x125?text=Product";

                const quantity = Number(item.quantity || 1);

                return (
                  <div
                    className="ss-summary-product"
                    key={getCartItemKey(item)}
                  >
                    <img
                      src={image}
                      alt={item.name || "Product"}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          "https://placehold.co/100x125?text=Product";
                      }}
                    />

                    <div className="ss-summary-product-info">
                      <h3>{item.name || "Product"}</h3>

                      {(item.selectedSize || item.selectedColor) && (
                        <p>
                          {item.selectedSize &&
                            `Size: ${item.selectedSize}`}

                          {item.selectedSize &&
                            item.selectedColor &&
                            " · "}

                          {item.selectedColor &&
                            `Color: ${item.selectedColor}`}
                        </p>
                      )}

                      <p>Qty: {quantity}</p>
                    </div>

                    <strong>
                      ₹
                      {(
                        Number(item.price || 0) * quantity
                      ).toLocaleString("en-IN")}
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="ss-coupon">
              <h3><i className="bi bi-tag" aria-hidden="true" />Offers &amp; coupons</h3>

              {coupon?.valid ? (
                <div className="ss-coupon-applied">
                  <span><i className="bi bi-check-circle-fill me-2" aria-hidden="true" />{coupon.code} applied</span>
                  <button type="button" onClick={removeCoupon}>Remove</button>
                </div>
              ) : (
                <>
                  <div className="ss-coupon-row">
                    <input
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value);
                        setCouponError("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          applyCoupon();
                        }
                      }}
                      placeholder="Enter coupon code"
                      aria-label="Coupon code"
                    />
                    <button type="button" onClick={() => applyCoupon()}>Apply</button>
                  </div>

                  <div className="ss-coupon-chips">
                    {COUPONS.map((item) => (
                      <button
                        type="button"
                        key={item.code}
                        className="ss-coupon-chip"
                        onClick={() => applyCoupon(item.code)}
                        title="Tap to apply"
                      >
                        <strong>{item.code}</strong>
                        {item.description}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {(couponError || (appliedCode && coupon && !coupon.valid)) && (
                <p className="ss-coupon-msg bad" role="alert">
                  {couponError || coupon.message}
                </p>
              )}
            </div>

            <div className="ss-summary-line">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            {discount > 0 && (
              <div className="ss-summary-line ss-summary-discount">
                <span>Discount ({coupon.code})</span>
                <span>−₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}

            <div className="ss-summary-line">
              <span>Shipping</span>
              <span>
                {shipping === 0
                  ? "FREE"
                  : `₹${shipping.toLocaleString("en-IN")}`}
              </span>
            </div>

            {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="ss-free-shipping-note">
                Add ₹
                {(FREE_SHIPPING_THRESHOLD - subtotal).toLocaleString(
                  "en-IN"
                )}{" "}
                more for free shipping.
              </p>
            )}

            <div className="ss-summary-total">
              <span>Total</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <p className="ss-tax-note">
              Prices are shown in INR. Taxes are included in listed prices
              for this demo; tax calculation is not configured separately.
            </p>

            <Link to="/shop" className="ss-back-to-shop">
              <i className="bi bi-arrow-left me-2" aria-hidden="true" />
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
