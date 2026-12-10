import { createContext, useContext, useState, useEffect, useCallback } from "react";

const ThemeContext = createContext(null);
const OFF_SVG_STORAGE_KEY = "portfolio-off-svg";

export function isSvgAsset(src) {
  return typeof src === "string" && /\.svg(\?.*)?$/i.test(src.trim());
}

export function ThemeProvider({ children }) {
  // Single active theme — Doom. Ironman theme preserved in CSS and components for future activation.
  const theme = "doom";
  const toggleTheme = () => {};
  const transitioning = false;

  const [offSvg, setOffSvg] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(OFF_SVG_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.offSvg = offSvg ? "true" : "false";
    }
    try {
      localStorage.setItem(OFF_SVG_STORAGE_KEY, String(offSvg));
    } catch {
      // Ignore storage errors
    }
  }, [offSvg]);

  const toggleOffSvg = useCallback(() => {
    setOffSvg((prev) => !prev);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, transitioning, offSvg, toggleOffSvg }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
