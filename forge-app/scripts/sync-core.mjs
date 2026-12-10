#!/usr/bin/env node
/**
 * Copy the shared zero-dependency core engine (core/*.mjs) into the Forge
 * app (forge-app/src/core/) so `forge deploy` ships exactly the same code
 * the MCP server and the web studio run. Run before every deploy:
 *   npm run sync-core
 * tests/manifest.test.mjs fails if the copy is out of sync.
 */
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const src = join(root, "core");
const dest = join(root, "forge-app", "src", "core");
mkdirSync(dest, { recursive: true });
for (const file of readdirSync(src).filter((f) => f.endsWith(".mjs"))) {
  copyFileSync(join(src, file), join(dest, file));
  console.log(`synced ${file}`);
}
console.log("core sync done");
