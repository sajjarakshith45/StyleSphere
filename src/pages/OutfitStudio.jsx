
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../data/products";
import { useShop } from "../context/ShopContext";
import "../styles/outfitStudio.css";

const categories = [
  { id: "top", label: "Tops", icon: "bi bi-person-standing" },
  { id: "bottom", label: "Bottoms", icon: "bi bi-person" },
  { id: "footwear", label: "Footwear", icon: "bi bi-bag" },
];

const getProductName = (product) =>
  product.name || product.title || product.productName || "Product";

const getProductImage = (product) =>
  product.image ||
  product.images?.[0] ||
  product.thumbnail ||
  "https://placehold.co/400x500?text=Product";

const getProductCategory = (product) =>
  `${product.category || ""} ${product.type || ""} ${
    product.name || product.title || ""
  } ${Array.isArray(product.tags) ? product.tags.join(" ") : ""}`.toLowerCase();

const matchesCategory = (product, category) => {
  const text = getProductCategory(product);

  if (category === "top") {
    return /shirt|t-shirt|tshirt|top|polo|hoodie|sweatshirt|blouse|kurta/.test(text);
  }

  if (category === "bottom") {
    return /jean|pant|trouser|short|skirt|legging|cargo|bottom/.test(text);
  }

  if (category === "footwear") {
    return /shoe|sneaker|footwear|boot|sandal|slipper|loafer|heel/.test(text);
  }

  return false;
};

