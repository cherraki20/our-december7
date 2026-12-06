import { stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { authenticated, released, security, json } from "../server/session.mjs";
import { mediaFiles } from "../server/media-config.mjs";
export default async function handler(req, res) {
  security(res);
  if (req.method !== "GET" && req.method !== "HEAD")
    return json(res, 405, { error: "Method not allowed" });
  if (!authenticated(req))
    return json(res, 401, { error: "This little world is private." });
  if (!released())
    return json(res, 403, { error: "Our anniversary is almost here." });
  const id = new URL(req.url, "http://local").searchParams.get("id");
  if (!Object.hasOwn(mediaFiles, id))
    return json(res, 404, { error: "Not found" });
  const [name, mime] = mediaFiles[id];
  const file = path.join(process.cwd(), "private", name);
  let info;
  try {
    info = await stat(file);
  } catch {
    return json(res, 404, {
      error: id === "song" ? "Our song is waiting to be added." : "Not found",
    });
  }
  res.setHeader("Content-Type", mime);
  res.setHeader("Accept-Ranges", "bytes");
  let start = 0,
    end = info.size - 1;
  if (req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (!match || (!match[1] && !match[2])) {
      res.setHeader("Content-Range", `bytes */${info.size}`);
      return json(res, 416, { error: "Invalid range" });
    }
    if (!match[1]) start = Math.max(0, info.size - Number(match[2]));
    else {
      start = Number(match[1]);
      if (match[2]) end = Number(match[2]);
    }
    end = Math.min(end, info.size - 1);
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start > end ||
      start >= info.size
    ) {
      res.setHeader("Content-Range", `bytes */${info.size}`);
      return json(res, 416, { error: "Invalid range" });
    }
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${info.size}`);
  }
  res.setHeader("Content-Length", end - start + 1);
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(file, { start, end });
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
