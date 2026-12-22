
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import { useToast } from "../context/ToastContext";
import OrderTracker from "../components/OrderTracker";
import { TRACK_STAGES, getStageIndex } from "../utils/tracking";
import "../styles/myOrders.css";
import "../styles/features.css";

const ORDERS_KEY = "stylesphere-orders";

const formatPrice = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getOrderStatus = (order) => {
  return order.status || order.orderStatus || "Placed";
};

const loadOrders = () => {
  try {
    const savedOrders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(savedOrders) ? savedOrders : [];
  } catch {
    return [];
  }
};

const MyOrders = () => {
  const { addToCart } = useShop();
  const { showToast } = useToast();

  const [allOrders, setAllOrders] = useState(loadOrders);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const [, setTick] = useState(0);

  // Re-render periodically so the demo tracker moves forward.
  useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const orders = useMemo(
    () =>
      [...allOrders].sort((a, b) => {
        const dateA = new Date(a.createdAt || a.date || 0).getTime();
        const dateB = new Date(b.createdAt || b.date || 0).getTime();
        return dateB - dateA;
      }),
    [allOrders]
  );

  const isCancelled = (order) => getOrderStatus(order).toLowerCase() === "cancelled";

  const displayStatus = (order) =>
    isCancelled(order) ? "Cancelled" : TRACK_STAGES[getStageIndex(order)].label;

  const visibleOrders = orders.filter((order) => {
    const status = displayStatus(order);
    if (statusFilter === "active" && (isCancelled(order) || status === "Delivered")) return false;
    if (statusFilter === "delivered" && status !== "Delivered") return false;
    if (statusFilter === "cancelled" && !isCancelled(order)) return false;

    const text = query.trim().toLowerCase();
    if (!text) return true;

    const items = Array.isArray(order.items) ? order.items : [];
    return (
      String(order.id || "").toLowerCase().includes(text) ||
      items.some((item) => String(item.name || "").toLowerCase().includes(text))
    );
  });

  const cancelOrder = (orderId) => {
    const next = allOrders.map((order) =>
      order.id === orderId
        ? { ...order, status: "Cancelled", cancelledAt: new Date().toISOString() }
        : order
    );

    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
      setAllOrders(next);
      setConfirmId(null);
      showToast("Your order has been cancelled.", "info");
    } catch {
      showToast("Could not cancel the order. Browser storage is unavailable.", "error");
    }
  };

  const reorder = (items) => {
    let added = 0;
    items.forEach((item) => {
      if (addToCart(item, item.quantity || 1, item.selectedSize, item.selectedColor)) added += 1;
    });
    if (added === 0) showToast("These items are currently unavailable.", "error");
  };

  return (
    <main className="ss-orders-page container py-5">
      <div className="ss-orders-heading">
        <div>
          <span className="ss-orders-eyebrow">YOUR ACCOUNT</span>
          <h1>My Orders</h1>
          <p>View your purchases and track your order details.</p>
        </div>

        <Link to="/shop" className="ss-orders-shop-button">
          <i className="bi bi-arrow-left me-2" aria-hidden="true" />
          Continue Shopping
        </Link>
      </div>

      <div className="ss-orders-summary">
        <div>
          <i className="bi bi-box-seam" aria-hidden="true" />
          <span>
            {orders.length}{" "}
            {orders.length === 1 ? "Order" : "Orders"}
          </span>
        </div>
      </div>

      {orders.length > 0 && (
        <div className="ss-orders-toolbar">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by order ID or product"
            aria-label="Search orders"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter orders by status"
          >
            <option value="all">All orders</option>
            <option value="active">In progress</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      )}

      {orders.length === 0 ? (
        <section className="ss-orders-empty">
          <div className="ss-orders-empty-icon">
            <i className="bi bi-bag" aria-hidden="true" />
          </div>

          <h2>No orders yet</h2>
          <p>
            Your purchases will appear here once you place your
            first order.
          </p>

          <Link to="/shop" className="ss-orders-primary-button">
            Explore Collection
          </Link>
        </section>
      ) : (
        <div className="ss-orders-list">
          {visibleOrders.length === 0 && (
            <p className="ss-reviews-muted">No orders match your search or filter.</p>
          )}
          {visibleOrders.map((order, index) => {
            const orderId =
              order.id || order.orderId || `ORDER-${index + 1}`;

            const items = Array.isArray(order.items)
              ? order.items
              : Array.isArray(order.cartItems)
                ? order.cartItems
                : [];

            const total =
              order.total ??
              order.grandTotal ??
              order.orderTotal ??
              items.reduce(
                (sum, item) =>
                  sum +
                  Number(item.price || 0) *
                    Number(item.quantity || 1),
                0
              );

            const status = displayStatus(order);
            const cancelled = isCancelled(order);
            const canCancel = !cancelled && getStageIndex(order) < 3;
            const shippingAddr = order.shippingAddress || order.address;

            return (
              <article className="ss-order-card" key={orderId}>
                <div className="ss-order-card-header">
                  <div className="ss-order-meta">
                    <span className="ss-order-label">ORDER ID</span>
                    <strong>{orderId}</strong>
                  </div>

                  <div className="ss-order-meta">
                    <span className="ss-order-label">ORDER DATE</span>
                    <strong>
                      {formatDate(order.createdAt || order.date)}
                    </strong>
                  </div>

                  <div className="ss-order-meta ss-order-total">
                    <span className="ss-order-label">ORDER TOTAL</span>
                    <strong>{formatPrice(total)}</strong>
                  </div>

                  <span
                    className={`ss-order-status ss-status-${String(status)
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="ss-order-products">
                  {items.length === 0 ? (
                    <p className="ss-order-no-items">
                      Product details are unavailable for this order.
                    </p>
                  ) : (
                    items.map((item, itemIndex) => {
                      const image =
                        item.image ||
                        item.images?.[0] ||
                        "https://placehold.co/100x125?text=Product";

                      const quantity = Number(item.quantity) || 1;
                      const price = Number(item.price) || 0;

                      return (
                        <div
                          className="ss-order-product"
                          key={`${item.id || item.name || "item"}-${itemIndex}`}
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

                          <div className="ss-order-product-info">
                            <h3>{item.name || "Product"}</h3>

                            {item.selectedSize && (
                              <p>Size: {item.selectedSize}</p>
                            )}

                            {item.selectedColor && (
                              <p>Color: {item.selectedColor}</p>
                            )}

                            <p>Quantity: {quantity}</p>
                            <strong>{formatPrice(price * quantity)}</strong>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="ss-order-card-footer">
                  <span>
                    <i
                      className="bi bi-shield-check me-2"
                      aria-hidden="true"
                    />
                    Payment:{" "}
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : order.paymentMethod === "online"
                        ? "Online payment"
                        : order.paymentMethod || "Not specified"}
                  </span>

                  {shippingAddr && (
                    <span>
                      <i
                        className="bi bi-geo-alt me-2"
                        aria-hidden="true"
                      />
                      {typeof shippingAddr === "string"
                        ? shippingAddr
                        : [
                            shippingAddr.address,
                            shippingAddr.city,
                            shippingAddr.state,
                            shippingAddr.pincode,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                    </span>
                  )}
                </div>

                <div className="ss-order-extra">
                  <OrderTracker order={order} cancelled={cancelled} />
                  {!cancelled && (
                    <p className="ss-track-note">Demo tracking: progress is simulated in your browser.</p>
                  )}
                </div>

                <div className="ss-order-buttons">
                  <Link to={`/order-confirmation/${orderId}`}>
                    <i className="bi bi-receipt" aria-hidden="true" /> View details
                  </Link>

                  {items.length > 0 && (
                    <button type="button" onClick={() => reorder(items)}>
                      <i className="bi bi-arrow-repeat" aria-hidden="true" /> Order again
                    </button>
                  )}

                  {canCancel &&
                    (confirmId === orderId ? (
                      <>
                        <button type="button" className="danger" onClick={() => cancelOrder(orderId)}>
                          <i className="bi bi-check2" aria-hidden="true" /> Yes, cancel
                        </button>
                        <button type="button" onClick={() => setConfirmId(null)}>Keep order</button>
                      </>
                    ) : (
                      <button type="button" className="danger" onClick={() => setConfirmId(orderId)}>
                        <i className="bi bi-x-circle" aria-hidden="true" /> Cancel order
                      </button>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyOrders;
