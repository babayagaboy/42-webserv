export async function inspectRequest(method, path, signal) {
  const started = performance.now();
  const response = await fetch(path, { method, signal, cache: "no-store" });
  const text = method === "HEAD" ? "" : await response.text();
  let body = text;
  try { body = JSON.stringify(JSON.parse(text), null, 2); } catch { /* Plain responses stay plain. */ }
  return {
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    duration: Math.round(performance.now() - started),
    headers: Array.from(response.headers, ([name, value]) => `${name}: ${value}`).join("\n"),
    body,
  };
}

export function requestError(error) {
  return error.name === "TimeoutError"
    ? "The server took too long to respond. Try again."
    : "Could not reach the server. Check that it is running and try again.";
}
