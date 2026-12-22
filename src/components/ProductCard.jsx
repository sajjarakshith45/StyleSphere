
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import "../styles/productCard.css";

const ProductCard = ({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const discount =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100
        )
      : 0;

  const imageSrc = product.image || product.images?.[0];

  const sizes = product.sizes?.length
    ? product.sizes
    : ["One Size"];

  const productDetailsPath = `/product/${product.id}`;

  // Lock background scrolling while the popup is open.
  useEffect(() => {
    if (!showSizeModal) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth -
      document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowSizeModal(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;

      document.removeEventListener("keydown", handleEscape);
    };
  }, [showSizeModal]);

  const handleAddToCart = () => {
    if (product.inStock === false) return;

    setSelectedSize("");
    setQuantity(1);
    setShowSizeModal(true);
  };

  const closeSizeModal = () => {
    setShowSizeModal(false);
  };

  const confirmAddToCart = () => {
    if (!selectedSize || product.inStock === false) return;

    if (typeof onAddToCart === "function") {
      // Matches ShopContext.addToCart(product, quantity, selectedSize, selectedColor).
      onAddToCart(
        product,
        quantity,
        selectedSize,
        product.selectedColor || ""
      );

      setShowSizeModal(false);
      setAdded(true);

      window.setTimeout(() => {
        setAdded(false);
      }, 1600);
    }
  };

  const handleWishlist = () => {
    if (typeof onToggleWishlist === "function") {
      onToggleWishlist(product);
    }
  };

  return (
    <>
      <article className="ss-product-card">
        {/* Product Image */}
        <div className="ss-product-image-wrap">
          {!imageLoaded && !imageError && imageSrc && (
            <div className="ss-product-image-placeholder">
              <span>Loading style...</span>
            </div>
          )}

          {imageSrc && !imageError ? (
            <Link
              to={productDetailsPath}
              className="ss-product-card-image-link"
              aria-label={`View details for ${product.name}`}
            >
              <img
                className={`ss-product-image ${
                  imageLoaded ? "is-loaded" : ""
                }`}
                src={imageSrc}
                alt={product.name}
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
              />
            </Link>
          ) : (
            <Link
              to={productDetailsPath}
              className="ss-product-image-placeholder ss-image-error"
              aria-label={`View details for ${product.name}`}
            >
              <i className="bi bi-image" aria-hidden="true" />
              <span>View product details</span>
            </Link>
          )}

          {/* Discount Badge */}
          {discount > 0 && (
            <span className="ss-product-discount">
              {discount}% OFF
            </span>
          )}

          {/* New Arrival Badge */}
          {product.isNew && (
            <span className="ss-product-new">NEW</span>
          )}

          {/* Wishlist Button */}
          <button
            type="button"
            className={`ss-product-wishlist ${
              isWishlisted ? "is-wishlisted" : ""
            }`}
            onClick={handleWishlist}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
          >
            <i
              className={
                isWishlisted ? "bi bi-heart-fill" : "bi bi-heart"
              }
              aria-hidden="true"
            />
          </button>

          {/* Stock Status */}
          {product.inStock === false && (
            <div className="ss-product-out-of-stock">
              Out of stock
            </div>
          )}

          {/* Add to Bag */}
          <button
            type="button"
            className="ss-product-quick-add"
            aria-label={product.inStock === false ? `${product.name} is unavailable` : `Choose size and quantity for ${product.name}`}
            onClick={handleAddToCart}
            disabled={product.inStock === false}
          >
            <i className="bi bi-bag-plus" aria-hidden="true" />

            {product.inStock === false
              ? "Unavailable"
              : added
                ? "Added to Bag ✓"
                : "Add to Bag"}
          </button>
        </div>

        {/* Product Information */}
        <div className="ss-product-details">
          <p className="ss-product-category">
            {product.category}
          </p>

          <h3 className="ss-product-name" title={product.name}>
            <Link
              to={productDetailsPath}
              className="ss-product-card-name-link"
            >
              {product.name}
            </Link>
          </h3>

          {/* Rating */}
          <div className="ss-product-rating">
            <i className="bi bi-star-fill" aria-hidden="true" />
            <span>{Number(product.rating || 0).toFixed(1)}</span>

            <span className="ss-product-review-count">
              ({product.reviewCount || 0} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="ss-product-pricing">
            <span className="ss-product-price">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>

            {product.originalPrice > product.price && (
              <span className="ss-product-original-price">
                ₹
                {Number(product.originalPrice).toLocaleString(
                  "en-IN"
                )}
              </span>
            )}
          </div>

          {/* Available Sizes */}
          {product.sizes?.length > 0 && (
            <div className="ss-product-sizes">
              <span>Sizes:</span>{" "}
              {product.sizes.slice(0, 5).join(" · ")}
            </div>
          )}
        </div>
      </article>

      {/* Size Selection Modal - Rendered outside the card */}
      {showSizeModal &&
        createPortal(
          <div
            className="ss-size-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeSizeModal();
              }
            }}
          >
            <section
              className="ss-size-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`size-modal-title-${product.id}`}
            >
              {/* Close Button */}
              <button
                type="button"
                className="ss-size-modal-close"
                onClick={closeSizeModal}
                aria-label="Close size selector"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>

              {/* Product Preview */}
              <div className="ss-size-modal-product">
                {imageSrc && (
                  <img src={imageSrc} alt={product.name} />
                )}

                <div>
                  <span className="ss-size-modal-eyebrow">
                    STYLESPHERE
                  </span>

                  <h2 id={`size-modal-title-${product.id}`}>
                    Select your size
                  </h2>

                  <p>{product.name}</p>

                  <strong>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              {/* Size Options */}
              <div className="ss-size-modal-section">
                <h3>Choose your size</h3>

                <div className="ss-size-modal-options">
                  {sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={`ss-size-modal-option ${
                        selectedSize === size ? "selected" : ""
                      }`}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="ss-size-modal-quantity">
                <div>
                  <h3>Quantity</h3>
                  <p>Select how many you need.</p>
                </div>

                <div className="ss-quantity-selector">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.max(1, current - 1)
                      )
                    }
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span aria-live="polite">{quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(10, current + 1)
                      )
                    }
                    disabled={quantity >= 10}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Confirm Add to Bag */}
              <button
                type="button"
                className="ss-size-modal-add"
                onClick={confirmAddToCart}
                disabled={!selectedSize}
              >
                <i
                  className="bi bi-bag-plus me-2"
                  aria-hidden="true"
                />
                Add to Bag · ₹
                {(
                  Number(product.price) * quantity
                ).toLocaleString("en-IN")}
              </button>

              {!selectedSize && (
                <p className="ss-size-modal-hint">
                  Please select a size to continue.
                </p>
              )}
            </section>
          </div>,
          document.body
        )}
    </>
  );
};

export default ProductCard;
