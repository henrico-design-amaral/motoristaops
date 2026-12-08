import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "source/landing/dist");
const v2 = path.join(root, "v2");
const port = Number(process.env.PORT || 4173);
const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function safePath(base, relative) {
  const resolved = path.resolve(base, relative);
  if (!resolved.startsWith(path.resolve(base) + path.sep)) return null;
  return resolved;
}

function sendFile(response, file, status = 200) {
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  response.writeHead(status, {
    "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  fs.createReadStream(file).pipe(response);
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", "http://127.0.0.1");
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { response.writeHead(400); response.end("Bad request"); return; }

  if (pathname === "/") {
    response.setHeader("Vary", "User-Agent");
    const ua = String(request.headers["user-agent"] || "");
    const phone = /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|BB10|webOS|Opera Mini|IEMobile|Mobile.*Safari|Googlebot-Smartphone/i.test(ua);
    sendFile(response, path.join(dist, phone ? "mobile/index.html" : "../..", phone ? "" : "v2/index.html"));
    return;
  }
  if (pathname === "/seo-browser-404-root/") {
    sendFile(response, path.join(dist, "404.html"), 404);
    return;
  }
  if (pathname === "/v2/seo-browser-404-v2/") {
    sendFile(response, path.join(v2, "404.html"), 404);
    return;
  }
  if (pathname === "/v2/" || pathname === "/v2") {
    sendFile(response, path.join(v2, "index.html"));
    return;
  }
  if (pathname.startsWith("/v2/")) {
    sendFile(response, safePath(v2, pathname.slice(4)));
    return;
  }
  if (pathname.startsWith("/mobile/")) {
    sendFile(response, safePath(path.join(dist, "mobile"), pathname.slice(8)));
    return;
  }
  if (pathname.startsWith("/assets/")) {
    sendFile(response, safePath(path.join(dist, "assets"), pathname.slice(8)));
    return;
  }

  const relative = pathname.replace(/^\/+/, "");
  let file = safePath(dist, relative);
  if (file && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  sendFile(response, file);
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write("MotoristaOPS preview server listening on " + port + "\n");
});
