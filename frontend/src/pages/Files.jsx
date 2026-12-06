import { useEffect, useState } from "react";
import { ArrowDownToLine, FileText, FolderOpen, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import MethodInspector from "../components/MethodInspector";
import { loadFiles, sendFileRequest } from "../lib/files";

export default function Files() {
  const [searchParams, setSearchParams] = useSearchParams();
  const method = searchParams.get("method") === "OPTIONS" ? "OPTIONS" : "HEAD";
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    loadFiles(controller.signal).then(setFiles).catch((error) => {
      if (!controller.signal.aborted) setError(error.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function refreshFiles() {
    setLoading(true);
    setError("");
    setMessage("");
    setConfirmDelete("");
    try { setFiles(await loadFiles()); }
    catch (error) { setError(error.message); }
    finally { setLoading(false); }
  }

  async function deleteFile(filename) {
    setDeleting(filename);
    setError("");
    setMessage("");
    try {
      await sendFileRequest("DELETE", filename);
      setFiles((current) => current.filter((file) => file !== filename));
      setConfirmDelete("");
      setMessage(`Deleted ${filename}`);
    } catch (error) { setError(error.message); }
    finally { setDeleting(""); }
  }

  const visibleFiles = files.filter((file) => file.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="workspace-page">
      <div className="page-heading">
        <div><h1>Files</h1><p>Browse what’s on the server.</p></div>
        <Link className="button button-primary" to="/editor"><Plus size={17} aria-hidden="true" />New file</Link>
      </div>
      <div className="files-workspace">
        <section className="file-browser" aria-label="Server files">
          <div className="browser-toolbar">
            <div className="directory-label"><FolderOpen size={19} aria-hidden="true" /><code>/files</code><span className="file-count">{loading ? "…" : files.length}</span></div>
            <button type="button" className="icon-button" onClick={refreshFiles} disabled={loading || Boolean(deleting)} aria-label="Refresh files"><RefreshCw size={17} className={loading ? "is-spinning" : ""} aria-hidden="true" /></button>
          </div>
          <div className="file-search"><Search size={17} aria-hidden="true" /><label className="sr-only" htmlFor="file-search">Search files</label><input id="file-search" placeholder="Search files" value={query} onChange={(event) => setQuery(event.target.value)} type="search" /></div>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          {message && <p className="notice notice-success" role="status">{message}</p>}
          <div className="file-list-heading" aria-hidden="true"><span>Name</span><span>Actions</span></div>
          <ul className="file-list" aria-label="Files" aria-busy={loading}>
            {visibleFiles.map((filename) => (
              <li key={filename} className={confirmDelete === filename ? "file-row is-confirming" : "file-row"}>
                <div className="file-name"><FileText size={20} strokeWidth={1.5} aria-hidden="true" /><a href={`/files/${encodeURIComponent(filename)}`} target="_blank" rel="noreferrer">{filename}</a></div>
                <div className="file-actions">
                  {confirmDelete === filename ? (
                    <div className="delete-confirmation"><span>Delete this file?</span><button className="button button-danger button-small" disabled={Boolean(deleting)} onClick={() => deleteFile(filename)}>{deleting === filename ? "Deleting…" : "Delete file"}</button><button className="button button-quiet button-small" disabled={Boolean(deleting)} onClick={() => setConfirmDelete("")}>Cancel</button></div>
                  ) : <>
                    {/\.(png|jpe?g|gif|webp|ico|pdf|zip|mp[34]|mov|woff2?|ttf)$/i.test(filename)
                      ? <a className="button button-quiet button-small" href={`/files/${encodeURIComponent(filename)}`} target="_blank" rel="noreferrer" aria-label={`Open ${filename}`}>Open</a>
                      : <Link className="button button-quiet button-small" to={`/editor?method=PATCH&file=${encodeURIComponent(filename)}`} aria-label={`Edit ${filename}`}>Edit</Link>}
                    <a className="icon-button" href={`/files/${encodeURIComponent(filename)}`} download aria-label={`Download ${filename}`}><ArrowDownToLine size={16} aria-hidden="true" /></a>
                    <button className="icon-button delete-button" disabled={loading || Boolean(deleting)} onClick={() => setConfirmDelete(filename)} aria-label={`Delete ${filename}`}><Trash2 size={16} aria-hidden="true" /></button>
                  </>}
                </div>
              </li>
            ))}
          </ul>
          {loading && files.length === 0 && <div className="list-empty" role="status"><RefreshCw size={24} className="is-spinning" aria-hidden="true" /><p>Loading files…</p></div>}
          {!loading && !error && files.length === 0 && <div className="list-empty"><FolderOpen size={32} strokeWidth={1.3} aria-hidden="true" /><h2>No files yet</h2><p>Create a text file to get started.</p><Link className="text-link" to="/editor">Create a file <Plus size={16} aria-hidden="true" /></Link></div>}
          {!loading && files.length > 0 && visibleFiles.length === 0 && <div className="list-empty"><Search size={28} aria-hidden="true" /><h2>No matching files</h2><button className="text-link" onClick={() => setQuery("")}>Clear search</button></div>}
          <div className="browser-footer"><span>{visibleFiles.length} {visibleFiles.length === 1 ? "file" : "files"}{query ? ` of ${files.length}` : ""}</span><span><span className="method-label">GET</span> /files</span></div>
        </section>
        <aside className="inspector" aria-labelledby="inspect-title">
          <div className="inspector-heading"><h2 id="inspect-title">Inspect a resource</h2><span className="protocol-label">HTTP</span></div>
          <div className="segmented-control" role="group" aria-label="Request method">
            {["HEAD", "OPTIONS"].map((value) => <button key={value} type="button" aria-pressed={method === value} onClick={() => setSearchParams({ method: value }, { replace: true })}>{value}</button>)}
          </div>
          <MethodInspector key={method} method={method} defaultPath={method === "HEAD" ? "/react/" : "/files"} />
        </aside>
      </div>
    </div>
  );
}
