"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle({ compact = false }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ll_theme") || "dark";
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ll_theme", next);
    } catch {
      // ignore storage errors
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      aria-label="Toggle color theme"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
      style={{
        backgroundColor: "var(--ll-surface-alt)",
        borderColor: "var(--ll-border)",
        color: "var(--ll-text)",
      }}
    >
      <span>{theme === "dark" ? "☀️" : "🌙"}</span>
      {!compact && (
        <span className="hidden sm:inline">
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      )}
    </button>
  );
}
