
import React, { useEffect, useState } from "react";
import "../styles/themeToggle.css";

const ThemeToggle = () => {
  let [darkMode, SetDarkMode] = useState(() => {
    return localStorage.getItem("stylesphere-theme") === "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );

    localStorage.setItem(
      "stylesphere-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  const changeTheme = () => {
    SetDarkMode(!darkMode);
  };

  return (
    <button
      type="button"
      className="ss-theme-toggle"
      onClick={changeTheme}
      aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
      title={darkMode ? "Light mode" : "Dark mode"}
    >
      <i className={darkMode ? "bi bi-sun-fill" : "bi bi-moon-stars-fill"}></i>

      <span>
        {darkMode ? "Light Mode" : "Dark Mode"}
      </span>
    </button>
  );
};

export default ThemeToggle;
