import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { products } from "../data/products";
import { endAdminSession } from "../utils/security";
import "../styles/styleLab.css";

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const modules = [
  ["overview", "Overview", "bi-grid-1x2"], ["products", "Products", "bi-bag"],
  ["inventory", "Inventory", "bi-box-seam"], ["orders", "Orders", "bi-receipt"],
  ["customers", "Customers", "bi-people"], ["returns", "Returns", "bi-arrow-counterclockwise"],
  ["coupons", "Coupons", "bi-ticket-perforated"], ["analytics", "Analytics", "bi-graph-up"],
  ["settings", "Store settings", "bi-gear"]
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");
  const [query, setQuery] = useState("");
  const [stock, setStock] = useState(() => read("ss-admin-stock", {}));
  const [couponList, setCouponList] = useState(() => read("ss-admin-coupons", [{code:"STYLE10", discount:"10%", status:"Active"},{code:"FIRST15", discount:"15%", status:"Active"},{code:"FREESHIP", discount:"Free shipping", status:"Active"}]));
  const [newCoupon, setNewCoupon] = useState("");
  const orders = read("stylesphere-orders", []);
  const returns = read("ss-return-requests", []);
  const customers = read("ss-customers", []);
  const filteredProducts = useMemo(() => products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const logout = () => { endAdminSession(); navigate("/admin/login", {replace:true}); };
  const updateStock = (id, value) => { const next = {...stock, [id]:Math.max(0, Number(value)||0)}; setStock(next); save("ss-admin-stock", next); };
  const addCoupon = (e) => { e.preventDefault(); const code = newCoupon.trim().toUpperCase(); if (!code || couponList.some(c=>c.code===code)) return; const next=[...couponList,{code,discount:"Custom offer",status:"Active"}]; setCouponList(next); save("ss-admin-coupons",next); setNewCoupon(""); };
  const title = modules.find(m=>m[0]===active)?.[1] || "Overview";
  const statCards = [["Catalogue products", products.length,"bi-bag"],["Orders",orders.length,"bi-receipt"],["Customers",customers.length,"bi-people"],["Return requests",returns.length,"bi-arrow-return-left"]];
  return <main className="ss-admin-shell">
    <aside className="ss-admin-sidebar">
      <Link to="/" className="ss-admin-logo">STYLESPHERE<span>ADMIN CONSOLE</span></Link>
      <div className="ss-admin-profile"><div>SA</div><section><b>Store Administrator</b><small>Administrator access</small></section></div>
      <span className="ss-admin-nav-caption">WORKSPACE</span>
      <nav>{modules.map(([id,label,icon])=><button key={id} className={active===id?"active":""} onClick={()=>setActive(id)}><i className={`bi ${icon}`}/>{label}{active===id&&<span>›</span>}</button>)}</nav>
      <div className="ss-admin-sidebar-bottom"><Link to="/">↗ View customer store</Link><button onClick={logout}><i className="bi bi-box-arrow-left"/> Sign out</button></div>
    </aside>
    <section className="ss-admin-main">
      <header className="ss-admin-topbar"><div><span>STYLESPHERE / ADMIN</span><h1>{title}</h1></div><div className="ss-admin-top-actions"><span className="ss-admin-live-dot">DEMO STORE</span><button onClick={logout}>Sign out ↗</button></div></header>
      {active === "overview" && <>
        <div className="ss-admin-welcome"><div><span>STORE PERFORMANCE</span><h2>Your store, at a glance.</h2><p>Manage your catalogue, orders and customer experience from one place.</p></div><div className="ss-admin-welcome-art">SS</div></div>
        <div className="ss-admin-stat-grid">{statCards.map(([label,value,icon])=><article key={label}><i className={`bi ${icon}`}/><span>{label}</span><b>{value}</b><small>Current browser data</small></article>)}</div>
        <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>QUICK ACCESS</span><h3>Store modules</h3></div></div><div className="ss-admin-module-grid">{modules.slice(1).map(([id,label,icon])=><button key={id} onClick={()=>setActive(id)}><i className={`bi ${icon}`}/><b>{label}</b><span>Open module →</span></button>)}</div></div>
      </>}
      {active === "products" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>CATALOGUE</span><h3>Product catalogue</h3><p>{products.length} products available in the demo catalogue.</p></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products..."/></div><div className="ss-admin-table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Availability</th></tr></thead><tbody>{filteredProducts.map(p=><tr key={p.id}><td><div className="ss-admin-product-cell"><img src={p.image} alt=""/><b>{p.name}</b></div></td><td>{p.category}</td><td>₹{Number(p.price||0).toLocaleString("en-IN")}</td><td><span className="ss-admin-status">{p.inStock?"In stock":"Out of stock"}</span></td></tr>)}</tbody></table></div></div>}
      {active === "inventory" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>STOCK CONTROL</span><h3>Inventory management</h3><p>Adjust local demo stock quantities.</p></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search inventory..."/></div><div className="ss-admin-inventory-list">{filteredProducts.map(p=><article key={p.id}><img src={p.image} alt=""/><div><b>{p.name}</b><small>{p.category} · ₹{Number(p.price||0).toLocaleString("en-IN")}</small></div><label>Available units<input type="number" min="0" value={stock[p.id]??(p.inStock?12:0)} onChange={e=>updateStock(p.id,e.target.value)}/></label></article>)}</div></div>}
      {active === "orders" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>FULFILMENT</span><h3>Order management</h3><p>Orders saved by this browser.</p></div></div>{orders.length? <div className="ss-admin-table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((o,i)=><tr key={o.id||i}><td>#{o.id||`SS-${1001+i}`}</td><td>{o.date||o.createdAt||"—"}</td><td>{o.items?.length||o.products?.length||0}</td><td>₹{Number(o.total||o.totalAmount||0).toLocaleString("en-IN")}</td><td><span className="ss-admin-status">{o.status||"Placed"}</span></td></tr>)}</tbody></table></div>:<div className="ss-admin-empty">No orders yet. Customer orders will appear here when available in local demo data.</div>}</div>}
      {active === "customers" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>RELATIONSHIPS</span><h3>Customer directory</h3><p>Customer records available in this browser.</p></div></div>{customers.length?<div className="ss-admin-table-wrap"><table><thead><tr><th>Customer</th><th>Email</th><th>Joined</th></tr></thead><tbody>{customers.map((c,i)=><tr key={c.id||i}><td>{c.name||c.fullName||"Customer"}</td><td>{c.email||"—"}</td><td>{c.createdAt||"—"}</td></tr>)}</tbody></table></div>:<div className="ss-admin-empty">No customer records found. Connect a backend to maintain a shared customer directory.</div>}</div>}
      {active === "returns" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>AFTER-SALES</span><h3>Returns & exchanges</h3><p>Review customer return requests.</p></div></div>{returns.length?<div className="ss-admin-table-wrap"><table><thead><tr><th>Request</th><th>Order</th><th>Reason</th><th>Status</th></tr></thead><tbody>{returns.map((r,i)=><tr key={r.id||i}><td>{r.id||`RET-${i+1}`}</td><td>{r.orderId||"—"}</td><td>{r.reason||"—"}</td><td><span className="ss-admin-status">{r.status||"Requested"}</span></td></tr>)}</tbody></table></div>:<div className="ss-admin-empty">No return requests yet.</div>}</div>}
      {active === "coupons" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>PROMOTIONS</span><h3>Coupon manager</h3><p>Create and store demo coupon codes.</p></div></div><form className="ss-admin-coupon-form" onSubmit={addCoupon}><input value={newCoupon} onChange={e=>setNewCoupon(e.target.value)} placeholder="NEWCOUPON" aria-label="New coupon code"/><button type="submit">Add coupon +</button></form><div className="ss-admin-table-wrap"><table><thead><tr><th>Coupon code</th><th>Offer</th><th>Status</th></tr></thead><tbody>{couponList.map(c=><tr key={c.code}><td><b>{c.code}</b></td><td>{c.discount}</td><td><span className="ss-admin-status">{c.status}</span></td></tr>)}</tbody></table></div></div>}
      {active === "analytics" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>INSIGHTS</span><h3>Store analytics</h3><p>Summary based on the demo data available in this browser.</p></div></div><div className="ss-admin-analytics-grid"><article><span>Products listed</span><b>{products.length}</b></article><article><span>Orders recorded</span><b>{orders.length}</b></article><article><span>Return rate</span><b>{orders.length?`${Math.round(returns.length/orders.length*100)}%`:"—"}</b></article><article><span>Wishlist entries</span><b>{read("ss-wishlist",[]).length}</b></article></div><p className="ss-admin-note">These are local demo metrics, not live business analytics.</p></div>}
      {active === "settings" && <div className="ss-admin-panel"><div className="ss-admin-panel-head"><div><span>CONFIGURATION</span><h3>Store settings</h3><p>Basic storefront configuration preview.</p></div></div><div className="ss-admin-settings"><label>Store name<input value="StyleSphere" readOnly/></label><label>Store currency<input value="INR (₹)" readOnly/></label><label>Store mode<input value="Frontend demo" readOnly/></label><label>Admin session<input value="Signed in on this browser" readOnly/></label></div><p className="ss-admin-note">Connect a backend to securely save store-wide settings and staff permissions.</p></div>}
      <footer className="ss-admin-footer">© {new Date().getFullYear()} StyleSphere · Admin workspace <span>Frontend demo · Local browser data</span></footer>
    </section>
  </main>;
}
