
import React, { useState } from "react";
import "../styles/filterSidebar.css";

const FilterSidebar = ({
  onFilterChange,
  onClearFilters
}) => {
  let [category, SetCategory] = useState("");
  let [maxPrice, SetMaxPrice] = useState(10000);
  let [selectedSizes, SetSelectedSizes] = useState([]);
  let [selectedColors, SetSelectedColors] = useState([]);

  const sizes = ["S", "M", "L", "XL", "XXL"];

  const colors = [
    { name: "Black", value: "#222222" },
    { name: "White", value: "#ffffff" },
    { name: "Beige", value: "#d6c3a5" },
    { name: "Blue", value: "#456b9a" },
    { name: "Olive", value: "#747b45" }
  ];

  const updateFilters = (
    newCategory,
    newMaxPrice,
    newSizes,
    newColors
  ) => {
    if (onFilterChange) {
      onFilterChange({
        category: newCategory,
        maxPrice: Number(newMaxPrice),
        sizes: newSizes,
        colors: newColors
      });
    }
  };

  const changeCategory = (value) => {
    SetCategory(value);

    updateFilters(
      value,
      maxPrice,
      selectedSizes,
      selectedColors
    );
  };

  const changePrice = (value) => {
    SetMaxPrice(value);

    updateFilters(
      category,
      value,
      selectedSizes,
      selectedColors
    );
  };

  const changeSize = (value) => {
    let updatedSizes = selectedSizes.includes(value)
      ? selectedSizes.filter((x) => x !== value)
      : [...selectedSizes, value];

    SetSelectedSizes(updatedSizes);

    updateFilters(
      category,
      maxPrice,
      updatedSizes,
      selectedColors
    );
  };

  const changeColor = (value) => {
    let updatedColors = selectedColors.includes(value)
      ? selectedColors.filter((x) => x !== value)
      : [...selectedColors, value];

    SetSelectedColors(updatedColors);

    updateFilters(
      category,
      maxPrice,
      selectedSizes,
      updatedColors
    );
  };

  const clearFilters = () => {
    SetCategory("");
    SetMaxPrice(10000);
    SetSelectedSizes([]);
    SetSelectedColors([]);

    updateFilters("", 10000, [], []);

    if (onClearFilters) {
      onClearFilters();
    }
  };

  return (
    <aside className="ss-filter-sidebar">

      <div className="ss-filter-header">
        <h5>Filters</h5>

        <button
          type="button"
          onClick={clearFilters}
          className="ss-clear-filters"
        >
          Clear All
        </button>
      </div>

      <div className="ss-filter-section">
        <h6>Category</h6>

        {["Men", "Women", "Unisex", "Accessories"].map((item) => (
          <label className="ss-filter-option" key={item}>
            <input
              type="radio"
              name="category"
              value={item}
              checked={category === item}
              onChange={() => changeCategory(item)}
            />

            <span>{item}</span>
          </label>
        ))}
      </div>

      <div className="ss-filter-section">
        <h6>Maximum Price</h6>

        <input
          type="range"
          className="form-range ss-price-range"
          min="0"
          max="10000"
          step="100"
          value={maxPrice}
          onChange={(e) => changePrice(e.target.value)}
        />

        <div className="ss-price-labels">
          <span>₹0</span>
          <strong>₹{Number(maxPrice).toLocaleString("en-IN")}</strong>
        </div>
      </div>

      <div className="ss-filter-section">
        <h6>Size</h6>

        <div className="ss-size-options">
          {sizes.map((size) => (
            <button
              type="button"
              key={size}
              className={
                selectedSizes.includes(size)
                  ? "ss-size-button ss-size-active"
                  : "ss-size-button"
              }
              onClick={() => changeSize(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="ss-filter-section">
        <h6>Color</h6>

        <div className="ss-color-options">
          {colors.map((color) => (
            <button
              type="button"
              key={color.name}
              title={color.name}
              aria-label={color.name}
              className={
                selectedColors.includes(color.name)
                  ? "ss-color-button ss-color-active"
                  : "ss-color-button"
              }
              style={{ backgroundColor: color.value }}
              onClick={() => changeColor(color.name)}
            />
          ))}
        </div>

        {selectedColors.length > 0 && (
          <p className="ss-selected-colors">
            {selectedColors.join(", ")}
          </p>
        )}
      </div>

    </aside>
  );
};

export default FilterSidebar;
