import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const content = JSON.parse(readFileSync("server/anniversary.json", "utf8"));
const forbidden = [
  process.env.ANNIVERSARY_CODE,
  process.env.SESSION_SECRET,
  content.letter.split("\n\n")[1],
].filter(Boolean);
function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      inspect(filename);
      continue;
    }
    if (/\.(webp|jpe?g|mp4|mp3|wav)$/i.test(filename))
      throw new Error(
        "Private media must not be included in the public output.",
      );
    if (/\.(js|html|json|map|css)$/i.test(filename)) {
      const text = readFileSync(filename, "utf8");
      if (forbidden.some((value) => text.includes(value)))
        throw new Error("Private content was found in the public output.");
    }
  }
}
inspect("dist");
console.log(
  "Privacy check passed: secrets, personal letter, and private media are absent from the public build.",
);
