
import React, { useState } from "react";
import "../styles/searchBar.css";

const SearchBar = ({
  onSearch,
  placeholder = "Search products, styles, colors..."
}) => {
  let [searchText, SetSearchText] = useState("");

  const searchData = (e) => {
    e.preventDefault();

    if (onSearch) {
      onSearch(searchText.trim());
    }
  };

  const clearSearch = () => {
    SetSearchText("");

    if (onSearch) {
      onSearch("");
    }
  };

  return (
    <form className="ss-search-form" onSubmit={searchData}>

      <i className="bi bi-search ss-search-icon"></i>

      <input
        type="search"
        className="ss-search-input"
        placeholder={placeholder}
        value={searchText}
        onChange={(e) => SetSearchText(e.target.value)}
        aria-label="Search products"
      />

      {searchText && (
        <button
          type="button"
          className="ss-search-clear"
          onClick={clearSearch}
          aria-label="Clear search"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      )}

      <button type="submit" className="ss-search-submit">
        Search
      </button>

    </form>
  );
};

export default SearchBar;
