import React, { createContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export const ThemeContext = createContext();

const KEY = "orbit-theme";
const LIGHT = "(prefers-color-scheme: light)";
const system = () => (window.matchMedia(LIGHT).matches ? "light" : "dark");

/** `choice` is "dark", "light" or "system"; `theme` is what that means now. */
export default function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(() => localStorage.getItem(KEY) || "dark");
  const [device, setDevice] = useState(system);
  const theme = choice === "system" ? device : choice;

  useEffect(() => {
    const query = window.matchMedia(LIGHT);
    const update = () => setDevice(system());
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  useEffect(() => localStorage.setItem(KEY, choice), [choice]);

  const chooseTheme = (next) => {
    if (next === choice) return;
    const change = () => setChoice(next);
    if (document.startViewTransition) document.startViewTransition(() => flushSync(change));
    else change();
  };

  return <ThemeContext.Provider value={{ theme, choice, chooseTheme }}>{children}</ThemeContext.Provider>;
}
