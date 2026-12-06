import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeSelector() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("webserv-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("webserv-theme", theme); } catch { /* Storage is optional. */ }
  }, [theme]);
  return (
    <button className="icon-button theme-toggle" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}>
      {theme === "light" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
    </button>
  );
}
