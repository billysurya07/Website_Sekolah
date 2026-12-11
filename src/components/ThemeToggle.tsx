"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

type Theme = "light" | "dark";
const themeStorageKey = "sdnp-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);

    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch (error) {
      console.error("Gagal menyimpan preferensi tema.", error);
    }
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={`Aktifkan mode ${theme === "dark" ? "terang" : "gelap"}`}
      aria-pressed={theme === "dark"}
      title={`Aktifkan mode ${theme === "dark" ? "terang" : "gelap"}`}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
      <span className="theme-toggle-label">
        {theme === "dark" ? "Terang" : "Gelap"}
      </span>
    </button>
  );
}
