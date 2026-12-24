/** Writes a new random ADMIN_TOKEN to .env.local, and prints it once. Other settings in the file are kept. */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const file = ".env.local";
const token = randomBytes(32).toString("base64url");
const others = existsSync(file)
  ? readFileSync(file, "utf8").split(/\r?\n/).filter((line) => line && !line.startsWith("ADMIN_TOKEN="))
  : [];

writeFileSync(file, [...others, `ADMIN_TOKEN=${token}`, ""].join("\n"), { mode: 0o600 });
console.log(`New admin token, saved in ${file}:\n\n  ${token}\n\nKeep it private. Restart the site to use it.`);
