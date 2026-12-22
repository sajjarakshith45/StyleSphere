
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ShopProvider, useShop } from "./context/ShopContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import ThemeToggle from "./components/ThemeToggle";
import BackToTop from "./components/BackToTop";
import ProductCard from "./components/ProductCard";

import Shop from "./pages/Shop";
import NewArrivals from "./pages/NewArrivals";
import Search from "./pages/Search";
import StyleQuiz from "./pages/StyleQuiz";
import OutfitStudio from "./pages/OutfitStudio";
import StyleRecommendations from "./pages/StyleRecommendations";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyOrders from "./pages/MyOrders";
import MyAddresses from "./pages/MyAddresses";
import FooterInfo from "./pages/FooterInfo";
import Profile from "./pages/Profile";
import StyleLab from "./pages/StyleLab";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import { isAdminSessionValid } from "./utils/security";

import "./App.css";

// Wishlist page
const Wishlist = () => {
  const {
    wishlist,
    toggleWishlist,
    isWishlisted,
    addToCart,
  } = useShop();

  return (
    <main className="container py-5">
      <h2 className="mb-4">My Wishlist</h2>

      {wishlist.length === 0 ? (
        <div className="text-center py-5">
          <i
            className="bi bi-heart"
            style={{ fontSize: "3rem" }}
            aria-hidden="true"
          />

          <h4 className="mt-3">Your wishlist is empty</h4>
          <p>Save your favorite styles to find them here.</p>

          <Link to="/shop" className="btn btn-dark">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-4">
          {wishlist.map((product) => (
            <div className="col" key={product.id}>
              <ProductCard
                product={product}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                isWishlisted={isWishlisted(product.id)}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

// Page not found
const NotFound = () => (
  <main className="container text-center py-5">
    <i
      className="bi bi-exclamation-circle"
      style={{ fontSize: "3rem" }}
      aria-hidden="true"
    />

    <h2 className="mt-3">Page Not Found</h2>
    <p>The page you are looking for does not exist.</p>

    <Link to="/shop" className="btn btn-dark mt-2">
      Back to Shop
    </Link>
  </main>
);

// Main application layout
const AppLayout = () => {
  const {
    cartItems,
    cartCount,
    wishlist,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useShop();

  return (
    <div className="stylesphere-app">

      {/* Navigation */}
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onCartClick={() => setIsCartOpen(true)}
      />

      {/* Theme toggle */}
      <div className="ss-theme-container">
        <ThemeToggle />
      </div>

      {/* Application pages */}
      <main className="ss-main-content">
        <Routes>

          {/* Home and shopping */}
          <Route path="/" element={<Shop />} />
          <Route
            path="/home"
            element={<Navigate to="/" replace />}
          />
          <Route path="/shop" element={<Shop />} />

          {/* Search */}
          <Route path="/search" element={<Search />} />

          {/* Product details */}
          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />

          {/* Wishlist */}
          <Route
            path="/wishlist"
            element={<Wishlist />}
          />

          {/* Style DNA Quiz */}
          <Route
            path="/style-quiz"
            element={<StyleQuiz />}
          />

          {/* Outfit Studio */}
          <Route
            path="/studio"
            element={<OutfitStudio />}
          />

          {/* AI Outfit Recommendations */}
          <Route
            path="/recommendations"
            element={<StyleRecommendations />}
          />

          {/* Style Toolkit */}
          <Route
            path="/style-lab"
            element={<StyleLab />}
          />

          {/* Checkout */}
          <Route
            path="/checkout"
            element={<Checkout />}
          />

          {/* Order confirmation */}
          <Route
            path="/order-confirmation/:orderId"
            element={<OrderConfirmation />}
          />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User account */}
          <Route path="/profile" element={<Profile />} />

          <Route
            path="/profile/details"
            element={<Profile />}
          />

          <Route
            path="/profile/orders"
            element={<MyOrders />}
          />

          <Route
            path="/profile/addresses"
            element={<MyAddresses />}
          />

          {/* Footer information pages */}
          <Route path="/help" element={<FooterInfo />} />
          <Route path="/contact" element={<FooterInfo />} />
          <Route path="/shipping" element={<FooterInfo />} />
          <Route path="/returns" element={<FooterInfo />} />

          {/* Unknown URLs */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </main>

      {/* Footer */}
      <Footer />

      <BackToTop />

      {/* Cart drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
      />

    </div>
  );
};

// Application providers
const AdminPortal = () => (
  <Routes>
    <Route path="login" element={<AdminLogin />} />
    <Route path="dashboard" element={isAdminSessionValid() ? <AdminDashboard /> : <Navigate to="/admin/login" replace />} />
    <Route path="*" element={<Navigate to={isAdminSessionValid() ? "/admin/dashboard" : "/admin/login"} replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <ShopProvider>
          <Routes>
            <Route path="/admin/*" element={<AdminPortal />} />
            <Route path="/*" element={<AppLayout />} />
          </Routes>
        </ShopProvider>
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
);

export default App;
