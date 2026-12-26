import React, { createContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export const ThemeContext = createContext();

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("orbit-theme") || "dark"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("orbit-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const change = () => setTheme(theme === "dark" ? "light" : "dark");
    if (document.startViewTransition) document.startViewTransition(() => flushSync(change));
    else change();
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
