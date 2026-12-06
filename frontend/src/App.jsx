import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Files from "./pages/Files";
import FileEditor from "./pages/FileEditor";

function PagePosition() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function EditorRoute() {
  const { search } = useLocation();
  return <FileEditor key={new URLSearchParams(search).get("file") || "new"} />;
}

export default function App() {
  return (
    <HashRouter>
      <PagePosition />
      <Navbar />
      <main id="main" className="site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/files" element={<Files />} />
          <Route path="/editor" element={<EditorRoute />} />
          <Route path="/get" element={<Navigate to="/files" replace />} />
          <Route path="/head" element={<Navigate to="/files?method=HEAD" replace />} />
          <Route path="/options" element={<Navigate to="/files?method=OPTIONS" replace />} />
          <Route path="/post" element={<Navigate to="/editor?method=POST" replace />} />
          <Route path="/patch" element={<Navigate to="/editor?method=PATCH" replace />} />
          <Route path="/put" element={<Navigate to="/editor?method=PUT" replace />} />
          <Route path="/delete" element={<Navigate to="/files" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span className="credits"><span>Hugo Gutterres</span><span aria-hidden="true">·</span><span>Mykyta Ivanov</span><span aria-hidden="true">·</span><span>Biraj Phuyal</span></span>
        <a href="https://github.com/babayagaboy/42-webserv" target="_blank" rel="noreferrer">View repository <ArrowUpRight size={14} aria-hidden="true" /></a>
      </footer>
    </HashRouter>
  );
}
