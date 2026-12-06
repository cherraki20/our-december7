import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { randomBytes } from "node:crypto";
import auth from "../api/auth.mjs";
import media from "../api/media.mjs";
import content from "../api/content.mjs";
import {
  token,
  authenticated,
  released,
  RELEASE_AT,
} from "../server/session.mjs";
import {
  relationshipDuration,
  localInstant,
  countdownParts,
} from "../src/lib/time.mjs";

process.env.ANNIVERSARY_CODE = "test-only-date";
process.env.SESSION_SECRET = randomBytes(48).toString("hex");
process.env.PREVIEW_ANNIVERSARY = "true";
const server = http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/api/auth")) await auth(req, res);
    else if (req.url.startsWith("/api/content")) await content(req, res);
    else await media(req, res);
  } catch (e) {
    res.statusCode = 500;
    res.end(String(e));
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const call = (url, options = {}) => fetch(base + url, options);
const post = (code) =>
  call("/api/auth", {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
test.after(() => new Promise((resolve) => server.close(resolve)));

test("authentication rejects incorrect codes, cross-site requests, and forged sessions", async () => {
  assert.equal((await post("incorrect")).status, 401);
  assert.equal(
    (
      await call("/api/auth", {
        method: "POST",
        headers: { Origin: "https://elsewhere.invalid" },
        body: "{}",
      })
    ).status,
    403,
  );
  assert.equal(
    (await call("/api/auth", { method: "POST", body: "{}" })).status,
    403,
  );
  assert.equal(
    (
      await call("/api/auth", {
        headers: { Cookie: "hanouda_session=forged.fake" },
      }).then((r) => r.json())
    ).authenticated,
    false,
  );
  const response = await post(process.env.ANNIVERSARY_CODE);
  assert.equal(response.status, 200);
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  const session = cookie.match(/hanouda_session=[^;]+/)[0];
  assert.equal(
    (
      await call("/api/auth", { headers: { Cookie: session } }).then((r) =>
        r.json(),
      )
    ).authenticated,
    true,
  );
  assert.equal(
    authenticated({
      headers: {
        cookie: `hanouda_session=${token(Date.now() - 8 * 86400000)}`,
      },
    }),
    false,
  );
  const out = await call("/api/auth", {
    method: "DELETE",
    headers: { Origin: base, Cookie: session },
  });
  assert.match(out.headers.get("set-cookie"), /Max-Age=0/);
});
test("signed cooldown stops repeated guesses in the same session", async () => {
  let cookie = "";
  for (let i = 0; i < 5; i++) {
    const r = await call("/api/auth", {
      method: "POST",
      headers: {
        Origin: base,
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code: "wrong" }),
    });
    assert.equal(r.status, 401);
    cookie = r.headers.get("set-cookie").split(";")[0];
  }
  const r = await call("/api/auth", {
    method: "POST",
    headers: {
      Origin: base,
      Cookie: cookie,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code: "wrong" }),
  });
  assert.equal(r.status, 429);
});
test("anniversary boundary is Casablanca midnight and production ignores preview override", () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  assert.equal(Date.parse(RELEASE_AT), localInstant(2026, 12, 7));
  assert.equal(released(Date.parse(RELEASE_AT) - 1), false);
  assert.equal(released(Date.parse(RELEASE_AT)), true);
  process.env.NODE_ENV = previous || "test";
});
test("private media requires authentication and release, supports streaming and safe allowlists", async () => {
  assert.equal((await call("/api/media?id=photo-3")).status, 401);
  const headers = { Cookie: `hanouda_session=${token()}` };
  const photo = await call("/api/media?id=photo-3", { headers });
  assert.equal(photo.status, 200);
  assert.equal(photo.headers.get("content-type"), "image/webp");
  assert.match(photo.headers.get("cache-control"), /no-store/);
  assert.ok((await photo.arrayBuffer()).byteLength > 1000);
  const head = await call("/api/media?id=video-1", { method: "HEAD", headers });
  assert.equal(head.status, 200);
  assert.equal((await head.arrayBuffer()).byteLength, 0);
  const range = await call("/api/media?id=video-1", {
    headers: { ...headers, Range: "bytes=0-31" },
  });
  assert.equal(range.status, 206);
  assert.equal((await range.arrayBuffer()).byteLength, 32);
  assert.equal(
    (
      await call("/api/media?id=video-1", {
        headers: { ...headers, Range: "bytes=9999999-" },
      })
    ).status,
    416,
  );
  assert.equal(
    (
      await call("/api/media?id=video-1", {
        headers: { ...headers, Range: "bytes=-" },
      })
    ).status,
    416,
  );
  assert.equal(
    (await call("/api/media?id=../../.env.local", { headers })).status,
    404,
  );
  const song = await call("/api/media?id=song", { method: "HEAD", headers });
  assert.equal(song.status, 200);
  assert.equal(song.headers.get("content-type"), "audio/mpeg");
  assert.ok(Number(song.headers.get("content-length")) > 1000);
  const songRange = await call("/api/media?id=song", {
    headers: { ...headers, Range: "bytes=0-63" },
  });
  assert.equal(songRange.status, 206);
  assert.equal((await songRange.arrayBuffer()).byteLength, 64);
  const old = process.env.PREVIEW_ANNIVERSARY;
  process.env.PREVIEW_ANNIVERSARY = "false";
  if (Date.now() < Date.parse(RELEASE_AT))
    assert.equal(
      (await call("/api/media?id=photo-3", { headers })).status,
      403,
    );
  process.env.PREVIEW_ANNIVERSARY = old;
});
test("letter and personal content require authentication and the release date", async () => {
  assert.equal((await call("/api/content")).status, 401);
  const headers = { Cookie: `hanouda_session=${token()}` };
  const response = await call("/api/content", { headers });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  const data = await response.json();
  assert.ok(data.letter.startsWith("To my beloved Hind"));
  assert.doesNotMatch(JSON.stringify(data), /\p{Script=Arabic}/u);
  assert.equal(data.photos.length, 6);
  const old = process.env.PREVIEW_ANNIVERSARY;
  process.env.PREVIEW_ANNIVERSARY = "false";
  if (Date.now() < Date.parse(RELEASE_AT))
    assert.equal((await call("/api/content", { headers })).status, 403);
  process.env.PREVIEW_ANNIVERSARY = old;
});

test("calendar duration handles month ends, leap years, and Casablanca Ramadan offsets", () => {
  assert.deepEqual(
    relationshipDuration(new Date("2023-12-07T00:00:00+01:00")),
    [0, 0, 0, 0, 0, 0],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2026-12-06T12:34:56+01:00")),
    [2, 11, 29, 12, 34, 56],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2026-12-07T00:00:00+01:00")),
    [3, 0, 0, 0, 0, 0],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2024-03-07T08:09:10+01:00")),
    [0, 3, 0, 8, 9, 10],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2024-03-20T12:00:00Z")),
    [0, 3, 13, 12, 0, 0],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2024-02-29T00:00:00+01:00")),
    [0, 2, 22, 0, 0, 0],
  );
  assert.deepEqual(
    countdownParts(RELEASE_AT, Date.parse(RELEASE_AT) - 1000),
    [0, 0, 0, 1],
  );
  assert.deepEqual(
    countdownParts(RELEASE_AT, Date.parse(RELEASE_AT) + 1000),
    [0, 0, 0, 0],
  );
});
