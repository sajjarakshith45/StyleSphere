
import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import "../styles/productDetails.css";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import { useShop } from "../context/ShopContext";
import { useToast } from "../context/ToastContext";
import useRecentlyViewed from "../hooks/useRecentlyViewed";
import SizeGuideModal from "../components/SizeGuideModal";
import DeliveryChecker from "../components/DeliveryChecker";
import ProductReviews from "../components/ProductReviews";
import RecentlyViewed from "../components/RecentlyViewed";

const ProductDetails = () => {
  const { id } = useParams();

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useShop();

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [message, setMessage] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const { showToast } = useToast();
  const { ids: recentIds, clear: clearRecent } = useRecentlyViewed(product?.id);

  // Reset selections when navigating to another product.
  useEffect(() => {
    setSelectedSize("");
    setSelectedColor("");
    setQuantity(1);
    setActiveImage(0);
    setMessage("");
  }, [id]);

  const images = useMemo(() => {
    if (!product) return [];

    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images;
    }

    return product.image ? [product.image] : [];
  }, [product]);

  const sizes = product?.sizes || [];
  const colors = product?.colors || [];
  const inStock = product?.inStock !== false;

  const discount =
    product?.originalPrice > product?.price
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100
        )
      : 0;

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    return products
      .filter(
        (item) =>
          String(item.id) !== String(product.id) &&
          item.category === product.category
      )
      .slice(0, 4);
  }, [product]);

  const handleAddToCart = () => {
    if (!inStock) {
      setMessage("This product is currently unavailable.");
      return;
    }

    if (sizes.length > 0 && !selectedSize) {
      setMessage("Please select a size before adding to bag.");
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      setMessage("Please select a color before adding to bag.");
      return;
    }

    const safeQuantity = Math.max(
      1,
      Math.min(10, Math.floor(Number(quantity) || 1))
    );

    addToCart(product, safeQuantity, selectedSize, selectedColor);
    setQuantity(safeQuantity);
    setMessage("Added to your bag successfully!");
  };

  const handleWishlist = () => {
    const alreadyWishlisted = isWishlisted(product.id);

    toggleWishlist(product);

    setMessage(
      alreadyWishlisted
        ? "Removed from your wishlist."
        : "Added to your wishlist."
    );
  };

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: `Check out ${product.name} on StyleSphere`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("Product link copied to clipboard.");
    } catch (error) {
      // User cancelling the native share sheet is not an error.
      if (error?.name !== "AbortError") showToast("Could not copy the link.", "error");
    }
  };

  const changeQuantity = (amount) => {
    setQuantity((current) => {
      const currentValue = Number(current) || 1;

      return Math.max(
        1,
        Math.min(10, currentValue + amount)
      );
    });

    setMessage("");
  };

  if (!product) {
    return (
      <section className="container ss-product-not-found">
        <i className="bi bi-bag-x" aria-hidden="true"></i>
        <h2>Product not found</h2>
        <p>
          This product may have been removed or the link may be
          incorrect.
        </p>
        <Link to="/shop" className="ss-product-back-button">
          Back to Shop
        </Link>
      </section>
    );
  }

  return (
    <main className="container ss-product-details">
      {/* Breadcrumb */}
      <nav
        className="ss-product-breadcrumb"
        aria-label="Breadcrumb"
      >
        <Link to="/">Home</Link>
        <i className="bi bi-chevron-right" aria-hidden="true"></i>
        <Link to="/shop">Shop</Link>
        <i className="bi bi-chevron-right" aria-hidden="true"></i>
        <span>{product.name}</span>
      </nav>

      <div className="row g-4 g-lg-5 ss-product-layout">
        {/* Product images */}
        <div className="col-12 col-lg-6">
          <div className="ss-product-gallery">
            <div className="ss-product-main-image">
              {images[activeImage] ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                />
              ) : (
                <div className="ss-product-image-placeholder">
                  <i className="bi bi-image" aria-hidden="true"></i>
                  <span>Image unavailable</span>
                </div>
              )}

              {product.isNew && (
                <span className="ss-product-new-badge">
                  NEW
                </span>
              )}

              {discount > 0 && (
                <span className="ss-product-discount-badge">
                  {discount}% OFF
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="ss-product-thumbnails">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={`ss-product-thumbnail ${
                      activeImage === index ? "active" : ""
                    }`}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === index}
                  >
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Product information */}
        <div className="col-12 col-lg-6">
          <section className="ss-product-info">
            <p className="ss-product-category">
              {product.category || "Fashion"}
            </p>

            <h1>{product.name}</h1>

            <div className="ss-product-rating">
              <span
                className="ss-rating-stars"
                aria-label={`${product.rating ?? 0} out of 5 stars`}
              >
                <i className="bi bi-star-fill" aria-hidden="true"></i>{" "}
                {Number(product.rating ?? 0).toFixed(1)}
              </span>

              <span className="ss-rating-divider">|</span>

              <span>{product.reviewCount ?? 0} reviews</span>
            </div>

            {/* Price */}
            <div className="ss-product-price">
              <span className="ss-current-price">
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </span>

              {discount > 0 && (
                <>
                  <span className="ss-original-price">
                    ₹
                    {Number(product.originalPrice).toLocaleString(
                      "en-IN"
                    )}
                  </span>

                  <span className="ss-savings">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className="ss-product-tax-note">
              Inclusive of all applicable taxes
            </p>

            {product.description && (
              <p className="ss-product-description">
                {product.description}
              </p>
            )}

            {/* Stock status */}
            <div className="ss-product-stock">
              <span
                className={`ss-stock-dot ${
                  inStock ? "in-stock" : "out-stock"
                }`}
              />
              {inStock
                ? "In stock and ready to ship"
                : "Currently unavailable"}
            </div>

            {/* Size selection */}
            {sizes.length > 0 && (
              <div className="ss-product-option">
                <div className="ss-option-heading">
                  <label>Choose size</label>
                  <span>
                    {selectedSize || "Select your size"}
                  </span>
                </div>

                {!(sizes.length === 1 && /one size/i.test(sizes[0])) && (
                  <button
                    type="button"
                    className="ss-size-guide-link"
                    onClick={() => setSizeGuideOpen(true)}
                  >
                    <i className="bi bi-rulers" aria-hidden="true" /> Size guide
                  </button>
                )}

                <div className="ss-size-options">
                  {sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={`ss-size-button ${
                        selectedSize === size ? "selected" : ""
                      }`}
                      onClick={() => {
                        setSelectedSize(size);
                        setMessage("");
                      }}
                      aria-pressed={selectedSize === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color selection */}
            {colors.length > 0 && (
              <div className="ss-product-option">
                <div className="ss-option-heading">
                  <label>Choose color</label>
                  <span>
                    {selectedColor || "Select a color"}
                  </span>
                </div>

                <div className="ss-color-options">
                  {colors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={`ss-color-button ${
                        selectedColor === color ? "selected" : ""
                      }`}
                      onClick={() => {
                        setSelectedColor(color);
                        setMessage("");
                      }}
                      aria-pressed={selectedColor === color}
                      title={color}
                    >
                      <span>{color}</span>

                      {selectedColor === color && (
                        <i className="bi bi-check2" aria-hidden="true"></i>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="ss-product-option">
              <div className="ss-option-heading">
                <label htmlFor="ss-product-quantity">
                  Quantity
                </label>
                <span>
                  {quantity} {quantity === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="ss-quantity-control">
                <button
                  type="button"
                  onClick={() => changeQuantity(-1)}
                  disabled={Number(quantity) <= 1}
                  aria-label="Decrease quantity"
                >
                  <i className="bi bi-dash" aria-hidden="true"></i>
                </button>

                <input
                  id="ss-product-quantity"
                  type="number"
                  min="1"
                  max="10"
                  step="1"
                  value={quantity}
                  onChange={(event) => {
                    const value = event.target.value;

                    if (value === "") {
                      setQuantity("");
                      setMessage("");
                      return;
                    }

                    const nextValue = Number(value);

                    if (
                      Number.isInteger(nextValue) &&
                      nextValue >= 1 &&
                      nextValue <= 10
                    ) {
                      setQuantity(nextValue);
                      setMessage("");
                    }
                  }}
                  onBlur={() => {
                    const value = Number(quantity);

                    setQuantity(
                      Number.isFinite(value)
                        ? Math.max(1, Math.min(10, Math.floor(value)))
                        : 1
                    );
                  }}
                  aria-label="Product quantity"
                />

                <button
                  type="button"
                  onClick={() => changeQuantity(1)}
                  disabled={Number(quantity) >= 10}
                  aria-label="Increase quantity"
                >
                  <i className="bi bi-plus" aria-hidden="true"></i>
                </button>
              </div>
            </div>

            {/* Feedback */}
            {message && (
              <p
                className={`ss-product-message ${
                  message.includes("successfully") ||
                  message.includes("Added to your wishlist")
                    ? "success"
                    : message.includes("Removed")
                      ? "info"
                      : "error"
                }`}
                role="status"
                aria-live="polite"
              >
                {message}
              </p>
            )}

            {/* Actions */}
            <div className="ss-product-actions">
              <button
                type="button"
                className="ss-add-to-bag"
                onClick={handleAddToCart}
                disabled={!inStock}
              >
                <i className="bi bi-bag-plus" aria-hidden="true"></i>
                {inStock ? "Add to Bag" : "Out of Stock"}
              </button>

              <button
                type="button"
                className={`ss-product-wishlist ${
                  isWishlisted(product.id) ? "wishlisted" : ""
                }`}
                onClick={handleWishlist}
                aria-label={
                  isWishlisted(product.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={isWishlisted(product.id)}
                title="Wishlist"
              >
                <i
                  className={`bi ${
                    isWishlisted(product.id)
                      ? "bi-heart-fill"
                      : "bi-heart"
                  }`}
                  aria-hidden="true"
                ></i>
              </button>
            </div>

            <div className="ss-product-secondary-actions">
              <button type="button" onClick={handleShare}>
                <i className="bi bi-share" aria-hidden="true" /> Share
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <i className="bi bi-chat-square-text" aria-hidden="true" /> Reviews
              </button>
            </div>

            <DeliveryChecker />

            {/* Shopping benefits */}
            <div className="ss-product-benefits">
              <div>
                <i className="bi bi-truck" aria-hidden="true"></i>
                <span>Delivery options available</span>
              </div>

              <div>
                <i className="bi bi-arrow-repeat" aria-hidden="true"></i>
                <span>Check return policy at checkout</span>
              </div>

              <div>
                <i className="bi bi-shield-check" aria-hidden="true"></i>
                <span>Secure shopping experience</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="ss-related-products">
          <div className="ss-related-heading">
            <div>
              <p>MORE TO EXPLORE</p>
              <h2>You may also like</h2>
            </div>

            <Link to="/shop">View all products</Link>
          </div>

          <div className="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 g-md-4">
            {relatedProducts.map((relatedProduct) => (
              <div className="col" key={relatedProduct.id}>
                <ProductCard
                  product={relatedProduct}
                  onAddToCart={addToCart}
                  onToggleWishlist={toggleWishlist}
                  isWishlisted={isWishlisted(relatedProduct.id)}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <ProductReviews productId={product.id} />

      <RecentlyViewed ids={recentIds} currentId={product.id} onClear={clearRecent} />

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        category={product.category}
      />
    </main>
  );
};

export default ProductDetails;
