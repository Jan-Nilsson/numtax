// Runs every tests/ui/*.test.mjs in its own process (they need jsdom and
// katex: `npm install`). Exits with an error if any of them fails.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
let failures = 0;

for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".test.mjs")).sort()) {
  const result = spawnSync(process.execPath, [path.join(dir, file)], { encoding: "utf8" });
  process.stdout.write(result.stdout.split("\n").filter((line) => !line.startsWith("Error: Not implemented")).join("\n"));
  if (result.status !== 0) {
    failures++;
    if (result.stderr.trim()) console.log(result.stderr.split("\n").filter((l) => !l.includes("Not implemented")).slice(0, 8).join("\n"));
  }
}

process.exit(failures ? 1 : 0);
