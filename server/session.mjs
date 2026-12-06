import { createHmac, timingSafeEqual } from "node:crypto";
export const RELEASE_AT = "2026-12-07T00:00:00+01:00";
export const production = () =>
  process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
export function configured() {
  return Boolean(
    process.env.ANNIVERSARY_CODE && process.env.SESSION_SECRET?.length >= 32,
  );
}
export function equal(a, b) {
  const x = Buffer.from(String(a)),
    y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
function sign(value) {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(value)
    .digest("base64url");
}
export function token(now = Date.now()) {
  const value = Buffer.from(
    JSON.stringify({ exp: now + 7 * 86400000 }),
  ).toString("base64url");
  return `${value}.${sign(value)}`;
}
export function authenticated(req, now = Date.now()) {
  if (!configured()) return false;
  const raw = (req.headers.cookie || "")
    .split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith("hanouda_session="))
    ?.slice(16);
  if (!raw) return false;
  try {
    const [value, sig, ...rest] = raw.split(".");
    return (
      !rest.length &&
      equal(sig, sign(value)) &&
      JSON.parse(Buffer.from(value, "base64url").toString()).exp > now
    );
  } catch {
    return false;
  }
}
export function released(now = Date.now()) {
  return (
    (!production() && process.env.PREVIEW_ANNIVERSARY === "true") ||
    now >= Date.parse(RELEASE_AT)
  );
}
export function status(req) {
  return {
    authenticated: authenticated(req),
    released: released(),
    releaseAt: RELEASE_AT,
    serverNow: Date.now(),
  };
}
export function security(res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("X-Content-Type-Options", "nosniff");
}
export function json(res, code, value) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(value));
}
export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}
