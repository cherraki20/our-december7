import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env.local")) {
  writeFileSync(
    ".env.local",
    `ANNIVERSARY_CODE=07122023\nSESSION_SECRET=${randomBytes(48).toString("hex")}\nPREVIEW_ANNIVERSARY=false\n`,
  );
  console.log("Created .env.local with your date and a random session secret.");
} else console.log("Kept existing .env.local.");
