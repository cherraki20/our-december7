import { readFile } from "node:fs/promises";
import path from "node:path";
import { authenticated, released, security, json } from "../server/session.mjs";

export default async function handler(req, res) {
  security(res);
  if (req.method !== "GET")
    return json(res, 405, { error: "Method not allowed" });
  if (!authenticated(req))
    return json(res, 401, { error: "This little world is private." });
  if (!released())
    return json(res, 403, { error: "Our anniversary is almost here." });
  const content = await readFile(
    path.join(process.cwd(), "server", "anniversary.json"),
    "utf8",
  );
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(content);
}
