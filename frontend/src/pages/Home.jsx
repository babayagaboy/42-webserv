import { useRef, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Globe2, Send, Server } from "lucide-react";
import { Link } from "react-router-dom";
import ResponseView from "../components/ResponseView";
import { inspectRequest, requestError } from "../lib/http";

const requests = { GET: "/files", HEAD: "/react/", OPTIONS: "/files" };

export default function Home() {
  const [method, setMethod] = useState("GET");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("body");
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);

  async function sendRequest(event) {
    event.preventDefault();
    controller.current = new AbortController();
    setLoading(true);
    setError("");
    setResult(null);
    setView(method === "GET" ? "body" : "headers");
    try {
      setResult(await inspectRequest(method, requests[method], AbortSignal.any([controller.current.signal, AbortSignal.timeout(10000)])));
    } catch (error) {
      if (error.name !== "AbortError") setError(requestError(error));
    } finally { setLoading(false); }
  }

  return (
    <div className="home-page">
      <section className={`request-instrument ${loading ? "is-sending" : ""}`} aria-labelledby="home-title">
          <div className="instrument-heading">
            <h1 id="home-title">Make a request</h1>
            <div className="instrument-links"><span className="protocol-label">HTTP/1.1</span><a className="text-link" href="https://github.com/babayagaboy/42-webserv" target="_blank" rel="noreferrer">Code <ArrowUpRight size={16} aria-hidden="true" /></a></div>
          </div>
          <div className="request-path" aria-hidden="true">
            <div className="path-node"><Globe2 size={24} strokeWidth={1.5} /><span>Browser</span></div>
            <div className="path-connection"><span /><ArrowRight size={14} /></div>
            <div className="path-node server-node"><Server size={25} strokeWidth={1.5} /><span>Webserv</span></div>
            <div className="path-connection"><span /><ArrowRight size={14} /></div>
            <div className="path-node"><span className="response-symbol">{result?.ok ? <Check size={24} /> : "{ }"}</span><span>Response</span></div>
          </div>
          <form className="request-bar" onSubmit={sendRequest}>
            <label className="sr-only" htmlFor="demo-method">Request method</label>
            <select id="demo-method" value={method} disabled={loading} onChange={(event) => { setMethod(event.target.value); setResult(null); setError(""); }}>
              {Object.keys(requests).map((value) => <option key={value}>{value}</option>)}
            </select>
            <code>{requests[method]}</code>
            <button type="submit" disabled={loading} className="send-button">{loading ? "Sending…" : "Send"}<Send size={15} aria-hidden="true" /></button>
          </form>
          <ResponseView result={result} view={view} onViewChange={setView} loading={loading} error={error} />
      </section>
      <nav className="explore-links" aria-label="File actions">
        <Link to="/files"><span>Explore files</span><ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" /></Link>
        <Link to="/editor"><span>Create or edit a file</span><ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" /></Link>
      </nav>
    </div>
  );
}
