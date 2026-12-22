
import React, { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import { useShop } from "../context/ShopContext";
import "../styles/search.css";

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [priceLimit, setPriceLimit] = useState("all");
  const [availability, setAvailability] = useState("all");

  const { addToCart, toggleWishlist, isWishlisted } = useShop();

  // Keep the input synchronized when the URL changes.
  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  // Get available categories from the product data.
  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map(
            (product) =>
              product.category ||
              product.type ||
              product.productCategory
          )
          .filter(Boolean)
      ),
    ].sort((a, b) => String(a).localeCompare(String(b)));
  }, []);

  // Normalize simple singular/plural search variations.
  const getWordVariations = (word) => {
    const variations = [word];

    if (word.endsWith("ies") && word.length > 3) {
      variations.push(word.slice(0, -3) + "y");
    } else if (word.endsWith("s") && word.length > 1) {
      variations.push(word.slice(0, -1));
    } else {
      variations.push(
        word.endsWith("y")
          ? word.slice(0, -1) + "ies"
          : word + "s"
      );
    }

    return variations;
  };

  const filteredProducts = useMemo(() => {
    const searchText = query.trim().toLowerCase();
    const searchWords = searchText.split(/\s+/).filter(Boolean);

    let result = products.filter((product) => {
      const productName =
        product.name ||
        product.title ||
        product.productName ||
        "";

      const productCategory =
        product.category ||
        product.type ||
        product.productCategory ||
        "";

      const productDescription =
        product.description ||
        product.details ||
        "";

      const productBrand = product.brand || "";

      const productTags = Array.isArray(product.tags)
        ? product.tags
        : [];

      const searchableText = [
        productName,
        productCategory,
        productDescription,
        productBrand,
        ...productTags,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      // Every search word must match the product information.
      const matchesSearch =
        searchWords.length === 0 ||
        searchWords.every((word) => {
          const variations = getWordVariations(word);

          return variations.some((variation) =>
            searchableText.includes(variation)
          );
        });

      const matchesCategory =
        category === "all" ||
        String(productCategory).toLowerCase() ===
          category.toLowerCase();

      const price = Number(product.price || 0);

      const matchesPrice =
        priceLimit === "all" ||
        (priceLimit === "under1000" && price < 1000) ||
        (priceLimit === "1000to2500" &&
          price >= 1000 &&
          price <= 2500) ||
        (priceLimit === "over2500" && price > 2500);

      const inStock = product.inStock !== false;

      const matchesAvailability =
        availability === "all" ||
        (availability === "inStock" && inStock) ||
        (availability === "outOfStock" && !inStock);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesAvailability
      );
    });

    result = [...result];

    switch (sortBy) {
      case "priceLow":
        result.sort(
          (a, b) => Number(a.price || 0) - Number(b.price || 0)
        );
        break;

      case "priceHigh":
        result.sort(
          (a, b) => Number(b.price || 0) - Number(a.price || 0)
        );
        break;

      case "name":
        result.sort((a, b) =>
          String(
            a.name || a.title || a.productName || ""
          ).localeCompare(
            String(b.name || b.title || b.productName || "")
          )
        );
        break;

      case "newest":
        result.sort(
          (a, b) =>
            Number(Boolean(b.isNew || b.newArrival)) -
            Number(Boolean(a.isNew || a.newArrival))
        );
        break;

      default:
        break;
    }

    return result;
  }, [query, category, sortBy, priceLimit, availability]);

  // Update the URL when searching.
  const handleSearch = (event) => {
    event.preventDefault();

    const nextParams = new URLSearchParams(searchParams);

    if (query.trim()) {
      nextParams.set("q", query.trim());
    } else {
      nextParams.delete("q");
    }

    setSearchParams(nextParams);
  };

  // Update results while typing and keep the URL in sync.
  const handleQueryChange = (event) => {
    const value = event.target.value;
    setQuery(value);

    const nextParams = new URLSearchParams(searchParams);

    if (value.trim()) {
      nextParams.set("q", value.trim());
    } else {
      nextParams.delete("q");
    }

    setSearchParams(nextParams, { replace: true });
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setSortBy("featured");
    setPriceLimit("all");
    setAvailability("all");
    setSearchParams({});
  };

  return (
    <main className="ss-search-page">
      <section className="ss-search-hero">
        <p className="ss-search-eyebrow">
          FIND YOUR NEXT FAVORITE
        </p>

        <h1>Search the Collection</h1>

        <p>Discover pieces that feel like you.</p>

        <form
          className="ss-search-form"
          onSubmit={handleSearch}
          role="search"
        >
          <i className="bi bi-search" aria-hidden="true" />

          <input
            type="search"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search products, styles, or categories"
            aria-label="Search products"
          />

          {query && (
            <button
              type="button"
              className="ss-search-clear-input"
              onClick={() => {
                setQuery("");
                const nextParams = new URLSearchParams(searchParams);
                nextParams.delete("q");
                setSearchParams(nextParams, { replace: true });
              }}
              aria-label="Clear search"
            >
              <i className="bi bi-x-lg" />
            </button>
          )}

          <button type="submit" className="ss-search-submit">
            Search
          </button>
        </form>
      </section>

      <section className="ss-search-content">
        <div className="ss-search-results-heading">
          <div>
            <p className="ss-search-eyebrow">
              THE STYLES HERE FOR YOU
            </p>

            <h2>Explore Products</h2>

            <p className="ss-search-count" aria-live="polite">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "item" : "items"} found
              {query.trim() ? ` for "${query.trim()}"` : ""}
            </p>
          </div>

          <Link to="/shop" className="ss-search-back-link">
            Browse all collections
            <i className="bi bi-arrow-up-right" />
          </Link>
        </div>

        <div className="ss-search-toolbar">
          <div className="ss-search-filter">
            <label htmlFor="ss-category">Category</label>

            <select
              id="ss-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="ss-search-filter">
            <label htmlFor="ss-price">Price</label>

            <select
              id="ss-price"
              value={priceLimit}
              onChange={(event) => setPriceLimit(event.target.value)}
            >
              <option value="all">Any price</option>
              <option value="under1000">Under ₹1,000</option>
              <option value="1000to2500">₹1,000–₹2,500</option>
              <option value="over2500">Over ₹2,500</option>
            </select>
          </div>

          <div className="ss-search-filter">
            <label htmlFor="ss-availability">Availability</label>

            <select
              id="ss-availability"
              value={availability}
              onChange={(event) =>
                setAvailability(event.target.value)
              }
            >
              <option value="all">All products</option>
              <option value="inStock">In stock</option>
              <option value="outOfStock">Out of stock</option>
            </select>
          </div>

          <div className="ss-search-filter ss-search-sort">
            <label htmlFor="ss-sort">Sort by</label>

            <select
              id="ss-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="newest">New arrivals first</option>
              <option value="priceLow">Price: low to high</option>
              <option value="priceHigh">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

          <button
            type="button"
            className="ss-search-reset"
            onClick={clearFilters}
          >
            Reset
          </button>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="ss-search-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                isWishlisted={isWishlisted(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="ss-search-empty">
            <div className="ss-search-empty-icon">
              <i className="bi bi-search" />
            </div>

            <h3>No Matching Styles Found</h3>

            <p>
              No products matched "{query.trim()}" with the current
              filters. Try another keyword or reset the filters.
            </p>

            <button
              type="button"
              className="ss-search-submit"
              onClick={clearFilters}
            >
              Clear Search and Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default Search;
