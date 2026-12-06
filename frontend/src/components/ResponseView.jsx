export default function ResponseView({ result, view, onViewChange, loading, error }) {
  return (
    <div className="response-view" aria-busy={loading}>
      <div className="response-toolbar">
        <div className="response-tabs" role="group" aria-label="Response view">
          {["body", "headers"].map((tab) => <button key={tab} type="button" aria-pressed={view === tab} onClick={() => onViewChange(tab)}>{tab === "body" ? "Body" : "Headers"}</button>)}
        </div>
        <div className="response-meta" role="status">
          {loading ? <span>Sending…</span> : result ? <><span className={`status-code ${result.ok ? "is-ok" : "is-error"}`}>{result.status} {result.statusText}</span><span>{result.duration} ms</span></> : <span>Ready</span>}
        </div>
      </div>
      {error ? <div className="response-empty error-text" role="alert">{error}</div>
        : result ? <pre className="response-code">{view === "headers" ? result.headers || "No response headers" : result.body || "No response body"}</pre>
        : <div className="response-empty">Send a request to see the response</div>}
    </div>
  );
}
