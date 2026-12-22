
import React, { useState } from "react";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import { useShop } from "../context/ShopContext";
import "../styles/styleRecommendations.css";

const StyleRecommendations = () => {
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useShop();

  const [style, setStyle] = useState("Smart Casual");
  const [occasion, setOccasion] = useState("College");
  const [budget, setBudget] = useState("5000");
  const [color, setColor] = useState("Any");
  const [outfits, setOutfits] = useState([]);
  const [generated, setGenerated] = useState(false);
  const [generationKey, setGenerationKey] = useState(0);

  const getText = (product) =>
    [
      product.name,
      product.category,
      product.description,
      product.brand,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

  // Identify product categories
  const getCategory = (product) => {
    const name = getText(product);

    if (
      /sneaker|shoe|footwear|boot|sandal|slipper|loafer|heel/.test(name)
    ) return "footwear";

    if (
      /jeans|trousers|trouser|pants|shorts|skirt|leggings|cargo/.test(name)
    ) return "bottom";

    if (
      /shirt|t-shirt|tee|top|jacket|hoodie|blouse|kurta/.test(name)
    ) return "top";

    return "other";
  };

  const styleKeywords = {
    Casual: ["t-shirt", "tee", "jeans", "sneakers"],
    Formal: ["shirt", "trousers", "formal"],
    Streetwear: ["oversized", "graphic", "jacket", "sneakers"],
    Minimalist: ["classic", "minimalist", "white", "black"],
    "Smart Casual": ["classic", "shirt", "trousers", "jeans"],
    Traditional: ["kurta", "traditional", "ethnic"],
  };

  const occasionKeywords = {
    College: ["t-shirt", "jeans", "sneakers"],
    Office: ["shirt", "trousers"],
    Party: ["jacket", "stylish", "premium"],
    Wedding: ["traditional", "ethnic", "formal"],
    Travel: ["casual", "jeans", "sneakers"],
    "Daily Wear": ["classic", "everyday", "casual"],
  };

  const scoreProduct = (product) => {
    const name = getText(product);
    let score = Number(product.rating || 0);

    (styleKeywords[style] || []).forEach((word) => {
      if (name.includes(word)) score += 3;
    });

    (occasionKeywords[occasion] || []).forEach((word) => {
      if (name.includes(word)) score += 2;
    });

    if (color !== "Any") {
      const hasColor = (product.colors || []).some(
        (c) => c.toLowerCase() === color.toLowerCase()
      );

      if (hasColor) score += 5;
    }

    return score;
  };

  const generateOutfits = (event) => {
    event.preventDefault();

    const maxBudget = Number(budget);

    const available = products.filter(
      (product) =>
        product.inStock !== false &&
        Number(product.price) > 0
    );

    const ranked = available
      .map((product) => ({
        ...product,
        score: scoreProduct(product),
      }))
      .sort((a, b) => b.score - a.score);

    const tops = ranked.filter(
      (product) => getCategory(product) === "top"
    );

    const bottoms = ranked.filter(
      (product) => getCategory(product) === "bottom"
    );

    const footwear = ranked.filter(
      (product) => getCategory(product) === "footwear"
    );

    const results = [];

    for (const top of tops) {
      for (const bottom of bottoms) {
        for (const shoe of footwear) {
          const items = [top, bottom, shoe];

          const total = items.reduce(
            (sum, item) => sum + Number(item.price),
            0
          );

          if (total > maxBudget) continue;

          // Avoid duplicate products
          if (new Set(items.map((item) => item.id)).size !== 3) {
            continue;
          }

          // Colour preference ranking
          const colorMatches = items.filter((item) =>
            (item.colors || []).some(
              (c) => c.toLowerCase() === color.toLowerCase()
            )
          ).length;

          results.push({
            id: `${top.id}-${bottom.id}-${shoe.id}`,
            name: `${style} Look ${results.length + 1}`,
            description: `${style} outfit for ${occasion}.`,
            items,
            total,
            colorMatches,
          });
        }
      }
    }

    results.sort(
      (a, b) =>
        b.colorMatches - a.colorMatches ||
        a.total - b.total
    );

    setOutfits(results.slice(0, 3));
    setGenerated(true);

    // Replay entrance animations on every generation
    setGenerationKey((previous) => previous + 1);
  };

  const addCompleteOutfit = (outfit) => {
    outfit.items.forEach((product) => {
      addToCart(product);
    });
  };

  return (
    <main className="style-recommendations">

      {/* Animated Hero Section */}
      <section
        className="recommendation-hero"
        aria-labelledby="recommendation-title"
      >
        <span className="recommendation-label">
          <i className="bi bi-stars me-2" />
          SMART FASHION ASSISTANT
        </span>

        <h1 id="recommendation-title">
          Your Personal Style Stylist
        </h1>

        <p>
          Discover coordinated outfits based on your
          personality, occasion and budget.
        </p>

        <span className="recommendation-hero-decoration" aria-hidden="true">
          ✦
        </span>
      </section>

      {/* Style Preference Form */}
      <section className="recommendation-form-section">

        <div className="recommendation-heading">
          <span>YOUR STYLE PROFILE</span>
          <h2>Let's create your perfect look</h2>
          <p>Select your preferences below.</p>
        </div>

        <form
          className="recommendation-form"
          onSubmit={generateOutfits}
        >

          <div className="recommendation-field">
            <label htmlFor="style">Your Style</label>
            <select
              id="style"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
            >
              <option>Casual</option>
              <option>Formal</option>
              <option>Streetwear</option>
              <option>Minimalist</option>
              <option>Smart Casual</option>
              <option>Traditional</option>
            </select>
          </div>

          <div className="recommendation-field">
            <label htmlFor="occasion">Occasion</label>
            <select
              id="occasion"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            >
              <option>College</option>
              <option>Office</option>
              <option>Party</option>
              <option>Wedding</option>
              <option>Travel</option>
              <option>Daily Wear</option>
            </select>
          </div>

          <div className="recommendation-field">
            <label htmlFor="budget">Total Outfit Budget</label>
            <select
              id="budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            >
              <option value="3000">Under ₹3,000</option>
              <option value="4000">Under ₹4,000</option>
              <option value="5000">Under ₹5,000</option>
              <option value="7000">Under ₹7,000</option>
              <option value="10000">Under ₹10,000</option>
            </select>
          </div>

          <div className="recommendation-field">
            <label htmlFor="color">Favourite Colour</label>
            <select
              id="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            >
              <option>Any</option>
              <option>Black</option>
              <option>White</option>
              <option>Blue</option>
              <option>Red</option>
              <option>Green</option>
              <option>Beige</option>
              <option>Brown</option>
              <option>Pink</option>
            </select>
          </div>

          <button
            type="submit"
            className="recommendation-submit"
          >
            <i className="bi bi-stars me-2" />
            Generate My Outfits
            <i className="bi bi-arrow-right ms-2" />
          </button>

        </form>
      </section>

      {/* Animated Outfit Recommendations */}
      {generated && (
        <section
          className="recommendation-results"
          key={generationKey}
          aria-live="polite"
          aria-label="Generated outfit recommendations"
        >

          <div className="recommendation-results-heading">
            <span>
              <i className="bi bi-stars me-2" />
              PERSONALIZED FOR YOU
            </span>

            <h2>Your Outfit Recommendations</h2>

            <p>
              {style} · {occasion} · Budget ₹
              {Number(budget).toLocaleString("en-IN")}
            </p>
          </div>

          {outfits.length === 0 ? (
            <div className="recommendation-empty">
              <i className="bi bi-search" />

              <h3>No complete outfits found</h3>

              <p>
                Your budget is below the price of the
                cheapest available complete outfit.
                Try increasing your budget.
              </p>
            </div>
          ) : (

            <div
              className="recommendation-outfit-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "24px",
                width: "100%",
                alignItems: "start",
              }}
            >

              {outfits.map((outfit, index) => (
                <article
                  className="ai-outfit-card"
                  key={outfit.id}
                  aria-label={`Outfit recommendation ${index + 1}`}
                >

                  <div className="ai-outfit-heading">

                    <div>
                      <span>LOOK {index + 1}</span>
                      <h3>{outfit.name}</h3>
                      <p>{outfit.description}</p>
                    </div>

                    <div className="ai-outfit-total">
                      <small>Total outfit price</small>

                      <strong>
                        ₹{outfit.total.toLocaleString("en-IN")}
                      </strong>
                    </div>

                  </div>

                  {/* Products inside each look */}
                  <div className="ai-outfit-items">

                    {outfit.items.map((product) => (
                      <div
                        className="ai-outfit-product"
                        key={product.id}
                      >

                        <div className="ai-outfit-product-label">
                          {getCategory(product)}
                        </div>

                        <ProductCard
                          product={product}
                          onAddToCart={addToCart}
                          onToggleWishlist={toggleWishlist}
                          isWishlisted={isWishlisted(product.id)}
                        />

                      </div>
                    ))}

                  </div>

                  <button
                    type="button"
                    className="ai-add-outfit"
                    onClick={() => addCompleteOutfit(outfit)}
                    aria-label={`Add complete look ${index + 1} to bag`}
                  >
                    <i className="bi bi-bag-plus me-2" />
                    Add Complete Outfit to Bag
                    <i className="bi bi-arrow-right ms-2" />
                  </button>

                </article>
              ))}

            </div>
          )}

        </section>
      )}

    </main>
  );
};

export default StyleRecommendations;
