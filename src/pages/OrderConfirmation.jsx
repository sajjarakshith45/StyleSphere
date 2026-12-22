
import React from "react";
import { Link, useParams } from "react-router-dom";
import "../styles/checkout.css";

const OrderConfirmation = () => {
  const { orderId } = useParams();

  let order = null;
  let storageError = false;

  try {
    const savedOrders = JSON.parse(
      localStorage.getItem("stylesphere-orders") || "[]"
    );

    if (Array.isArray(savedOrders)) {
      order = savedOrders.find((item) => item.id === orderId) || null;
    }
  } catch {
    storageError = true;
  }

  if (storageError) {
    return (
      <main className="container ss-confirmation">
        <h1>Unable to load your order</h1>
        <p>Your browser could not read the saved order information.</p>
        <Link to="/shop" className="btn btn-dark">
          Back to Shop
        </Link>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="container ss-confirmation">
        <i className="bi bi-receipt" aria-hidden="true" />
        <h1>Order not found</h1>
        <p>
          This order may not exist in this browser, or its local data
          may have been cleared.
        </p>
        <Link to="/shop" className="btn btn-dark">
          Continue Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="container ss-confirmation">
      <div className="ss-success-icon">
        <i className="bi bi-check-lg" aria-hidden="true" />
      </div>

      <p className="ss-checkout-eyebrow">STYLES PHERE / ORDER COMPLETE</p>
      <h1>Thank you for your order!</h1>

      <p className="ss-confirmation-description">
        Your order has been saved successfully in this browser.
      </p>

      <div className="ss-confirmation-card">
        <div className="ss-confirmation-order-id">
          <span>Order ID</span>
          <strong>{order.id}</strong>
        </div>

        <div className="ss-confirmation-row">
          <span>Order date</span>
          <strong>
            {new Date(order.createdAt).toLocaleString("en-IN")}
          </strong>
        </div>

        <div className="ss-confirmation-row">
          <span>Status</span>
          <strong>{order.status}</strong>
        </div>

        <div className="ss-confirmation-row">
          <span>Payment method</span>
          <strong>
            {order.paymentMethod === "cod"
              ? "Cash on Delivery"
              : "Online payment (demo)"}
          </strong>
        </div>

        <div className="ss-confirmation-row">
          <span>Payment status</span>
          <strong>{order.paymentStatus}</strong>
        </div>

        <div className="ss-confirmation-row">
          <span>Order total</span>
          <strong>₹{Number(order.total || 0).toLocaleString("en-IN")}</strong>
        </div>
      </div>

      <div className="ss-confirmation-card mt-4 text-start">
        <h2>Delivery address</h2>
        <p>
          <strong>{order.address.fullName}</strong>
          <br />
          {order.address.address}
          {order.address.landmark && (
            <>
              <br />
              {order.address.landmark}
            </>
          )}
          <br />
          {order.address.city}, {order.address.state} - {order.address.pincode}
          <br />
          Phone: {order.address.phone}
        </p>
      </div>

      <div className="ss-confirmation-card mt-4 text-start">
        <h2>Items ordered</h2>

        {order.items.map((item, index) => (
          <div
            className="ss-confirmation-item"
            key={item.cartKey || `${item.id}-${index}`}
          >
            <div>
              <strong>{item.name || "Product"}</strong>
              <p>
                {item.selectedSize && `Size: ${item.selectedSize}`}
                {item.selectedSize && item.selectedColor && " · "}
                {item.selectedColor && `Color: ${item.selectedColor}`}
                {(item.selectedSize || item.selectedColor) && " · "}
                Qty: {item.quantity}
              </p>
            </div>

            <strong>
              ₹
              {(
                Number(item.price || 0) * Number(item.quantity || 1)
              ).toLocaleString("en-IN")}
            </strong>
          </div>
        ))}

        <div className="ss-confirmation-row">
          <span>Subtotal</span>
          <strong>₹{Number(order.subtotal || 0).toLocaleString("en-IN")}</strong>
        </div>

        {Number(order.discount || 0) > 0 && (
          <div className="ss-confirmation-row">
            <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
            <strong>−₹{Number(order.discount).toLocaleString("en-IN")}</strong>
          </div>
        )}

        <div className="ss-confirmation-row">
          <span>Shipping</span>
          <strong>
            {Number(order.shipping || 0) === 0
              ? "FREE"
              : `₹${Number(order.shipping).toLocaleString("en-IN")}`}
          </strong>
        </div>

        <div className="ss-confirmation-row ss-confirmation-grand-total">
          <span>Total</span>
          <strong>₹{Number(order.total || 0).toLocaleString("en-IN")}</strong>
        </div>
      </div>

      <div className="ss-confirmation-actions">
        <Link to="/shop" className="btn btn-dark">
          Continue Shopping
        </Link>

        <button
          type="button"
          className="btn btn-outline-dark"
          onClick={() => window.print()}
        >
          <i className="bi bi-printer me-2" aria-hidden="true" />
          Print Order
        </button>
      </div>

      <p className="ss-checkout-disclaimer">
        This is a frontend demonstration. No real payment was processed
        and no shipment has been scheduled.
      </p>
    </main>
  );
};

export default OrderConfirmation;
