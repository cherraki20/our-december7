import http from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { resolve, extname } from "node:path";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const prod = process.argv.includes("--production");
if (prod) process.env.NODE_ENV = "production";
if (!prod && process.argv.includes("--anniversary"))
  process.env.PREVIEW_ANNIVERSARY = "true";
const { default: auth } = await import("../api/auth.mjs");
const { default: media } = await import("../api/media.mjs");
const { default: content } = await import("../api/content.mjs");
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain",
};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/auth") return await auth(req, res);
    if (url.pathname === "/api/media") return await media(req, res);
    if (url.pathname === "/api/content") return await content(req, res);
    if (!prod) {
      res.statusCode = 404;
      return res.end("Not found");
    }
    const file = resolve(
      "dist",
      "." +
        decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname),
    );
    if (
      !file.startsWith(resolve("dist") + "/") &&
      !file.startsWith(resolve("dist") + "\\")
    ) {
      res.statusCode = 404;
      return res.end();
    }
    if (!existsSync(file)) {
      res.statusCode = 404;
      return res.end("Not found");
    }
    res.setHeader(
      "Content-Type",
      mime[extname(file)] || "application/octet-stream",
    );
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.end(readFileSync(file));
  } catch {
    if (!res.headersSent) res.statusCode = 500;
    res.end("Something went wrong.");
  }
});
server.listen(prod ? 5173 : 3001, "127.0.0.1", () =>
  console.log(
    prod ? "Local: http://127.0.0.1:5173" : "Private API ready on 3001",
  ),
);
let vite;
if (!prod) {
  const { createServer } = await import("vite");
  vite = await createServer({ configLoader: "native" });
  await vite.listen();
  vite.printUrls();
}
async function close() {
  await vite?.close();
  server.close();
  process.exit(0);
}
process.on("SIGINT", close);
process.on("SIGTERM", close);
