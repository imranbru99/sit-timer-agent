"use client";

import { useEffect, useState } from "react";

const KEY = "sittimer-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  return (
    <button type="button" className="btn btn-ghost theme-toggle" onClick={toggle} aria-pressed={theme === "dark"}>
      {theme === "dark" ? "Light desk" : "Dark desk"}
    </button>
  );
}
