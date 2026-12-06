import { ArrowUpRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import ThemeSelector from "./ThemeSelector";

export default function Navbar() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById("main").focus(); }}>Skip to content</a>
      <div className="header-inner">
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/files">Files</NavLink>
          <NavLink to="/editor">File editor</NavLink>
        </nav>
        <div className="header-actions">
          <a className="source-link" href="https://github.com/babayagaboy/42-webserv" target="_blank" rel="noreferrer">Source <ArrowUpRight size={16} aria-hidden="true" /></a>
          <ThemeSelector />
        </div>
      </div>
    </header>
  );
}
