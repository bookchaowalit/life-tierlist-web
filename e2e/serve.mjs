// Serves the static export (out/) the way Vercel does: the headers from vercel.json, trailing-slash
// folders, and out/404.html with a 404 status. Browser tests use it because `next start` cannot serve an export.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "out");
const port = Number(process.env.E2E_PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const config = JSON.parse(await readFile(join(process.cwd(), "vercel.json"), "utf8"));
const headers = Object.fromEntries(
  (config.headers ?? [])
    .filter((rule) => rule.source === "/(.*)")
    .flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])),
);

async function find(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null; // a broken %-sequence is an address that does not exist
  }
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const target = join(root, clean);
  if (!target.startsWith(root)) return null;
  try {
    const info = await stat(target);
    if (info.isFile()) return target;
    if (info.isDirectory()) return join(target, "index.html");
  } catch {
    return null;
  }
  return null;
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  let file = await find(pathname);
  let status = 200;
  let body = null;
  if (file) body = await readFile(file).catch(() => null);
  if (body === null) {
    status = 404;
    file = join(root, "404.html");
    body = await readFile(file).catch(() => Buffer.from("Not found"));
  }
  response.writeHead(status, {
    ...headers,
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
  });
  response.end(body);
}).listen(port, "127.0.0.1", () => console.log(`serving out/ on ${port}`));
