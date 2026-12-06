import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import ResponseView from "./ResponseView";
import { inspectRequest, requestError } from "../lib/http";

export default function MethodInspector({ method, defaultPath }) {
  const [path, setPath] = useState(defaultPath);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("headers");
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);

  async function sendRequest(event) {
    event.preventDefault();
    const target = path.trim();
    if (!target.startsWith("/") || target.startsWith("//")) {
      setError("Enter a path on this server, such as /files.");
      return;
    }
    controller.current = new AbortController();
    setLoading(true);
    setResult(null);
    setError("");
    try {
      setResult(await inspectRequest(method, target, AbortSignal.any([controller.current.signal, AbortSignal.timeout(10000)])));
    } catch (error) {
      if (error.name !== "AbortError") setError(requestError(error));
    } finally { setLoading(false); }
  }

  return (
    <div className="inspector-content">
      <p className="field-help">{method === "HEAD" ? "Read the headers without the body." : "Check the allowed request methods."}</p>
      <form className="inspect-form" onSubmit={sendRequest}>
        <label htmlFor="inspect-path">Resource path</label>
        <input id="inspect-path" value={path} disabled={loading} onChange={(event) => setPath(event.target.value)} placeholder="/files" required spellCheck={false} />
        <button className="button button-primary" type="submit" disabled={loading}>{loading ? "Sending…" : `Send ${method}`}<ArrowRight size={16} aria-hidden="true" /></button>
      </form>
      <ResponseView result={result} view={view} onViewChange={setView} loading={loading} error={error} />
    </div>
  );
}
