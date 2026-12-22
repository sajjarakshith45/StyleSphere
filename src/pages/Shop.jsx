import React, { useMemo, useState, useRef, useEffect } from "react";
import "../styles/shop.css";

import SearchBar from "../components/SearchBar";
import FilterSidebar from "../components/FilterSidebar";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import { useShop } from "../context/ShopContext";

const initialFilters = {
  category: "",
  maxPrice: 10000,
  sizes: [],
  colors: [],
};

const shopCategories = [
  {
    name: "Men",
    eyebrow: "REFINED ESSENTIALS",
    description: "Modern staples, made to stand out.",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Women",
    eyebrow: "EFFORTLESS EXPRESSION",
    description: "Fresh silhouettes for every moment.",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Unisex",
    eyebrow: "BEYOND THE ORDINARY",
    description: "Everyday pieces without boundaries.",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Accessories",
    eyebrow: "THE FINISHING TOUCH",
    description: "Small details. Strong impression.",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85",
  },
];

const Shop = () => {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();

  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState("featured");
  const [filterOpen, setFilterOpen] = useState(false);

  const filterRef = useRef(null);

  // Close filter panel when clicking outside or pressing Escape.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setFilterOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const name = (product.name || "").toLowerCase();
      const category = (product.category || "").toLowerCase();
      const search = searchText.trim().toLowerCase();

      const matchesSearch =
        name.includes(search) || category.includes(search);

      const matchesCategory =
        !filters.category ||
        category === filters.category.toLowerCase();

      const matchesPrice =
        Number(product.price) <= Number(filters.maxPrice);

      const matchesSize =
        !filters.sizes?.length ||
        filters.sizes.some((size) => product.sizes?.includes(size));

      const matchesColor =
        !filters.colors?.length ||
        filters.colors.some((color) =>
          product.colors?.some(
            (productColor) =>
              productColor.toLowerCase() === color.toLowerCase()
          )
        );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesSize &&
        matchesColor
      );
    });

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [searchText, filters, sortBy]);

  const clearFilters = () => {
    setSearchText("");
    setFilters({ ...initialFilters });
    setSortBy("featured");
  };

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.maxPrice < 10000 ? 1 : 0) +
    filters.sizes.length +
    filters.colors.length;

  const scrollToProducts = () => {
    document.getElementById("ss-products-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const selectCategory = (category) => {
    setFilters({ ...initialFilters, category });
    setSearchText("");
    scrollToProducts();
  };

  return (
    <>
      {/* PREMIUM IMAGE-LED HOMEPAGE HERO: no video dependency */}
      <section className="ss-home-hero">
        <img
          className="ss-home-hero-image"
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2400&q=90"
          alt="Men's contemporary fashion editorial"
          fetchPriority="high"
        />
        <div className="ss-home-hero-shade" />

        <div className="ss-home-hero-copy">
          <span className="ss-home-hero-kicker">
            STYLESPHERE / THE NEW SEASON
          </span>
          <h1>
            STYLE HAS
            <br />
            <em>NO LIMITS.</em>
          </h1>
          <p>
            Make your presence unforgettable.
            <br />
            Discover pieces that move with your identity.
          </p>
          <button
            type="button"
            className="ss-home-hero-cta"
            onClick={scrollToProducts}
          >
            EXPLORE THE COLLECTION
            <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </button>
        </div>

        <div className="ss-home-hero-meta">
          <span>CONFIDENCE IN EVERY THREAD</span>
          <span>01 — STYLESPHERE</span>
        </div>
        <span className="ss-home-hero-index" aria-hidden="true">01</span>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="ss-category-section" aria-labelledby="ss-category-title">
        <div className="ss-home-section-heading">
          <div>
            <span className="ss-section-kicker">CURATED FOR YOUR STYLE</span>
            <h2 id="ss-category-title">Find your direction.</h2>
          </div>
          <p>Four ways to make the look your own.</p>
        </div>

        <div className="ss-category-grid">
          {shopCategories.map((category, index) => (
            <button
              type="button"
              className="ss-category-card"
              key={category.name}
              onClick={() => selectCategory(category.name)}
              aria-label={`Shop ${category.name}`}
            >
              <img src={category.image} alt="" loading="lazy" />
              <span className="ss-category-shade" />
              <span className="ss-category-number">0{index + 1}</span>
              <span className="ss-category-copy">
                <small>{category.eyebrow}</small>
                <strong>{category.name}</strong>
                <span>{category.description}</span>
              </span>
              <span className="ss-category-arrow" aria-hidden="true">
                <i className="bi bi-arrow-up-right" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* EXISTING SHOPPING EXPERIENCE */}
      <section
        className="container-fluid ss-shop-page"
        id="ss-products-section"
      >
        <header className="ss-shop-heading">
          <p className="ss-shop-eyebrow">THE STYLESPHERE EDIT</p>
          <h1>Explore the Collection</h1>
          <p>Considered pieces. Everyday confidence. Your signature style.</p>
        </header>

        <div className="ss-shop-search">
          <SearchBar onSearch={setSearchText} />
        </div>

        <div className="ss-shop-toolbar">
          <p className="ss-shop-results">
            <strong>{filteredProducts.length}</strong>{" "}
            {filteredProducts.length === 1 ? "product" : "products"} found
            {filters.category && (
              <button
                type="button"
                className="ss-active-category"
                onClick={() => setFilters({ ...filters, category: "" })}
              >
                {filters.category} <i className="bi bi-x" />
              </button>
            )}
          </p>

          <div className="ss-shop-toolbar-actions">
            <div
              className="ss-filter-popover-wrap"
              ref={filterRef}
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover)").matches) {
                  setFilterOpen(true);
                }
              }}
              onMouseLeave={() => {
                if (window.matchMedia("(hover: hover)").matches) {
                  setFilterOpen(false);
                }
              }}
            >
              <button
                type="button"
                className={`ss-filter-trigger ${filterOpen ? "is-open" : ""}`}
                onClick={() => setFilterOpen((open) => !open)}
                aria-expanded={filterOpen}
                aria-haspopup="true"
              >
                <i className="bi bi-sliders2" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ss-filter-count">{activeFilterCount}</span>
                )}
                <i
                  className={`bi ${filterOpen ? "bi-chevron-up" : "bi-chevron-down"}`}
                  aria-hidden="true"
                />
              </button>

              {filterOpen && (
                <div className="ss-filter-popover">
                  <div className="ss-filter-popover-heading">
                    <h2>Filter products</h2>
                    <button
                      type="button"
                      onClick={() => setFilterOpen(false)}
                      aria-label="Close filters"
                    >
                      <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                  </div>

                  <FilterSidebar
                    onFilterChange={setFilters}
                    onClearFilters={() => setFilters({ ...initialFilters })}
                  />

                  <div className="ss-filter-popover-footer">
                    <button
                      type="button"
                      className="ss-filter-clear"
                      onClick={() => setFilters({ ...initialFilters })}
                    >
                      Clear filters
                    </button>
                    <button
                      type="button"
                      className="ss-filter-apply"
                      onClick={() => setFilterOpen(false)}
                    >
                      Show {filteredProducts.length} products
                    </button>
                  </div>
                </div>
              )}
            </div>

            <label className="ss-sort-control">
              <span>Sort by</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 g-md-4 ss-shop-product-grid">
            {filteredProducts.map((product) => (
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
        ) : (
          <div className="ss-no-products">
            <i className="bi bi-search" aria-hidden="true" />
            <h4>No products found</h4>
            <p>Try another search or adjust your filters.</p>
            <button
              type="button"
              className="ss-clear-button"
              onClick={clearFilters}
            >
              Clear search and filters
            </button>
          </div>
        )}
      </section>
    </>
  );
};

export default Shop;
