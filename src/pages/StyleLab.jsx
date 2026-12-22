import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../data/products";
import { useShop } from "../context/ShopContext";
import { useToast } from "../context/ToastContext";
import "../styles/styleLab.css";

const read = (key, fallback) => {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
  catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function StyleLab() {
  const { wishlist, cartItems } = useShop();
  const { showToast } = useToast();
  const [tab, setTab] = useState("overview");
  const [compareIds, setCompareIds] = useState(() => read("ss-compare", []));
  const [height, setHeight] = useState("170");
  const [weight, setWeight] = useState("65");
  const [fit, setFit] = useState("Regular");
  const [sizeResult, setSizeResult] = useState("");
  const [alerts, setAlerts] = useState(() => read("ss-price-alerts", []));
  const [returns, setReturns] = useState(() => read("ss-return-requests", []));
  const [returnOrder, setReturnOrder] = useState("");
  const [returnReason, setReturnReason] = useState("Size issue");
  const [coupon, setCoupon] = useState("");
  const [couponResult, setCouponResult] = useState("");

  const compareProducts = useMemo(() => products.filter(p => compareIds.includes(String(p.id))), [compareIds]);
  const orders = read("stylesphere-orders", []);

  const toggleCompare = (id) => {
    setCompareIds(current => {
      const next = current.includes(String(id)) ? current.filter(x => x !== String(id)) : current.length < 4 ? [...current, String(id)] : current;
      write("ss-compare", next);
      if (!current.includes(String(id)) && current.length >= 4) showToast("Compare up to four products.", "info");
      return next;
    });
  };

  const addAlert = (product) => {
    if (alerts.some(a => String(a.productId) === String(product.id))) return showToast("You already have an alert for this product.", "info");
    const next = [{ id: Date.now(), productId: product.id, name: product.name, target: Math.max(1, Math.round(product.price * 0.85)), current: product.price }, ...alerts];
    setAlerts(next); write("ss-price-alerts", next); showToast("Price alert saved on this device.", "success");
  };

  const submitReturn = (event) => {
    event.preventDefault();
    const next = [{ id: `RET-${Date.now().toString().slice(-7)}`, orderId: returnOrder, reason: returnReason, status: "Request received", date: new Date().toLocaleDateString("en-IN") }, ...returns];
    setReturns(next); write("ss-return-requests", next); setReturnOrder(""); showToast("Demo return request saved.", "success");
  };

  const applyCoupon = (event) => {
    event.preventDefault();
    const code = coupon.trim().toUpperCase();
    const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
    const offers = { STYLE10: { min: 999, percent: 10 }, FIRST15: { min: 1999, percent: 15 }, FREESHIP: { min: 0, percent: 0 } };
    const offer = offers[code];
    if (!offer) return setCouponResult("That code is not valid. Try STYLE10, FIRST15 or FREESHIP.");
    if (subtotal < offer.min) return setCouponResult(`Add ${money(offer.min - subtotal)} more to unlock this offer.`);
    setCouponResult(code === "FREESHIP" ? "Free shipping unlocked (demo)." : `${offer.percent}% discount unlocked: save ${money(subtotal * offer.percent / 100)} (demo).`);
  };



  const tabs = [
    ["overview", "Overview", "bi-grid-1x2"], ["compare", "Compare", "bi-columns-gap"],
    ["sizing", "Size finder", "bi-rulers"], ["offers", "Offers", "bi-ticket-perforated"],
    ["orders", "Returns", "bi-box-seam"], ["alerts", "Price alerts", "bi-bell"],
  ];

  return <main className="ss-lab-page">
    <section className="ss-lab-hero">
      <div><span className="ss-lab-eyebrow">THE STYLESPHERE TOOLKIT</span><h1>Your style.<br/><em>Your control.</em></h1><p>Useful shopping tools and personal fit guidance — all in one place.</p></div>
      <div className="ss-lab-hero-art"><span>SS</span><small>STYLE / SELECT / DISCOVER</small></div>
    </section>

    <div className="ss-lab-layout">
      <aside className="ss-lab-sidebar" aria-label="Shopping tools">
        {tabs.map(([id, label, icon]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}><i className={`bi ${icon}`} />{label}{id === "compare" && compareIds.length > 0 && <b>{compareIds.length}</b>}</button>)}
      </aside>

      <section className="ss-lab-content">
        {tab === "overview" && <>
          <div className="ss-lab-section-title"><div><span>YOUR DASHBOARD</span><h2>Shopping at a glance</h2></div><Link to="/shop">Continue shopping <i className="bi bi-arrow-up-right"/></Link></div>
          <div className="ss-lab-stat-grid">
            <article><i className="bi bi-heart"/><strong>{wishlist.length}</strong><span>Saved favourites</span><Link to="/wishlist">View wishlist</Link></article>
            <article><i className="bi bi-bag"/><strong>{cartItems.length}</strong><span>Cart line items</span><Link to="/shop">Explore products</Link></article>
            <article><i className="bi bi-receipt"/><strong>{orders.length}</strong><span>Orders on this device</span><Link to="/profile/orders">Order history</Link></article>
            <article><i className="bi bi-bell"/><strong>{alerts.length}</strong><span>Price alerts</span><button onClick={() => setTab("alerts")}>Manage alerts</button></article>
          </div>
          <div className="ss-lab-callout"><div><span>PERSONAL STYLE</span><h3>Build a look that feels like you.</h3><p>Get outfit ideas and explore combinations selected around your taste.</p><Link to="/recommendations" className="ss-lab-primary">Explore recommendations <i className="bi bi-arrow-right"/></Link></div><i className="bi bi-stars"/></div>
          <div className="ss-lab-quick-grid">{[["compare","Compare products","See the details side by side","bi-columns-gap"],["sizing","Find your size","Get a simple fit suggestion","bi-rulers"],["orders","Returns & exchanges","Create a demo return request","bi-arrow-left-right"],["alerts","Price alerts","Save target prices","bi-bell"]].map(([id,title,desc,icon])=><button key={id} onClick={() => setTab(id)}><i className={`bi ${icon}`}/><strong>{title}</strong><span>{desc}</span><b>Open tool →</b></button>)}</div>
        </>}

        {tab === "compare" && <>
          <div className="ss-lab-section-title"><div><span>MAKE A CONFIDENT CHOICE</span><h2>Product comparison</h2><p>Select up to four items from the catalogue.</p></div><Link to="/shop">Browse products</Link></div>
          <div className="ss-lab-product-picker">{products.slice(0, 24).map(p=><label key={p.id} className={compareIds.includes(String(p.id)) ? "selected" : ""}><input type="checkbox" checked={compareIds.includes(String(p.id))} onChange={() => toggleCompare(p.id)}/><img src={p.image} alt={p.name}/><span>{p.name}</span><b>{money(p.price)}</b></label>)}</div>
          {compareProducts.length > 0 ? <div className="ss-lab-compare-table"><div className="ss-lab-compare-head"><strong>Comparison ({compareProducts.length}/4)</strong><button onClick={() => {setCompareIds([]);write("ss-compare",[]);}}>Clear all</button></div><div className="ss-lab-compare-columns">{compareProducts.map(p=><article key={p.id}><img src={p.image} alt={p.name}/><h3>{p.name}</h3><b>{money(p.price)}</b><dl><dt>Category</dt><dd>{p.category}</dd><dt>Rating</dt><dd>★ {p.rating || "New"}</dd><dt>Sizes</dt><dd>{p.sizes?.join(", ") || "One size"}</dd><dt>Colours</dt><dd>{p.colors?.join(", ") || "As shown"}</dd><dt>Availability</dt><dd>{p.inStock ? "In stock" : "Currently unavailable"}</dd></dl><button onClick={() => toggleCompare(p.id)}>Remove</button></article>)}</div></div> : <p className="ss-lab-empty">Choose products above to compare their details.</p>}
        </>}

        {tab === "sizing" && <><div className="ss-lab-section-title"><div><span>FIT, MADE SIMPLE</span><h2>Smart size finder</h2><p>A starting point for choosing a size. Always check each brand's size chart.</p></div></div><form className="ss-lab-form" onSubmit={e=>{e.preventDefault();const bmi=Number(weight)/((Number(height)/100)**2);const base=bmi<20?"S":bmi<23?"M":bmi<26?"L":bmi<29?"XL":"XXL";const order=["XS","S","M","L","XL","XXL"];setSizeResult(fit === "Relaxed" ? order[Math.min(order.length-1,order.indexOf(base)+1)] : fit === "Slim" ? order[Math.max(0,order.indexOf(base)-1)] : base);}}><label>Height (cm)<input type="number" min="100" max="230" value={height} onChange={e=>setHeight(e.target.value)} required/></label><label>Weight (kg)<input type="number" min="25" max="250" value={weight} onChange={e=>setWeight(e.target.value)} required/></label><label>Preferred fit<select value={fit} onChange={e=>setFit(e.target.value)}><option>Regular</option><option>Relaxed</option><option>Slim</option></select></label><button className="ss-lab-primary">Find my suggested size</button></form>{sizeResult && <div className="ss-lab-size-result"><span>YOUR STARTING SIZE</span><strong>{sizeResult}</strong><p>Estimated from the measurements and fit preference you entered. Sizing varies by product and brand.</p></div>}</>}

        {tab === "offers" && <><div className="ss-lab-section-title"><div><span>EXCLUSIVE SAVINGS</span><h2>Offers & coupons</h2><p>Demo coupons are validated against your current cart subtotal.</p></div></div><div className="ss-lab-coupon-list">{[["STYLE10","10% OFF","On orders above ₹999"],["FIRST15","15% OFF","On orders above ₹1,999"],["FREESHIP","FREE SHIPPING","No minimum order in this demo"]].map(([code,title,desc])=><article key={code}><i className="bi bi-ticket-perforated"/><div><strong>{title}</strong><span>{desc}</span></div><button onClick={()=>{setCoupon(code);setCouponResult("");}}>Use code</button><b>{code}</b></article>)}</div><form className="ss-lab-coupon-form" onSubmit={applyCoupon}><label htmlFor="ss-coupon">Enter coupon code</label><div><input id="ss-coupon" value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="e.g. STYLE10"/><button className="ss-lab-primary">Apply</button></div></form>{couponResult && <p className="ss-lab-feedback">{couponResult}</p>}<p className="ss-lab-muted">Cart subtotal: <strong>{money(cartItems.reduce((sum,item)=>sum+Number(item.price||0)*Number(item.quantity||1),0))}</strong>. This frontend demo does not change checkout totals.</p></>}

        {tab === "orders" && <><div className="ss-lab-section-title"><div><span>AFTER-SALES SUPPORT</span><h2>Returns & exchanges</h2><p>Submit a sample request linked to an order saved in this browser.</p></div></div><form className="ss-lab-form" onSubmit={submitReturn}><label>Order<select value={returnOrder} onChange={e=>setReturnOrder(e.target.value)} required><option value="">Choose an order</option>{orders.map(o=><option key={o.id} value={o.id}>{o.id} · {money(o.total || o.totalAmount)}</option>)}</select></label><label>Reason<select value={returnReason} onChange={e=>setReturnReason(e.target.value)}><option>Size issue</option><option>Item damaged</option><option>Wrong item received</option><option>Changed my mind</option></select></label><button className="ss-lab-primary" disabled={!orders.length}>Submit return request</button></form>{!orders.length && <p className="ss-lab-empty">No saved orders found yet. Place a demo order first, then return here.</p>}<div className="ss-lab-request-list">{returns.map(r=><article key={r.id}><div><b>{r.id}</b><span>Order {r.orderId} · {r.reason}</span></div><small>{r.date}</small><em>{r.status}</em></article>)}</div></>}

        {tab === "alerts" && <><div className="ss-lab-section-title"><div><span>NEVER MISS A PRICE DROP</span><h2>Your price alerts</h2><p>Save a target price for products you are watching.</p></div><Link to="/shop">Find products</Link></div><div className="ss-lab-alert-picker">{products.slice(0, 18).map(p=><article key={p.id}><img src={p.image} alt={p.name}/><div><b>{p.name}</b><span>{money(p.price)} · target {money(Math.round(p.price*.85))}</span></div><button onClick={()=>addAlert(p)}>Set alert</button></article>)}</div><div className="ss-lab-request-list">{alerts.map(a=><article key={a.id}><div><b>{a.name}</b><span>Current {money(a.current)} · Target {money(a.target)}</span></div><button onClick={()=>{const next=alerts.filter(x=>x.id!==a.id);setAlerts(next);write("ss-price-alerts",next);}}>Remove</button></article>)}</div><p className="ss-lab-muted">Alerts are saved locally. This demo does not monitor live prices or send notifications.</p></>}


      </section>
    </div>
  </main>;
}
