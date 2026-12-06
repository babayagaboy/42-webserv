import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, FileCode2, Save } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { loadFiles, loadTextFile, sendFileRequest } from "../lib/files";

const methods = {
  POST: { label: "Create", action: "Create file", endpoint: "/create_file.py" },
  PATCH: { label: "Update", action: "Save changes", endpoint: "/patch_file.py" },
  PUT: { label: "Replace", action: "Create or replace file", endpoint: "/put_file.py" },
};

export default function FileEditor() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedMethod = searchParams.get("method");
  const method = Object.hasOwn(methods, requestedMethod) ? requestedMethod : "POST";
  const selectedFile = searchParams.get("file") || "";
  const [filename, setFilename] = useState(selectedFile);
  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadingFile, setLoadingFile] = useState(Boolean(selectedFile));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [unreadableFile, setUnreadableFile] = useState("");
  const lineNumbers = useRef(null);
  const disabled = busy || loadingFile;

  useEffect(() => {
    const controller = new AbortController();
    loadFiles(controller.signal).then(setFiles).catch(() => { /* File suggestions are optional. */ });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedFile) return;
    const controller = new AbortController();
    loadTextFile(selectedFile, controller.signal)
      .then((text) => { setContent(text); setDirty(false); })
      .catch((error) => { if (!controller.signal.aborted) { setError(error.message); setUnreadableFile(selectedFile); } })
      .finally(() => { if (!controller.signal.aborted) setLoadingFile(false); });
    return () => controller.abort();
  }, [selectedFile]);

  async function loadContent() {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      setContent(await loadTextFile(filename.trim()));
      setUnreadableFile("");
      setDirty(false);
      setMessage("Content loaded");
    } catch (error) { setError(error.message); setUnreadableFile(filename.trim()); }
    finally { setBusy(false); }
  }

  async function submitFile(event) {
    event.preventDefault();
    const name = filename.trim();
    if (!name) return;
    if (name.includes("/") || name.includes("\\") || name === "." || name === "..") {
      setError("Use a filename without folders, such as notes.txt.");
      return;
    }
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await sendFileRequest(method, name, content);
      setMessage(method === "POST" ? `Created ${name}` : `Saved ${name}`);
      setDirty(false);
      setFiles((current) => current.includes(name) ? current : [...current, name]);
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  function changeMethod(value) {
    const next = { method: value };
    if (selectedFile) next.file = selectedFile;
    setSearchParams(next, { replace: true });
    setMessage("");
    setError("");
  }

  return (
    <div className="workspace-page editor-page">
      <div className="page-heading"><div><h1>File editor</h1></div><Link className="text-link" to="/files"><ArrowLeft size={16} aria-hidden="true" />Back to files</Link></div>
      <form className="editor-workspace" onSubmit={submitFile}>
        <aside className="editor-settings">
          <fieldset disabled={disabled} className="method-fieldset"><legend>Request method</legend>
            {Object.entries(methods).map(([value, details]) => <label className={`method-option ${method === value ? "is-selected" : ""}`} key={value}><input type="radio" name="editor-method" value={value} checked={method === value} onChange={() => changeMethod(value)} /><span>{details.label}</span><code>{value}</code></label>)}
          </fieldset>
          <div className="request-summary"><span>Endpoint</span><code>{methods[method].endpoint}</code><span>Content type</span><code>application/json</code></div>
          <Link className="text-link editor-help-link" to="/files">Browse existing files <ArrowRight size={15} aria-hidden="true" /></Link>
        </aside>
        <div className="editor-main">
          <fieldset disabled={disabled} className="editor-fields">
            <div className="filename-field"><label htmlFor="editor-filename">Filename</label><div className="filename-controls"><div className="filename-input"><FileCode2 size={18} aria-hidden="true" /><input id="editor-filename" list={method === "POST" ? undefined : "existing-files"} value={filename} onChange={(event) => { setFilename(event.target.value); setMessage(""); }} placeholder="notes.txt" required autoComplete="off" spellCheck={false} /></div>{method !== "POST" && <button className="button button-secondary" type="button" onClick={loadContent} disabled={!filename.trim() || disabled}>Load content</button>}</div><datalist id="existing-files">{files.map((file) => <option key={file} value={file} />)}</datalist></div>
            <div className="content-field">
              <div className="editor-toolbar"><label htmlFor="editor-content">Content</label><span>{loadingFile ? "Loading…" : dirty ? "Unsaved changes" : "Plain text"}</span></div>
              <div className="code-editor"><div className="line-numbers" ref={lineNumbers} aria-hidden="true">{content.split("\n").map((_, index) => <span key={index}>{index + 1}</span>)}</div><textarea id="editor-content" value={content} onChange={(event) => { setContent(event.target.value); setDirty(true); setMessage(""); }} onScroll={(event) => { if (lineNumbers.current) lineNumbers.current.scrollTop = event.target.scrollTop; }} placeholder="Write your file content here…" spellCheck={false} /></div>
              <div className="editor-statusbar"><span>UTF-8</span><span>{new TextEncoder().encode(content).length.toLocaleString()} bytes</span></div>
            </div>
            <div className="editor-submit"><span className="save-note">{method === "PUT" ? "Existing content will be replaced" : "Saved directly to the server"}</span><button className="button button-primary" type="submit" disabled={disabled || !filename.trim() || unreadableFile === filename.trim()}><Save size={16} aria-hidden="true" />{disabled ? "Working…" : methods[method].action}</button></div>
          </fieldset>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          {message && <p className="notice notice-success" role="status"><Check size={16} aria-hidden="true" />{message}</p>}
        </div>
      </form>
    </div>
  );
}
