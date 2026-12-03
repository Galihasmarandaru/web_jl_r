import { existsSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.dirname(here);
const parentKnowledge = path.resolve(webRoot, "..", "knowledge");
const bundledKnowledge = path.resolve(webRoot, "knowledge");

if (!existsSync(parentKnowledge)) {
  if (!existsSync(bundledKnowledge)) {
    console.error(
      "Error: Neither ../knowledge nor ./knowledge directory exists. Cannot build portal."
    );
    process.exit(1);
  }
  console.log("Using bundled ./knowledge directory (parent ../knowledge not present).");
  process.exit(0);
}

const pyScript = path.join(here, "sync_data.py");
const result = spawnSync("python3", [pyScript], { stdio: "inherit" });
if (result.error) {
  console.error("Failed to run python3 scripts/sync_data.py:", result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 0);
