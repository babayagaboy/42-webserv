const endpoints = {
  POST: "/create_file.py",
  PATCH: "/patch_file.py",
  PUT: "/put_file.py",
  DELETE: "/delete_file.py",
};

export async function loadFiles(signal) {
  const response = await fetch("/files", { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000), cache: "no-store" });
  if (!response.ok) throw new Error(`Could not load files (${response.status}).`);
  const files = await response.json();
  return files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export async function loadTextFile(filename, signal) {
  const response = await fetch(`/files/${encodeURIComponent(filename)}`, {
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Could not load file (${response.status}). Check the filename and try again.`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  try {
    if (bytes.includes(0) || /^(image|audio|video)\//.test(response.headers.get("content-type") || "")) throw new Error("binary");
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch { throw new Error("This editor only opens UTF-8 text files. Download this file from Files instead."); }
}

export async function sendFileRequest(method, filename, content) {
  const response = await fetch(endpoints[method], {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename, content }),
  });
  const message = await response.text();
  if (!response.ok) throw new Error(message || `${method} failed (${response.status}).`);
  return message;
}