const OutfitStudio = () => {
  const { addToCart } = useShop();

  const [selectedItems, setSelectedItems] = useState({
    top: null,
    bottom: null,
    footwear: null,
  });

  const [activeCategory, setActiveCategory] = useState("top");
  const [savedOutfits, setSavedOutfits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("stylesphere-outfits") || "[]");
    } catch {
      return [];
    }
  });

  const [outfitName, setOutfitName] = useState("");
  const [message, setMessage] = useState("");

  const availableProducts = useMemo(() => {
    return products.filter(
      (product) =>
        matchesCategory(product, activeCategory) &&
        product.inStock !== false
    );
  }, [activeCategory]);

  const totalPrice = Object.values(selectedItems)
    .filter(Boolean)
    .reduce((total, product) => total + Number(product.price || 0), 0);

  const selectedCount = Object.values(selectedItems).filter(Boolean).length;

  const selectProduct = (product) => {
    setSelectedItems((previous) => ({
      ...previous,
      [activeCategory]: product,
    }));

    setMessage("");
  };

  const removeProduct = (category) => {
    setSelectedItems((previous) => ({
      ...previous,
      [category]: null,
    }));
  };

  const saveOutfit = () => {
    if (selectedCount === 0) {
      setMessage("Select at least one product before saving.");
      return;
    }

    const newOutfit = {
      id: Date.now(),
      name: outfitName.trim() || `My Outfit ${savedOutfits.length + 1}`,
      items: selectedItems,
    };

    const updated = [newOutfit, ...savedOutfits];

    setSavedOutfits(updated);
    localStorage.setItem("stylesphere-outfits", JSON.stringify(updated));

    setOutfitName("");
    setMessage("Your outfit has been saved!");
  };

  const loadOutfit = (outfit) => {
    setSelectedItems(outfit.items);
    setMessage(`${outfit.name} loaded successfully.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteOutfit = (id) => {
    const updated = savedOutfits.filter((outfit) => outfit.id !== id);

    setSavedOutfits(updated);
    localStorage.setItem("stylesphere-outfits", JSON.stringify(updated));
  };

  const addCompleteOutfitToCart = () => {
    const items = Object.values(selectedItems).filter(Boolean);

    if (items.length === 0) {
      setMessage("Select products before adding to your bag.");
      return;
    }

    items.forEach((product) => addToCart(product));
    setMessage("Selected outfit items added to your bag!");
  };

  return (
    <main className="os-page">
      <section className="os-hero">
        <span className="os-eyebrow">YOUR PERSONAL FASHION SPACE</span>
        <h1>Create Your <em>Outfit</em></h1>
        <p>Mix, match and create looks that express your personality.</p>
      </section>

      <section className="os-builder">
        <div className="os-preview">
          <div className="os-section-heading">
            <div>
              <span className="os-eyebrow">YOUR CREATION</span>
              <h2>Outfit Preview</h2>
            </div>
            <span className="os-count">{selectedCount}/3 ITEMS</span>
          </div>

          <div className="os-preview-grid">
            {categories.map((category) => {
              const product = selectedItems[category.id];

              return (
                <div className="os-preview-slot" key={category.id}>
                  <div className="os-slot-heading">
                    <span>{category.label}</span>
                    {product && (
                      <button
                        type="button"
                        onClick={() => removeProduct(category.id)}
                        aria-label={`Remove ${category.label}`}
                      >
                        <i className="bi bi-x-lg" />
                      </button>
                    )}
                  </div>

                  {product ? (
                    <>
                      <img
                        src={getProductImage(product)}
                        alt={getProductName(product)}
                      />
                      <h3>{getProductName(product)}</h3>
                      <p>₹{Number(product.price || 0).toLocaleString("en-IN")}</p>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="os-empty-slot"
                      onClick={() => setActiveCategory(category.id)}
                    >
                      <i className="bi bi-plus-circle" />
                      <span>Add {category.label}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="os-total">
            <span>Outfit total</span>
            <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
          </div>

          <div className="os-save-area">
            <input
              type="text"
              value={outfitName}
              onChange={(event) => setOutfitName(event.target.value)}
              placeholder="Name your outfit (optional)"
              aria-label="Outfit name"
            />

            <button
              type="button"
              className="os-primary-button"
              onClick={saveOutfit}
            >
              <i className="bi bi-bookmark-heart" /> Save Outfit
            </button>
          </div>

          <button
            type="button"
            className="os-cart-button"
            onClick={addCompleteOutfitToCart}
          >
            <i className="bi bi-bag" /> Add Complete Outfit to Bag
          </button>

          {message && (
            <p className="os-message" role="status">{message}</p>
          )}
        </div>

        <div className="os-products">
          <div className="os-section-heading">
            <div>
              <span className="os-eyebrow">BUILD YOUR LOOK</span>
              <h2>Choose Your Pieces</h2>
            </div>
          </div>

          <div className="os-tabs">
            {categories.map((category) => (
              <button
                type="button"
                key={category.id}
                className={activeCategory === category.id ? "active" : ""}
                onClick={() => setActiveCategory(category.id)}
              >
                <i className={category.icon} />
                {category.label}
              </button>
            ))}
          </div>

          {availableProducts.length > 0 ? (
            <div className="os-product-grid">
              {availableProducts.map((product) => {
                const selected =
                  selectedItems[activeCategory]?.id === product.id;

                return (
                  <button
                    type="button"
                    key={product.id}
                    className={`os-product-card ${selected ? "selected" : ""}`}
                    onClick={() => selectProduct(product)}
                  >
                    <div className="os-product-image">
                      <img
                        src={getProductImage(product)}
                        alt={getProductName(product)}
                        loading="lazy"
                      />
                      {selected && (
                        <span className="os-selected-badge">
                          <i className="bi bi-check-lg" /> Selected
                        </span>
                      )}
                    </div>

                    <div className="os-product-info">
                      <h3>{getProductName(product)}</h3>
                      <p>₹{Number(product.price || 0).toLocaleString("en-IN")}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="os-empty-products">
              <i className="bi bi-bag-x" />
              <h3>No {activeCategory} found</h3>
              <p>
                Your product catalogue may use different category names.
                Add matching products to your collection to see them here.
              </p>
              <Link to="/shop">Browse all products</Link>
            </div>
          )}
        </div>
      </section>

      <section className="os-saved">
        <div className="os-section-heading">
          <div>
            <span className="os-eyebrow">YOUR PERSONAL COLLECTION</span>
            <h2>Saved Outfits</h2>
          </div>
          <span className="os-count">{savedOutfits.length} SAVED</span>
        </div>

        {savedOutfits.length === 0 ? (
          <div className="os-no-saved">
            <i className="bi bi-bookmark-heart" />
            <p>Your saved outfits will appear here.</p>
          </div>
        ) : (
          <div className="os-saved-grid">
            {savedOutfits.map((outfit) => (
              <article className="os-saved-card" key={outfit.id}>
                <h3>{outfit.name}</h3>

                <div className="os-saved-images">
                  {categories.map((category) => {
                    const product = outfit.items?.[category.id];

                    return product ? (
                      <img
                        key={category.id}
                        src={getProductImage(product)}
                        alt={getProductName(product)}
                      />
                    ) : null;
                  })}
                </div>

                <div className="os-saved-actions">
                  <button
                    type="button"
                    onClick={() => loadOutfit(outfit)}
                  >
                    Load Outfit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteOutfit(outfit.id)}
                    aria-label={`Delete ${outfit.name}`}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default OutfitStudio;
