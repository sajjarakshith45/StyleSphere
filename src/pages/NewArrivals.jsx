
import React from "react";
import { Link } from "react-router-dom";

import { products } from "../data/products";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";

const NewArrivals = () => {
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useShop();

  // Display only newly added products
  const newProducts = products.filter(
    (product) => product.isNew === true
  );

  return (
    <main className="container py-5">

      {/* Page heading */}
      <section className="text-center mb-5">
        <span
          style={{
            color: "#a85c47",
            letterSpacing: "3px",
            fontWeight: "600",
          }}
        >
          JUST DROPPED
        </span>

        <h1 className="display-5 fw-bold mt-2">
          New Arrivals
        </h1>

        <p className="text-muted">
          Discover the latest styles added to StyleSphere.
        </p>
      </section>

      {/* Products */}
      {newProducts.length > 0 ? (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="mb-0">
              Latest Collection
            </h5>

            <span className="text-muted">
              {newProducts.length} products
            </span>
          </div>

          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-4">
            {newProducts.map((product) => (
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
        </>
      ) : (
        <div className="text-center py-5">
          <i
            className="bi bi-stars"
            style={{
              fontSize: "3.5rem",
              color: "#a85c47",
            }}
          />

          <h3 className="mt-3">
            New styles are coming soon!
          </h3>

          <p className="text-muted">
            We are preparing something special for you.
          </p>

          <Link to="/shop" className="btn btn-dark mt-2">
            Explore All Products
          </Link>
        </div>
      )}

    </main>
  );
};

export default NewArrivals;
