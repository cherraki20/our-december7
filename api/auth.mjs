import {
  configured,
  equal,
  token,
  status,
  production,
  security,
  json,
  sameOrigin,
} from "../server/session.mjs";
// Short-lived signed cooldown cookies apply consistently across serverless instances.
import { createHmac } from "node:crypto";
const digest = (value) =>
  createHmac("sha256", process.env.SESSION_SECRET)
    .update(value)
    .digest("base64url");
export default async function handler(req, res) {
  security(res);
  if (!configured())
    return json(res, 503, {
      error: "Our little world is being prepared. Please try again soon.",
    });
  if (req.method === "GET") return json(res, 200, status(req));
  if (!sameOrigin(req))
    return json(res, 403, { error: "Please open this little world directly." });
  const cookieOptions = `Path=/; HttpOnly; SameSite=Strict${production() ? "; Secure" : ""}`;
  if (req.method === "DELETE") {
    res.setHeader(
      "Set-Cookie",
      `hanouda_session=; ${cookieOptions}; Max-Age=0`,
    );
    return json(res, 200, { authenticated: false });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST, DELETE");
    return json(res, 405, { error: "Method not allowed" });
  }
  let attempts = 0,
    until = Date.now() + 60000;
  const raw = (req.headers.cookie || "")
    .split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith("hanouda_attempt="))
    ?.slice(16);
  if (raw) {
    const [value, sig] = raw.split(".");
    if (equal(sig || "", digest(value))) {
      const [n, t] = value.split(":").map(Number);
      if (t > Date.now()) {
        attempts = n;
        until = t;
      }
    }
  }
  if (attempts >= 5) {
    res.setHeader(
      "Retry-After",
      String(Math.ceil((until - Date.now()) / 1000)),
    );
    return json(res, 429, {
      error: "Take a little breath and try again in a minute. ♡",
    });
  }
  let body = req.body;
  try {
    if (body === undefined) {
      let data = "";
      for await (const chunk of req) {
        data += chunk;
        if (data.length > 1024)
          return json(res, 413, { error: "Request too large" });
      }
      body = JSON.parse(data);
    }
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return json(res, 400, { error: "Please enter our special date." });
  }
  if (
    typeof body?.code !== "string" ||
    !equal(body.code, process.env.ANNIVERSARY_CODE)
  ) {
    const value = `${attempts + 1}:${until}`;
    res.setHeader(
      "Set-Cookie",
      `hanouda_attempt=${value}.${digest(value)}; ${cookieOptions}; Max-Age=60`,
    );
    return json(res, 401, { error: "Think about the day we became us. ♡" });
  }
  res.setHeader("Set-Cookie", [
    `hanouda_session=${token()}; ${cookieOptions}; Max-Age=604800`,
    `hanouda_attempt=; ${cookieOptions}; Max-Age=0`,
  ]);
  json(res, 200, { ...status(req), authenticated: true });
}
